import { useSyncExternalStore } from 'react';
import { desktop, type AtualizacaoSituacao, type AtualizacaoPreferencias } from './desktopBridge';

// ===== Atualização do app instalado (estado compartilhado) =====
// O processo principal (electron/atualizacao.cjs) busca, baixa e instala; aqui a página guarda a situação
// e as preferências para o botão do cabeçalho, a tela de novidades e Ajustes › Sistema › Atualizações.

export const OPEN_UPDATE_INFO_EVENT = 'open-update-info';
export const UPDATES_SUPPORTED = Boolean(desktop?.onAtualizacao);

const VAZIA: AtualizacaoSituacao = { estado: 'nenhuma', versao: '', progresso: 0, manual: false, url: '', notas: '', data: '', tamanho: 0, verificadoEm: 0, falhaBusca: false };

let situacao: AtualizacaoSituacao = VAZIA;
let prefs: AtualizacaoPreferencias = { buscarAoAbrir: true, automatica: false };
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((fn) => fn());
let iniciado = false;

function iniciar() {
  if (iniciado || !UPDATES_SUPPORTED) return;
  iniciado = true;
  desktop?.atualizacaoSituacao?.().then((s) => { situacao = { ...VAZIA, ...s }; avisar(); }).catch(() => {});
  desktop?.atualizacaoPreferencias?.().then((p) => { prefs = p; avisar(); }).catch(() => {});
  desktop?.onAtualizacao?.((s) => { situacao = { ...VAZIA, ...s }; avisar(); });
}

function assinar(fn: () => void) {
  iniciar();
  ouvintes.add(fn);
  return () => { ouvintes.delete(fn); };
}

export function useUpdateState(): AtualizacaoSituacao {
  return useSyncExternalStore(assinar, () => situacao, () => VAZIA);
}

export function useUpdatePrefs(): AtualizacaoPreferencias {
  return useSyncExternalStore(assinar, () => prefs, () => prefs);
}

export async function setUpdatePrefs(novas: Partial<AtualizacaoPreferencias>) {
  prefs = { ...prefs, ...novas };
  avisar();
  try { prefs = (await desktop?.atualizacaoPreferencias?.(novas)) || prefs; avisar(); } catch { /* fica o que a pessoa escolheu */ }
}

// ----- Simulação (modo de desenvolvedor) -----
// Finge uma versão nova para ver o fluxo inteiro (botão com brilho, pop-up, tela de novidades, Atualizar agora,
// andamento do download e Reiniciar) sem publicar nada nem baixar arquivos. Também funciona no site.
let simulando = false;
let simulacaoTimer: ReturnType<typeof setInterval> | null = null;
const NOTAS_SIMULADAS = [
  '## Novidades',
  '- Recurso de teste: uma novidade fictícia para conferir a lista de novidades',
  '- Outra novidade, com um texto um pouco mais longo para ver como a lista quebra as linhas na tela',
  "## What's new",
  '- Test feature: a made-up change to check the list',
  '- Another change, with a slightly longer text to see how the list wraps on screen',
].join('\n');

export function simulateUpdate() {
  if (simulacaoTimer) clearInterval(simulacaoTimer);
  simulando = true;
  situacao = {
    ...VAZIA, estado: 'disponivel', versao: '9.9.9', url: 'https://github.com/thenauan/audiobook-player/releases',
    notas: NOTAS_SIMULADAS, data: new Date().toISOString(), tamanho: 98_000_000, verificadoEm: Date.now(), disponivelNoApp: true,
  };
  avisar();
}

function simularDownload() {
  if (simulacaoTimer) clearInterval(simulacaoTimer);
  let p = 0;
  situacao = { ...situacao, estado: 'baixando', progresso: 0 };
  avisar();
  simulacaoTimer = setInterval(() => {
    p += 8;
    situacao = p >= 100 ? { ...situacao, estado: 'pronta', progresso: 100 } : { ...situacao, estado: 'baixando', progresso: p };
    if (p >= 100 && simulacaoTimer) { clearInterval(simulacaoTimer); simulacaoTimer = null; }
    avisar();
  }, 250);
}

function encerrarSimulacao() {
  if (simulacaoTimer) clearInterval(simulacaoTimer);
  simulacaoTimer = null;
  simulando = false;
  situacao = { ...VAZIA, estado: 'atualizado', verificadoEm: Date.now() };
  avisar();
}

export function useUpdateSimulated(): boolean {
  return useSyncExternalStore(assinar, () => simulando, () => false);
}

export const checkForUpdates = () => (simulando ? Promise.resolve(situacao) : desktop?.atualizacaoVerificar?.());
// "Atualizar agora": baixa e, ao terminar, reinicia e instala
export const updateNow = () => (simulando ? simularDownload() : desktop?.atualizacaoBaixar?.({ instalarAoTerminar: true }));

export const restartToUpdate = () => (simulando ? encerrarSimulacao() : desktop?.atualizacaoReiniciar?.());
export const openReleasePage = () => (simulando ? window.open(situacao.url, '_blank') : desktop?.atualizacaoPagina?.());
export const openUpdateInfo = () => window.dispatchEvent(new Event(OPEN_UPDATE_INFO_EVENT));

// "1.2 MB" / "85 MB"
export function formatBytes(bytes: number, locale: string): string {
  if (!bytes) return '';
  const mb = bytes / (1024 * 1024);
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: mb < 10 ? 1 : 0 }).format(mb)} MB`;
}

// Texto do Release (Markdown) em itens simples: títulos, listas e parágrafos, sem HTML
export function parseReleaseNotes(md: string): { kind: 'heading' | 'item' | 'text'; text: string }[] {
  const limpar = (s: string) => s
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[*_`~]+/g, '')
    .trim();
  const out: { kind: 'heading' | 'item' | 'text'; text: string }[] = [];
  for (const linha of String(md || '').split(/\r?\n/)) {
    const l = linha.trim();
    if (!l || /^-{3,}$/.test(l)) continue;
    // A linha de coautoria dos commits não interessa a quem usa o app
    if (/^co-authored-by:/i.test(l) || /generated with/i.test(l)) continue;
    const h = l.match(/^#{1,6}\s+(.*)$/);
    const it = l.match(/^(?:[-*+]|\d+[.)])\s+(.*)$/);
    const text = limpar(h ? h[1] : it ? it[1] : l);
    if (!text) continue;
    out.push({ kind: h ? 'heading' : it ? 'item' : 'text', text });
  }
  return out;
}
