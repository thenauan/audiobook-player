// ===== App instalado (Windows, macOS e Linux) =====
// O app só acessa arquivos e pastas do computador quando está instalado: nesse caso o Electron oferece
// estas funções (electron/preload.cjs). No site (navegador ou atalho no celular) tudo roda só na web,
// sem servidor: os áudios ficam guardados no próprio navegador e os arquivos entram pelo seletor.

export interface DesktopBridge {
  isDesktopApp: true;
  installerLanguage?: string;
  openExternal: (url: string) => Promise<void>;
  openPath: (target: string) => Promise<string>;
  selectFolder: () => Promise<string>;
  saveAudiobook: (fileName: string, folder: string, data: ArrayBuffer) => Promise<string>;
  scanLibraryFolder: (folder: string) => Promise<{ folder: string; exists: boolean; files: { name: string; path: string; size: number; mtime?: number }[] }>;
  readAudioFile: (filePath: string) => Promise<Uint8Array | null>;
  /** Grava o arquivo no lugar (metadados editados). Versões antigas do app instalado não têm */
  writeAudioFile?: (filePath: string, data: ArrayBuffer) => Promise<boolean>;
  getPathForFile?: (file: File) => string;
  closeApp: () => Promise<void>;
  /** Versões antigas do app instalado não têm */
  getSystemInfo?: () => Promise<{ cores: number; cpuModel: string; ramGB: number }>;
  /** Celular pelo Wi-Fi (versões antigas do app instalado não têm) */
  celularSituacao?: () => Promise<CelularSituacao>;
  celularLigar?: (ligado: boolean) => Promise<CelularSituacao>;
  celularNovoToken?: () => Promise<CelularSituacao>;
  celularLivros?: (lista: CelularLivro[]) => Promise<boolean>;
  celularImportado?: (caminho: string) => Promise<boolean>;
  onCelularRecebido?: (cb: (dados: { caminho: string; nome: string }) => void) => () => void;
  /** Atualização automática (versões antigas do app instalado não têm) */
  atualizacaoSituacao?: () => Promise<AtualizacaoSituacao>;
  atualizacaoBaixar?: () => Promise<AtualizacaoSituacao>;
  atualizacaoReiniciar?: () => Promise<boolean>;
  atualizacaoPagina?: () => Promise<void>;
  onAtualizacao?: (cb: (dados: AtualizacaoSituacao) => void) => () => void;
}

export interface AtualizacaoSituacao {
  estado: 'nenhuma' | 'disponivel' | 'baixando' | 'pronta' | 'erro';
  versao: string;
  progresso: number;
  /** macOS (app sem assinatura): só abre a página do Release para baixar */
  manual: boolean;
  url: string;
}

export interface CelularSituacao {
  ligado: boolean;
  erro: string;
  porta: number;
  nomePc: string;
  enderecos: { ip: string; nome: string; url: string }[];
  ultimoAcesso: number;
}

export interface CelularLivro {
  id: string;
  titulo: string;
  autor: string;
  caminho: string;
  capa?: string;
}

export const desktop: DesktopBridge | undefined =
  typeof window !== 'undefined' ? ((window as any).electron as DesktopBridge | undefined) : undefined;

// Recursos que dependem de pastas do computador (biblioteca no disco, abrir pasta, sincronizar)
export const IS_INSTALLED_APP = Boolean(desktop?.isDesktopApp);

// iPhone/iPad (inclusive iPad que se apresenta como Mac)
export const IS_APPLE_TOUCH = typeof navigator !== 'undefined' && (
  /iPhone|iPad|iPod/.test(navigator.userAgent || '') ||
  (/Macintosh/.test(navigator.userAgent || '') && (navigator.maxTouchPoints || 0) > 1)
);
