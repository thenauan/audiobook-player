// ===== Celular pelo Wi-Fi (só no app instalado) =====
// O servidor fica no Electron (electron/celular.cjs). Daqui a janela:
// - manda a lista dos livros que têm arquivo no computador, com uma capa pequena, sempre que a biblioteca muda;
// - importa na biblioteca os audiobooks que chegam do celular.
import { useEffect, useMemo, useRef, useState } from 'react';
import { desktop, type CelularLivro } from './desktopBridge';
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
}

export function useCelularLink({ books, pronto, importar, avisar, textoRecebido }: Opcoes) {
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
    .map((b) => `${b.id}|${b.title}|${b.author}|${b.filePath}|${b.cover?.length || 0}`)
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
