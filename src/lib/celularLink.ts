// ===== Celular pelo Wi-Fi (só no app instalado) =====
// O servidor fica no Electron (electron/celular.cjs). Daqui a janela:
// - manda a lista dos livros que têm arquivo no computador, com uma capa pequena, sempre que a biblioteca muda;
// - importa na biblioteca os audiobooks que chegam do celular.
import { useEffect, useMemo, useRef, useState } from 'react';
import { splitGenreValues } from '../data/genreData';
import { normalizeAudiobookLanguage } from '../i18n/translations';
import { desktop, type CelularLivro, type CelularDetalhes } from './desktopBridge';
import { resolveNarratorAndLanguage } from '../data/catalog';
import { getBookDurationInSeconds } from '../components/popups/Popovers';
import type { Audiobook } from '../data/catalog';

const LADO_CAPA = 120;
const capasPequenas = new Map<string, string>(); // capa original -> miniatura (data URL JPEG)

function miniatura(src: string): Promise<string> {
  const pronta = capasPequenas.get(src);
  if (pronta !== undefined) return Promise.resolve(pronta);
  return new Promise((resolve) => {
    const img = new Image();
    const fim = (valor: string) => { capasPequenas.set(src, valor); resolve(valor); };
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = LADO_CAPA;
        canvas.height = LADO_CAPA;
        const ctx = canvas.getContext('2d');
        if (!ctx || !img.naturalWidth || !img.naturalHeight) return fim('');
        // Recorte quadrado do centro (a página mostra a capa num quadrado)
        const lado = Math.min(img.naturalWidth, img.naturalHeight);
        ctx.drawImage(img, (img.naturalWidth - lado) / 2, (img.naturalHeight - lado) / 2, lado, lado, 0, 0, LADO_CAPA, LADO_CAPA);
        fim(canvas.toDataURL('image/jpeg', 0.8));
      } catch {
        fim(''); // capa de outro site sem permissão de leitura: a página mostra a inicial do título
      }
    };
    img.onerror = () => fim('');
    img.src = src;
  });
}

// Capa maior para a página do audiobook no celular (até 720 px de largura, sem recorte)
function capaGrande(src: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const escala = Math.min(1, 720 / Math.max(1, img.naturalWidth));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.naturalWidth * escala));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * escala));
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve('');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      } catch { resolve(''); }
    };
    img.onerror = () => resolve('');
    img.src = src;
  });
}

async function listaParaOCelular(books: Audiobook[]): Promise<CelularLivro[]> {
  const lista: CelularLivro[] = [];
  for (const b of books) {
    if (!b.filePath) continue;
    lista.push({
      id: b.id,
      titulo: b.title || b.fileName || '',
      autor: b.author || '',
      caminho: b.filePath,
      capa: b.cover ? await miniatura(b.cover) : '',
      // Para os filtros da página do celular
      genero: splitGenreValues(b.category).find(g => g && !/desconhecid/i.test(g)) || '',
      idioma: normalizeAudiobookLanguage(b.language) || '',
      adicionado: Number(b.addedDate) || 0,
      duracao: Math.round(getBookDurationInSeconds(b)) || 0,
    });
  }
  return lista;
}

interface Opcoes {
  books: Audiobook[];
  pronto: boolean;
  importar: (files: File[]) => void;
  avisar: (texto: string) => void;
  textoRecebido: (nome: string) => string;
  // Idioma da interface do app: a página do celular usa o mesmo
  idioma: string;
}

export function useCelularLink({ books, pronto, importar, avisar, textoRecebido, idioma }: Opcoes) {
  const importarRef = useRef(importar);
  const avisarRef = useRef(avisar);
  const textoRef = useRef(textoRecebido);
  importarRef.current = importar;
  avisarRef.current = avisar;
  textoRef.current = textoRecebido;

  // Lista de livros: só com a opção ligada e só quando algo que o celular vê mudou (título, autor, arquivo, capa).
  // A biblioteca muda o tempo todo durante a reprodução (posição, progresso): isso não pode gerar trabalho aqui.
  const assinatura = useMemo(() => books
    .filter((b) => b.filePath)
    .map((b) => `${b.id}|${b.title}|${b.author}|${b.filePath}|${b.cover?.length || 0}|${b.category}|${b.language}|${b.durationEst}|${b.chapters?.length || 0}`)
    .join('\n'), [books]);
  const [ligado, setLigado] = useState(false);
  useEffect(() => {
    if (!desktop?.celularSituacao) return;
    desktop.celularSituacao().then((s) => setLigado(s.ligado)).catch(() => {});
    const aoMudar = (e: Event) => setLigado(Boolean((e as CustomEvent<boolean>).detail));
    window.addEventListener('celular-ligado', aoMudar);
    return () => window.removeEventListener('celular-ligado', aoMudar);
  }, []);
  const booksRef = useRef(books);
  booksRef.current = books;
  useEffect(() => {
    if (!pronto || !ligado || !desktop?.celularLivros) return;
    let cancelado = false;
    const espera = window.setTimeout(async () => {
      const lista = await listaParaOCelular(booksRef.current);
      if (!cancelado) desktop?.celularLivros?.(lista).catch(() => {});
    }, 800);
    return () => { cancelado = true; window.clearTimeout(espera); };
  }, [assinatura, pronto, ligado]);

  useEffect(() => {
    if (!ligado || !desktop?.celularIdioma) return;
    desktop.celularIdioma(idioma).catch(() => {});
  }, [idioma, ligado]);

  // Página de um audiobook aberta no celular: manda sinopse, ano, narrador, capítulos e uma capa maior
  useEffect(() => {
    if (!desktop?.onCelularDetalhes) return;
    return desktop.onCelularDetalhes(async ({ pedido, id }) => {
      const b = booksRef.current.find((x) => x.id === id);
      if (!b) { desktop?.celularDetalhesResposta?.(pedido, null).catch(() => {}); return; }
      const { narrator } = resolveNarratorAndLanguage(b);
      const generos = [b.category, b.subgenre].filter((g): g is string => Boolean(g) && !/desconhecid/i.test(String(g)));
      const genero = Array.from(new Set(generos.map((g) => g.trim()))).join(', ');
      const dados: CelularDetalhes = {
        sinopse: b.description || '',
        ano: b.year ? String(b.year) : '',
        narrador: narrator || '',
        genero,
        explicito: Boolean(b.explicit),
        duracao: b.durationEst || '',
        capitulos: (b.chapters || []).map((c) => ({ t: c.title, d: c.duration || 0 })),
        capa: b.cover ? await capaGrande(b.cover) : '',
      };
      desktop?.celularDetalhesResposta?.(pedido, dados).catch(() => {});
    });
  }, []);

  // Audiobooks enviados pelo celular
  useEffect(() => {
    if (!pronto || !desktop?.onCelularRecebido) return;
    return desktop.onCelularRecebido(async ({ caminho, nome }) => {
      try {
        const bytes = await desktop?.readAudioFile(caminho);
        if (!bytes) return;
        avisarRef.current(textoRef.current(nome));
        importarRef.current([new File([bytes as BlobPart], nome)]);
      } catch (err) {
        console.warn('Could not import the file sent from the phone:', err);
      } finally {
        desktop?.celularImportado?.(caminho).catch(() => {});
      }
    });
  }, [pronto]);
}
