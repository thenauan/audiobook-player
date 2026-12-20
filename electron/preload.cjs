// Ponte segura entre o app (página) e o Electron
const { contextBridge, ipcRenderer, webUtils } = require('electron');

// Idioma escolhido no instalador (Windows); undefined quando não há
let installerLanguage;
try { installerLanguage = ipcRenderer.sendSync('get-installer-language') || undefined; } catch { installerLanguage = undefined; }

contextBridge.exposeInMainWorld('electron', {
  isDesktopApp: true,
  installerLanguage,
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  openPath: (target) => ipcRenderer.invoke('open-path', target),
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  saveAudiobook: (fileName, folder, data) => ipcRenderer.invoke('save-audiobook', fileName, folder, data),
  scanLibraryFolder: (folder) => ipcRenderer.invoke('scan-library-folder', folder),
  readAudioFile: (filePath) => ipcRenderer.invoke('read-audio-file', filePath),
  writeAudioFile: (filePath, data) => ipcRenderer.invoke('write-audio-file', filePath, data),
  // Caminho do arquivo escolhido (para gravar os metadados editados também no original)
  getPathForFile: (file) => { try { return webUtils.getPathForFile(file) || ''; } catch { return ''; } },
  closeApp: () => ipcRenderer.invoke('close-app'),
  getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
  // Celular pelo Wi-Fi
  celularSituacao: () => ipcRenderer.invoke('celular-situacao'),
  celularLigar: (ligado) => ipcRenderer.invoke('celular-ligar', Boolean(ligado)),
  celularNovoToken: () => ipcRenderer.invoke('celular-novo-token'),
  celularLivros: (lista) => ipcRenderer.invoke('celular-livros', lista),
  celularIdioma: (idioma) => ipcRenderer.invoke('celular-idioma', idioma),
  celularImportado: (caminho) => ipcRenderer.invoke('celular-importado', caminho),
  // Atualização automática do app instalado
  atualizacaoSituacao: () => ipcRenderer.invoke('atualizacao-situacao'),
  atualizacaoBaixar: (opcoes) => ipcRenderer.invoke('atualizacao-baixar', opcoes || null),
  atualizacaoVerificar: () => ipcRenderer.invoke('atualizacao-verificar'),
  atualizacaoPreferencias: (novas) => ipcRenderer.invoke('atualizacao-preferencias', novas || null),
  atualizacaoReiniciar: () => ipcRenderer.invoke('atualizacao-reiniciar'),
  atualizacaoPagina: () => ipcRenderer.invoke('atualizacao-pagina'),
  onAtualizacao: (cb) => {
    const fn = (_e, dados) => cb(dados);
    ipcRenderer.on('atualizacao', fn);
    return () => ipcRenderer.removeListener('atualizacao', fn);
  },
  onCelularDetalhes: (cb) => {
    const fn = (_e, dados) => cb(dados);
    ipcRenderer.on('celular-detalhes', fn);
    return () => ipcRenderer.removeListener('celular-detalhes', fn);
  },
  celularDetalhesResposta: (pedido, dados) => ipcRenderer.invoke('celular-detalhes-resposta', pedido, dados),
  onCelularRecebido: (cb) => {
    const fn = (_e, dados) => cb(dados);
    ipcRenderer.on('celular-recebido', fn);
    return () => ipcRenderer.removeListener('celular-recebido', fn);
  },
});
