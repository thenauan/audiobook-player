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
  celularIdioma?: (idioma: string) => Promise<boolean>;
  celularImportado?: (caminho: string) => Promise<boolean>;
  onCelularRecebido?: (cb: (dados: { caminho: string; nome: string }) => void) => () => void;
  onCelularDetalhes?: (cb: (dados: { pedido: number; id: string }) => void) => () => void;
  celularDetalhesResposta?: (pedido: number, dados: CelularDetalhes | null) => Promise<boolean>;
  /** Atualização automática (versões antigas do app instalado não têm) */
  atualizacaoSituacao?: () => Promise<AtualizacaoSituacao>;
  atualizacaoBaixar?: (opcoes?: { instalarAoTerminar?: boolean }) => Promise<AtualizacaoSituacao>;
  atualizacaoVerificar?: () => Promise<AtualizacaoSituacao>;
  /** Sem argumento, só lê; com, grava e devolve as preferências */
  atualizacaoPreferencias?: (novas?: Partial<AtualizacaoPreferencias>) => Promise<AtualizacaoPreferencias>;
  atualizacaoReiniciar?: () => Promise<boolean>;
  atualizacaoPagina?: () => Promise<void>;
  onAtualizacao?: (cb: (dados: AtualizacaoSituacao) => void) => () => void;
}

export interface AtualizacaoSituacao {
  /** nenhuma: ainda não buscou (ou a busca falhou); atualizado: já está na versão mais recente */
  estado: 'nenhuma' | 'verificando' | 'atualizado' | 'disponivel' | 'baixando' | 'pronta' | 'erro';
  versao: string;
  progresso: number;
  /** macOS (app sem assinatura): só abre a página do Release para baixar */
  manual: boolean;
  url: string;
  /** Texto do Release no GitHub (Markdown) */
  notas: string;
  /** Data de publicação (ISO) */
  data: string;
  /** Tamanho do download, em bytes */
  tamanho: number;
  verificadoEm: number;
  falhaBusca: boolean;
  /** false quando o app roda do código (não se atualiza) */
  disponivelNoApp?: boolean;
}

export interface AtualizacaoPreferencias {
  buscarAoAbrir: boolean;
  automatica: boolean;
}

export interface CelularSituacao {
  ligado: boolean;
  erro: string;
  porta: number;
  nomePc: string;
  enderecos: { ip: string; nome: string; url: string }[];
  ultimoAcesso: number;
}

// Página de um audiobook no celular (só leitura): o que a página mostra além da lista
export interface CelularDetalhes {
  sinopse: string;
  ano: string;
  narrador: string;
  genero: string;
  explicito: boolean;
  duracao: string;
  capitulos: { t: string; d: number }[];
  capa: string; // data URL (capa maior)
}

export interface CelularLivro {
  id: string;
  titulo: string;
  autor: string;
  caminho: string;
  capa?: string;
  genero?: string;
  idioma?: string;
  adicionado?: number;
  duracao?: number; // segundos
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
