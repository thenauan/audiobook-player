// ===== Atualização automática do app instalado =====
// Procura uma versão nova nos Releases do GitHub (publicados pelo GitHub Actions nas tags v*).
// Achando, avisa o app (cartão + tela de novidades), baixa quando a pessoa pede (ou sozinho, se ela escolheu
// atualizações automáticas) e instala ao reiniciar ou ao fechar o app.
// - Windows (NSIS) e Linux (AppImage): electron-updater, que lê latest.yml / latest-linux.yml do Release
//   e confere o SHA-512 do arquivo baixado antes de instalar.
// - macOS: o app não é assinado, e o macOS só aceita atualização automática de app assinado. Lá o app só
//   avisa da versão nova e abre a página do Release para baixar o .dmg.
// Ajustes › Sistema › Atualizações: buscar ao abrir (sim/não), atualizar sozinho (sim/não) e buscar agora.
// Situação enviada à página (canal 'atualizacao'):
//   estado: 'nenhuma' (não buscou) | 'verificando' | 'atualizado' | 'disponivel' | 'baixando' | 'pronta' | 'erro'
//   versao, progresso, manual, url, notas (texto do Release), data, tamanho (bytes), verificadoEm, falhaBusca

const fs = require('node:fs');
const path = require('node:path');

function criarAtualizacao({ app, shell, net, getWindow, repo }) {
  const paginaRelease = (versao) => `https://github.com/${repo}/releases/${versao ? `tag/v${versao}` : 'latest'}`;
  const arquivoPrefs = path.join(app.getPath('userData'), 'atualizacao.json');
  let situacao = { estado: 'nenhuma', versao: '', progresso: 0, manual: false, url: '', notas: '', data: '', tamanho: 0, verificadoEm: 0, falhaBusca: false };
  let updater = null;
  let intervalo = null;
  // "Atualizar agora": reinicia e instala assim que terminar de baixar
  let instalarAoTerminar = false;

  // Preferências (ficam no processo principal: valem já na abertura, antes da página carregar)
  let prefs = { buscarAoAbrir: true, automatica: false };
  try { prefs = { ...prefs, ...JSON.parse(fs.readFileSync(arquivoPrefs, 'utf8')) }; } catch { /* primeira vez */ }
  function salvarPrefs() {
    try { fs.writeFileSync(arquivoPrefs, JSON.stringify(prefs)); } catch { /* sem permissão: vale só nesta sessão */ }
  }

  function enviar(parcial) {
    situacao = { ...situacao, ...parcial };
    const win = getWindow();
    if (win && !win.isDestroyed()) win.webContents.send('atualizacao', situacao);
  }

  // Compara "1.0.36" com "1.0.4" número a número
  function maisNova(a, b) {
    const pa = String(a).replace(/^v/, '').split('.').map((n) => parseInt(n, 10) || 0);
    const pb = String(b).replace(/^v/, '').split('.').map((n) => parseInt(n, 10) || 0);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0);
    }
    return false;
  }

  async function lerRelease(caminho) {
    const resp = await net.fetch(`https://api.github.com/repos/${repo}/releases/${caminho}`, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': `${app.getName()}-updater` },
    });
    if (!resp.ok) throw new Error(`GitHub ${resp.status}`);
    return resp.json();
  }

  // Texto, data e tamanho do Release (para a tela de novidades)
  async function completarComRelease(versao) {
    try {
      const dados = await lerRelease(`tags/v${versao}`);
      const instalador = (dados.assets || []).find((a) => (process.platform === 'win32' ? /\.exe$/i : process.platform === 'darwin' ? /\.dmg$/i : /\.AppImage$/i).test(a.name));
      enviar({
        notas: String(dados.body || '').trim(),
        data: dados.published_at || situacao.data,
        tamanho: instalador?.size || situacao.tamanho,
        url: dados.html_url || situacao.url,
      });
    } catch { /* sem o texto: a tela mostra o link do Release */ }
  }

  // macOS (ou sem electron-updater): só consulta o último Release (sem baixar nem instalar)
  async function verificarManual() {
    const dados = await lerRelease('latest');
    const versao = String(dados.tag_name || '').replace(/^v/, '');
    if (versao && maisNova(versao, app.getVersion())) {
      enviar({ estado: 'disponivel', versao, manual: true, url: dados.html_url || paginaRelease(versao) });
      completarComRelease(versao);
    } else {
      enviar({ estado: 'atualizado' });
    }
  }

  function prepararUpdater() {
    try {
      ({ autoUpdater: updater } = require('electron-updater'));
    } catch {
      updater = null;
      return;
    }
    updater.autoDownload = prefs.automatica;
    updater.autoInstallOnAppQuit = true; // baixada e não instalada: instala ao fechar o app
    updater.allowDowngrade = false;
    updater.logger = null;
    updater.on('update-available', (info) => {
      const versao = info?.version || '';
      enviar({
        estado: prefs.automatica ? 'baixando' : 'disponivel',
        progresso: 0,
        versao,
        manual: false,
        url: paginaRelease(versao),
        data: info?.releaseDate || '',
        tamanho: info?.files?.[0]?.size || 0,
      });
      completarComRelease(versao);
    });
    updater.on('update-not-available', () => enviar({ estado: 'atualizado' }));
    updater.on('download-progress', (p) => enviar({ estado: 'baixando', progresso: Math.round(p?.percent || 0) }));
    updater.on('update-downloaded', (info) => {
      enviar({ estado: 'pronta', versao: info?.version || situacao.versao, progresso: 100 });
      if (instalarAoTerminar) setTimeout(() => updater.quitAndInstall(true, true), 600);
    });
    updater.on('error', () => {
      if (situacao.estado === 'baixando') enviar({ estado: 'erro' });
    });
  }

  // Só o app instalado se atualiza (rodando do código, não há o que atualizar)
  const podeAtualizar = () => app.isPackaged;
  const usaUpdater = () => process.platform === 'win32' || (process.platform === 'linux' && !!process.env.APPIMAGE);

  async function verificar() {
    if (!podeAtualizar()) return situacao;
    // Já achou (ou está baixando): não busca de novo
    if (['disponivel', 'baixando', 'pronta', 'verificando'].includes(situacao.estado)) return situacao;
    enviar({ estado: 'verificando', falhaBusca: false });
    try {
      if (usaUpdater()) {
        if (!updater) prepararUpdater();
      }
      if (usaUpdater() && updater) {
        const res = await updater.checkForUpdates();
        if (!res && situacao.estado === 'verificando') enviar({ estado: 'atualizado' });
      } else {
        await verificarManual();
      }
      enviar({ verificadoEm: Date.now() });
    } catch {
      // Sem internet (ou GitHub fora do ar)
      enviar({ estado: 'nenhuma', falhaBusca: true, verificadoEm: Date.now() });
    }
    return situacao;
  }

  function agendar() {
    if (intervalo) clearInterval(intervalo);
    intervalo = null;
    if (!prefs.buscarAoAbrir) return;
    // De novo a cada 6 horas, para quem deixa o app aberto
    intervalo = setInterval(() => { if (situacao.estado === 'nenhuma' || situacao.estado === 'atualizado') verificar(); }, 6 * 60 * 60 * 1000);
  }

  function registrar(ipcMain) {
    ipcMain.handle('atualizacao-situacao', () => ({ ...situacao, disponivelNoApp: podeAtualizar() }));
    ipcMain.handle('atualizacao-verificar', () => verificar());
    ipcMain.handle('atualizacao-preferencias', (_e, novas) => {
      if (novas && typeof novas === 'object') {
        if (typeof novas.buscarAoAbrir === 'boolean') prefs.buscarAoAbrir = novas.buscarAoAbrir;
        if (typeof novas.automatica === 'boolean') prefs.automatica = novas.automatica;
        salvarPrefs();
        if (updater) updater.autoDownload = prefs.automatica;
        agendar();
        // Ligou o automático com uma versão esperando: já começa a baixar
        if (novas.automatica === true && situacao.estado === 'disponivel' && !situacao.manual && updater) {
          enviar({ estado: 'baixando', progresso: 0 });
          updater.downloadUpdate().catch(() => enviar({ estado: 'erro' }));
        }
      }
      return prefs;
    });
    ipcMain.handle('atualizacao-baixar', async (_e, opcoes) => {
      if (situacao.manual || !updater) {
        shell.openExternal(situacao.url || paginaRelease(situacao.versao));
        return situacao;
      }
      if (opcoes?.instalarAoTerminar) instalarAoTerminar = true;
      if (situacao.estado === 'pronta') { if (instalarAoTerminar) setImmediate(() => updater.quitAndInstall(true, true)); return situacao; }
      if (situacao.estado === 'baixando') return situacao;
      enviar({ estado: 'baixando', progresso: 0 });
      try { await updater.downloadUpdate(); } catch { enviar({ estado: 'erro' }); }
      return situacao;
    });
    ipcMain.handle('atualizacao-reiniciar', () => {
      if (updater && situacao.estado === 'pronta') {
        // Instalação silenciosa no lugar da atual, e o app abre de novo em seguida
        setImmediate(() => updater.quitAndInstall(true, true));
        return true;
      }
      return false;
    });
    ipcMain.handle('atualizacao-pagina', () => shell.openExternal(situacao.url || paginaRelease(situacao.versao)));
  }

  // Busca alguns segundos depois de abrir (para não pesar na abertura), se a pessoa não desligou
  function iniciar() {
    if (prefs.buscarAoAbrir) setTimeout(verificar, 8000);
    agendar();
  }

  return { registrar, iniciar, verificar };
}

module.exports = { criarAtualizacao };
