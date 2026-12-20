// ===== Atualização automática do app instalado =====
// Ao abrir, procura uma versão nova nos Releases do GitHub (publicados pelo GitHub Actions nas tags v*).
// Achando, avisa o app (pop-up), baixa quando a pessoa pede e instala ao reiniciar
// (ou ao fechar o app, se ela preferir depois).
// - Windows (NSIS) e Linux (AppImage): electron-updater, que lê latest.yml / latest-linux.yml do Release.
// - macOS: o app não é assinado, e o macOS só aceita atualização automática de app assinado. Lá o app só
//   avisa da versão nova e abre a página do Release para baixar o .dmg.
// Estados enviados à página (canal 'atualizacao'):
//   { estado: 'nenhuma' | 'disponivel' | 'baixando' | 'pronta' | 'erro', versao, progresso, manual, url }

function criarAtualizacao({ app, shell, net, getWindow, repo }) {
  const paginaRelease = (versao) => `https://github.com/${repo}/releases/${versao ? `tag/v${versao}` : 'latest'}`;
  let situacao = { estado: 'nenhuma', versao: '', progresso: 0, manual: false, url: '' };
  let updater = null;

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

  // macOS: só consulta o último Release (sem baixar nem instalar)
  async function verificarManual() {
    try {
      const resp = await net.fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
        headers: { Accept: 'application/vnd.github+json', 'User-Agent': `${app.getName()}-updater` },
      });
      if (!resp.ok) return;
      const dados = await resp.json();
      const versao = String(dados.tag_name || '').replace(/^v/, '');
      if (versao && maisNova(versao, app.getVersion())) {
        enviar({ estado: 'disponivel', versao, manual: true, url: dados.html_url || paginaRelease(versao) });
      }
    } catch { /* sem internet: tenta de novo na próxima abertura */ }
  }

  function prepararUpdater() {
    try {
      ({ autoUpdater: updater } = require('electron-updater'));
    } catch {
      updater = null;
      return;
    }
    updater.autoDownload = false; // baixa só quando a pessoa pede
    updater.autoInstallOnAppQuit = true; // baixada e não instalada: instala ao fechar o app
    updater.allowDowngrade = false;
    updater.logger = null;
    updater.on('update-available', (info) => {
      enviar({ estado: 'disponivel', versao: info?.version || '', manual: false, url: paginaRelease(info?.version) });
    });
    updater.on('update-not-available', () => enviar({ estado: 'nenhuma' }));
    updater.on('download-progress', (p) => enviar({ estado: 'baixando', progresso: Math.round(p?.percent || 0) }));
    updater.on('update-downloaded', (info) => enviar({ estado: 'pronta', versao: info?.version || situacao.versao, progresso: 100 }));
    updater.on('error', () => {
      // Durante o download, avisa (com o link do Release); antes disso, o erro é só falta de internet
      if (situacao.estado === 'baixando') enviar({ estado: 'erro' });
    });
  }

  async function verificar() {
    // Só o app instalado se atualiza (rodando do código, não há o que atualizar)
    if (!app.isPackaged) return;
    if (process.platform === 'darwin') return verificarManual();
    // Linux fora de AppImage (ex.: pacote extraído): não há como se substituir
    if (process.platform === 'linux' && !process.env.APPIMAGE) return verificarManual();
    if (!updater) prepararUpdater();
    if (!updater) return verificarManual();
    try { await updater.checkForUpdates(); } catch { /* sem internet */ }
  }

  function registrar(ipcMain) {
    ipcMain.handle('atualizacao-situacao', () => situacao);
    ipcMain.handle('atualizacao-baixar', async () => {
      if (situacao.manual || !updater) {
        shell.openExternal(situacao.url || paginaRelease(situacao.versao));
        return situacao;
      }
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

  // Procura alguns segundos depois de abrir (para não pesar na abertura) e de novo a cada 6 horas
  function iniciar() {
    setTimeout(verificar, 8000);
    setInterval(() => { if (situacao.estado === 'nenhuma' || situacao.estado === 'disponivel') verificar(); }, 6 * 60 * 60 * 1000);
  }

  return { registrar, iniciar, verificar };
}

module.exports = { criarAtualizacao };
