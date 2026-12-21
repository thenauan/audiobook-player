// Audiobook Player — celular pelo Wi-Fi
// Quando a pessoa liga "Celular pelo Wi-Fi" nos Ajustes, o app do computador abre um pequeno servidor na rede de casa.
// O celular aponta a câmera para o QR code e abre uma página (servida daqui) onde baixa os audiobooks do computador
// ou envia audiobooks do celular para o computador. Nada passa pela internet.
//
// Segurança:
// - Desligado por padrão. Só escuta na rede enquanto a opção está ligada.
// - O QR code leva um token secreto. Na primeira visita ele vira um cookie HttpOnly e sai do endereço.
//   Sem o token, nenhuma rota responde (só a página "escaneie de novo").
// - "Desconectar todos" troca o token: quem já estava conectado perde o acesso.
// - Só entrega arquivos de livros que estão na biblioteca do app (lista enviada pela janela), nunca um caminho livre.
// - Só aceita o próprio endereço no cabeçalho Host (contra DNS rebinding), sem CORS.
// - Muitas tentativas com token errado bloqueiam aquele endereço por um tempo.
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');

const PORTA_PADRAO = 47830;
const MAX_ENVIO = 16 * 1024 ** 3; // 16 GB
const AUDIO_EXTS = new Set(['.mp3', '.m4a', '.m4b', '.mp4', '.aac', '.wav', '.flac', '.ogg', '.opus', '.wma', '.webm']);
const MIME = {
  '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.m4b': 'audio/mp4', '.mp4': 'audio/mp4', '.aac': 'audio/aac',
  '.wav': 'audio/wav', '.flac': 'audio/flac', '.ogg': 'audio/ogg', '.opus': 'audio/ogg', '.wma': 'audio/x-ms-wma',
  '.webm': 'audio/webm',
};
const COOKIE = 'abp_celular';

function criarCelular({ app, getWindow }) {
  const arquivoEstado = path.join(app.getPath('userData'), 'celular.json');
  const pastaRecebidos = path.join(app.getPath('userData'), 'recebidos-do-celular');
  const pastaPagina = path.join(__dirname, 'celular');

  let estado = { ligado: false, token: '', porta: PORTA_PADRAO };
  try { estado = { ...estado, ...JSON.parse(fs.readFileSync(arquivoEstado, 'utf8')) }; } catch {}
  if (!estado.token) estado.token = novoToken();
  const gravarEstado = () => {
    try {
      fs.mkdirSync(path.dirname(arquivoEstado), { recursive: true });
      fs.writeFileSync(arquivoEstado, JSON.stringify(estado));
    } catch {}
  };

  // Livros que a janela disse que existem: id -> { titulo, autor, caminho, capa }
  let livros = new Map();
  let servidor = null;
  let erro = '';
  const falhas = new Map(); // ip -> { n, ate }
  let ultimoAcesso = 0;

  // Envios que ficaram pela metade numa sessão anterior
  try { fs.rmSync(pastaRecebidos, { recursive: true, force: true }); } catch {}

  function novoToken() { return crypto.randomBytes(24).toString('base64url'); }

  // ----- Endereços desta máquina na rede de casa -----
  // O PC costuma ter vários endereços falsos (WSL, Hyper-V, VirtualBox, VPN). O primeiro da lista vai no QR code.
  function enderecos() {
    const lista = [];
    for (const [nome, itens] of Object.entries(os.networkInterfaces())) {
      if (/vEthernet|WSL|VirtualBox|VMware|Hyper-V|Loopback|docker|vbox|Bluetooth/i.test(nome)) continue;
      for (const i of itens || []) {
        if (i.family !== 'IPv4' || i.internal) continue;
        if (i.address.startsWith('169.254.')) continue; // sem DHCP: não é uma rede de verdade
        const privado = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(i.address);
        const tailscale = /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(i.address);
        // Endereço público (redes de universidade ou empresa sem roteador de casa): funciona, mas vem por último.
        // O token protege do mesmo jeito; o Firewall do Windows costuma bloquear redes marcadas como "Pública".
        const peso = (privado ? 0 : tailscale ? 20 : 40) + (/wi-?fi|wlan|wireless/i.test(nome) ? 0 : 5) + (i.address.startsWith('192.168.') ? 0 : 2);
        lista.push({ ip: i.address, nome, peso });
      }
    }
    return lista.sort((a, b) => a.peso - b.peso).map(({ ip, nome }) => ({ ip, nome }));
  }

  function situacao() {
    const porta = servidor?.address()?.port || estado.porta;
    const ends = servidor ? enderecos() : [];
    return {
      ligado: Boolean(servidor),
      erro,
      porta,
      nomePc: os.hostname(),
      enderecos: ends.map((e) => ({ ...e, url: `http://${e.ip}:${porta}/?t=${estado.token}` })),
      ultimoAcesso,
    };
  }

  // ----- Regras de acesso -----
  const ipDe = (req) => String(req.socket.remoteAddress || '').replace(/^::ffff:/, '');
  function hostValido(req) {
    const host = String(req.headers.host || '').toLowerCase().replace(/:\d+$/, '').replace(/^\[|\]$/g, '');
    if (host === 'localhost' || host === '127.0.0.1' || host === '::1') return true;
    return enderecos().some((e) => e.ip === host);
  }
  function lerCookie(req) {
    const m = String(req.headers.cookie || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
    return m ? m[1] : '';
  }
  function tokenConfere(valor) {
    const a = Buffer.from(String(valor || ''));
    const b = Buffer.from(estado.token);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  function bloqueado(ip) {
    const f = falhas.get(ip);
    return Boolean(f && f.ate > Date.now());
  }
  function anotarFalha(ip) {
    const agora = Date.now();
    const f = falhas.get(ip) || { n: 0, ate: 0, desde: agora };
    if (agora - f.desde > 10 * 60_000) { f.n = 0; f.desde = agora; }
    f.n += 1;
    if (f.n >= 12) { f.ate = agora + 15 * 60_000; f.n = 0; }
    falhas.set(ip, f);
  }

  // ----- Respostas -----
  const CABECALHOS = {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    'Cache-Control': 'no-store',
    'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  };
  function enviar(res, status, corpo, tipo, extra = {}) {
    res.writeHead(status, { ...CABECALHOS, 'Content-Type': tipo, ...extra });
    res.end(corpo);
  }
  const json = (res, status, dados) => enviar(res, status, JSON.stringify(dados), 'application/json; charset=utf-8');
  let idiomaApp = '';
  // Páginas abertas no celular que querem saber quando a biblioteca do computador muda (Server-Sent Events)
  const ouvintes = new Set();
  let assinaturaLista = '';
  function avisarMudanca() { for (const r of ouvintes) { try { r.write('data: lista\n\n'); } catch { ouvintes.delete(r); } } }
  // Pedidos de detalhes de um livro à janela: número -> responder(dados)
  const pedidos = new Map();
  let ultimoPedido = 0;
  function arquivoPagina(res, nome, tipo, extra = {}, status = 200) {
    fs.readFile(path.join(pastaPagina, nome), (err, dados) => {
      if (err) return enviar(res, 500, 'erro', 'text/plain; charset=utf-8');
      // Páginas: no idioma escolhido no Player do computador (a página usa o do celular só se não souber)
      if (nome.endsWith('.html') && idiomaApp) dados = Buffer.from(String(dados).replace('<html lang="pt">', `<html lang="${idiomaApp}" data-idioma-app="1">`));
      enviar(res, status, dados, tipo, extra);
    });
  }
  // Nome do arquivo no download: acentos pelo filename* (RFC 5987) e uma versão simples para navegadores antigos
  function disposicao(nome) {
    const simples = nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_');
    return `attachment; filename="${simples}"; filename*=UTF-8''${encodeURIComponent(nome)}`;
  }
  function nomeSeguro(nome) {
    const base = path.basename(String(nome || '')).replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').replace(/^\.+/, '').trim();
    return base.slice(0, 180) || 'audiobook';
  }

  // ----- Rotas -----
  // Como terminou o último download de cada livro: a página pergunta, para oferecer de novo os que foram cancelados
  const downloads = new Map(); // id -> { estado: 'baixando' | 'ok' | 'cancelado', ativos }
  function entregarArquivo(req, res, livro, id) {
    let info;
    try { info = fs.statSync(livro.caminho); } catch { return json(res, 404, { erro: 'sumiu' }); }
    if (!info.isFile()) return json(res, 404, { erro: 'sumiu' });
    const ext = path.extname(livro.caminho).toLowerCase();
    const nome = nomeSeguro(path.basename(livro.caminho));
    const base = { ...CABECALHOS, 'Content-Type': MIME[ext] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Content-Disposition': disposicao(nome) };
    const total = info.size;
    // Range: o download continua de onde parou se o Wi-Fi cair
    const m = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || ''));
    let inicio = 0;
    let fim = total - 1;
    if (m && (m[1] || m[2])) {
      if (m[1]) { inicio = Number(m[1]); if (m[2]) fim = Math.min(Number(m[2]), total - 1); }
      else { inicio = Math.max(0, total - Number(m[2])); }
      if (inicio > fim || inicio >= total) {
        res.writeHead(416, { ...base, 'Content-Range': `bytes */${total}` });
        return res.end();
      }
      res.writeHead(206, { ...base, 'Content-Range': `bytes ${inicio}-${fim}/${total}`, 'Content-Length': fim - inicio + 1 });
    } else {
      res.writeHead(200, { ...base, 'Content-Length': total });
    }
    if (req.method === 'HEAD') return res.end();
    const fluxo = fs.createReadStream(livro.caminho, { start: inicio, end: fim });
    fluxo.on('error', () => res.destroy());
    const d = downloads.get(id) || { estado: 'baixando', ativos: 0, vez: 0 };
    if (d.ativos === 0) d.vez++; // um download novo (as partes de um mesmo download contam uma vez só)
    d.estado = 'baixando'; d.ativos++;
    downloads.set(id, d);
    res.on('close', () => {
      fluxo.destroy();
      d.ativos--;
      // Chegou ao fim do arquivo: baixado. Parou antes (o celular cancelou ou a rede caiu): cancelado, se não houver
      // outro pedido do mesmo arquivo ainda em andamento (alguns navegadores baixam em partes)
      if (res.writableFinished && fim === total - 1) d.estado = 'ok';
      else if (d.ativos <= 0 && d.estado !== 'ok') d.estado = 'cancelado';
    });
    fluxo.pipe(res);
  }

  function receberArquivo(req, res) {
    const nome = nomeSeguro(decodeURIComponent(String(req.headers['x-nome'] || '')));
    const ext = path.extname(nome).toLowerCase();
    if (!AUDIO_EXTS.has(ext)) return json(res, 415, { erro: 'formato' });
    const tamanho = Number(req.headers['content-length'] || 0);
    if (!tamanho) return json(res, 411, { erro: 'tamanho' });
    if (tamanho > MAX_ENVIO) return json(res, 413, { erro: 'grande' });

    const pasta = path.join(pastaRecebidos, crypto.randomBytes(8).toString('hex'));
    fs.mkdirSync(pasta, { recursive: true });
    const destino = path.join(pasta, nome);
    const saida = fs.createWriteStream(destino);
    let recebido = 0;
    let terminou = false;
    const desistir = () => {
      if (terminou) return;
      terminou = true;
      saida.destroy();
      fs.rm(pasta, { recursive: true, force: true }, () => {});
    };
    req.on('data', (parte) => {
      recebido += parte.length;
      if (recebido > tamanho) { desistir(); json(res, 413, { erro: 'grande' }); req.destroy(); }
    });
    req.on('aborted', desistir);
    req.on('error', desistir);
    saida.on('error', () => { desistir(); if (!res.headersSent) json(res, 507, { erro: 'disco' }); });
    req.pipe(saida);
    saida.on('finish', () => {
      if (terminou) return;
      terminou = true;
      if (recebido !== tamanho) {
        fs.rm(pasta, { recursive: true, force: true }, () => {});
        return json(res, 400, { erro: 'incompleto' });
      }
      const win = getWindow();
      if (!win || win.isDestroyed()) {
        fs.rm(pasta, { recursive: true, force: true }, () => {});
        return json(res, 503, { erro: 'app' });
      }
      win.webContents.send('celular-recebido', { caminho: destino, nome });
      json(res, 200, { ok: true });
    });
  }

  function atender(req, res) {
    const ip = ipDe(req);
    if (!hostValido(req)) return enviar(res, 421, 'Endereço não reconhecido', 'text/plain; charset=utf-8');
    if (bloqueado(ip)) return json(res, 429, { erro: 'bloqueado' });

    let url;
    try { url = new URL(req.url || '/', 'http://local'); } catch { return json(res, 400, { erro: 'url' }); }
    const rota = url.pathname;
    const metodo = req.method || 'GET';

    // Primeira visita pelo QR code: troca o token do endereço por um cookie e limpa o endereço
    if (rota === '/' && url.searchParams.has('t')) {
      if (!tokenConfere(url.searchParams.get('t'))) {
        anotarFalha(ip);
        return arquivoPagina(res, 'sem-acesso.html', 'text/html; charset=utf-8', {}, 401);
      }
      return enviar(res, 302, '', 'text/plain', {
        'Set-Cookie': `${COOKIE}=${estado.token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${60 * 60 * 24 * 365}`,
        Location: '/',
      });
    }

    // Arquivos visuais da página (sem dados): liberados para a página "escaneie de novo" aparecer bonita
    if (metodo === 'GET' && rota === '/pagina.css') return arquivoPagina(res, 'pagina.css', 'text/css; charset=utf-8');
    if (metodo === 'GET' && rota === '/marca.woff2') return arquivoPagina(res, 'marca.woff2', 'font/woff2', { 'Cache-Control': 'max-age=86400' });
    if (metodo === 'GET' && rota === '/icone.png') {
      const icone = path.join(__dirname, '..', 'dist', 'icons', 'app-icon-180.png');
      return fs.readFile(icone, (err, dados) => err ? json(res, 404, {}) : enviar(res, 200, dados, 'image/png'));
    }

    const autorizado = tokenConfere(lerCookie(req));
    if (!autorizado) {
      if (lerCookie(req)) anotarFalha(ip);
      if (rota === '/' && metodo === 'GET') return arquivoPagina(res, 'sem-acesso.html', 'text/html; charset=utf-8', {}, 401);
      return json(res, 401, { erro: 'token' });
    }
    ultimoAcesso = Date.now();

    if (metodo === 'GET' && rota === '/') return arquivoPagina(res, 'pagina.html', 'text/html; charset=utf-8');
    if (metodo === 'GET' && rota === '/pagina.js') return arquivoPagina(res, 'pagina.js', 'text/javascript; charset=utf-8');
    if (metodo === 'GET' && rota === '/metadados.js') return arquivoPagina(res, 'metadados.js', 'text/javascript; charset=utf-8');

    if (metodo === 'GET' && rota === '/api/eventos') {
      res.writeHead(200, { ...CABECALHOS, 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
      res.write('retry: 4000\n\n');
      ouvintes.add(res);
      const pulso = setInterval(() => { try { res.write(': pulso\n\n'); } catch { /* fechou */ } }, 25000);
      req.on('close', () => { clearInterval(pulso); ouvintes.delete(res); });
      return;
    }
    if (metodo === 'GET' && rota === '/api/downloads') {
      const estados = {};
      for (const [id, d] of downloads) estados[id] = { estado: d.estado, vez: d.vez };
      return json(res, 200, estados);
    }
    if (metodo === 'GET' && rota === '/api/livros') {
      const lista = [];
      for (const [id, l] of livros) {
        let tamanho = 0;
        try { const s = fs.statSync(l.caminho); if (!s.isFile()) continue; tamanho = s.size; } catch { continue; }
        lista.push({ id, titulo: l.titulo, autor: l.autor, tamanho, formato: path.extname(l.caminho).slice(1).toUpperCase(), capa: Boolean(l.capa), genero: l.genero, idioma: l.idioma, adicionado: l.adicionado, duracao: l.duracao });
      }
      return json(res, 200, { pc: os.hostname(), livros: lista });
    }

    // Página do audiobook: sinopse, ano, narrador, capítulos e uma capa maior, pedidos à janela do app na hora
    const det = /^\/api\/livro\/([\w.-]+)$/.exec(rota);
    if (metodo === 'GET' && det) {
      if (!livros.has(det[1])) return json(res, 404, { erro: 'livro' });
      const win = getWindow();
      if (!win || win.isDestroyed()) return json(res, 503, { erro: 'app' });
      const pedido = ++ultimoPedido;
      const tempo = setTimeout(() => { if (pedidos.delete(pedido)) json(res, 504, { erro: 'app' }); }, 8000);
      pedidos.set(pedido, (dados) => { clearTimeout(tempo); json(res, dados ? 200 : 404, dados || { erro: 'livro' }); });
      win.webContents.send('celular-detalhes', { pedido, id: det[1] });
      return;
    }

    const capa = /^\/api\/capa\/([\w.-]+)$/.exec(rota);
    if (metodo === 'GET' && capa) {
      const l = livros.get(capa[1]);
      const m = l?.capa && /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(l.capa);
      if (!m) return json(res, 404, {});
      return enviar(res, 200, Buffer.from(m[2], 'base64'), m[1], { 'Cache-Control': 'private, max-age=3600' });
    }

    const arq = /^\/api\/arquivo\/([\w.-]+)$/.exec(rota);
    if ((metodo === 'GET' || metodo === 'HEAD') && arq) {
      const l = livros.get(arq[1]);
      if (!l) return json(res, 404, { erro: 'livro' });
      return entregarArquivo(req, res, l, arq[1]);
    }

    if (metodo === 'POST' && rota === '/api/enviar') return receberArquivo(req, res);

    return json(res, 404, { erro: 'rota' });
  }

  // ----- Ligar e desligar -----
  function ligar() {
    if (servidor) return Promise.resolve(situacao());
    erro = '';
    const tentar = (porta) => new Promise((resolve, reject) => {
      const s = http.createServer(atender);
      s.requestTimeout = 0; // envios grandes pelo Wi-Fi demoram
      s.headersTimeout = 30_000;
      s.once('error', reject);
      s.listen(porta, '0.0.0.0', () => { s.off('error', reject); resolve(s); });
    });
    return tentar(estado.porta)
      .catch((e) => (e && e.code === 'EADDRINUSE' ? tentar(0) : Promise.reject(e)))
      .then((s) => {
        servidor = s;
        estado.ligado = true;
        estado.porta = s.address().port;
        gravarEstado();
        return situacao();
      })
      .catch((e) => {
        erro = String(e?.code || e?.message || e);
        estado.ligado = false;
        gravarEstado();
        return situacao();
      });
  }
  function desligar() {
    for (const r of ouvintes) { try { r.end(); } catch { /* já fechou */ } }
    ouvintes.clear();
    if (servidor) {
      servidor.close();
      servidor.closeAllConnections?.();
      servidor = null;
    }
    estado.ligado = false;
    gravarEstado();
    return situacao();
  }

  function registrar(ipcMain) {
    ipcMain.handle('celular-situacao', () => situacao());
    ipcMain.handle('celular-ligar', (_e, ligado) => (ligado ? ligar() : desligar()));
    ipcMain.handle('celular-novo-token', () => {
      estado.token = novoToken();
      falhas.clear();
      gravarEstado();
      return situacao();
    });
    // A janela manda a lista de livros com arquivo no computador (e uma capa pequena) sempre que a biblioteca muda
    // Idioma do app (o mesmo da interface do Player), para a página do celular falar a mesma língua
    ipcMain.handle('celular-idioma', (_e, idioma) => {
      const v = String(idioma || '').slice(0, 2).toLowerCase();
      idiomaApp = ['pt', 'en', 'es', 'ru', 'ar'].includes(v) ? v : '';
      return true;
    });
    ipcMain.handle('celular-livros', (_e, lista) => {
      const nova = new Map();
      for (const l of Array.isArray(lista) ? lista : []) {
        const id = String(l?.id || '');
        const caminho = String(l?.caminho || '');
        if (!/^[\w.-]{1,120}$/.test(id) || !path.isAbsolute(caminho)) continue;
        if (!AUDIO_EXTS.has(path.extname(caminho).toLowerCase())) continue;
        const capa = typeof l.capa === 'string' && l.capa.length < 400_000 ? l.capa : '';
        nova.set(id, { titulo: String(l.titulo || '').slice(0, 300), autor: String(l.autor || '').slice(0, 300), caminho, capa, genero: String(l.genero || '').slice(0, 80), idioma: String(l.idioma || '').slice(0, 60), adicionado: Number(l.adicionado) || 0, duracao: Math.max(0, Number(l.duracao) || 0) });
      }
      livros = nova;
      // Mudou algo que o celular mostra: avisa as páginas abertas para atualizarem a lista
      const assinatura = JSON.stringify([...nova].map(([id, l]) => [id, l.titulo, l.autor, l.caminho, l.capa.length, l.genero, l.idioma, l.adicionado, l.duracao]));
      if (assinatura !== assinaturaLista) { const primeira = !assinaturaLista; assinaturaLista = assinatura; if (!primeira) avisarMudanca(); }
      return true;
    });
    // A janela responde um pedido de detalhes (só texto e uma imagem em data URL, com limites)
    ipcMain.handle('celular-detalhes-resposta', (_e, pedido, dados) => {
      const responder = pedidos.get(Number(pedido));
      if (!responder) return false;
      pedidos.delete(Number(pedido));
      if (!dados || typeof dados !== 'object') return responder(null), true;
      const texto = (v, max) => String(v || '').slice(0, max);
      const caps = Array.isArray(dados.capitulos) ? dados.capitulos.slice(0, 3000).map((c) => ({ t: texto(c?.t, 300), d: Math.max(0, Number(c?.d) || 0) })) : [];
      const capa = typeof dados.capa === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(dados.capa) && dados.capa.length < 1_500_000 ? dados.capa : '';
      responder({ sinopse: texto(dados.sinopse, 6000), ano: texto(dados.ano, 12), narrador: texto(dados.narrador, 200), genero: texto(dados.genero, 120), explicito: Boolean(dados.explicito), duracao: texto(dados.duracao, 40), capitulos: caps, capa });
      return true;
    });
    // A janela já importou o arquivo recebido: apaga a cópia temporária
    ipcMain.handle('celular-importado', (_e, caminho) => {
      const alvo = path.resolve(String(caminho || ''));
      if (!alvo.startsWith(pastaRecebidos + path.sep)) return false;
      fs.rm(path.dirname(alvo), { recursive: true, force: true }, () => {});
      return true;
    });
  }

  return { registrar, ligarSeEstavaLigado: () => (estado.ligado ? ligar() : null), desligar };
}

module.exports = { criarCelular };
