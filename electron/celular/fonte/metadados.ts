// Fonte do metadados.js da página do celular (gerado com `npm run celular:metadados`).
// Lê capa, título e autor dos audiobooks escolhidos no celular com o mesmo leitor do Player, e tira a cor de destaque
// da capa com a mesma paleta do app. Os tons do fundo e da barra de progresso são os dos cards do Estúdio
// (BookStudio, src/lib/covers.ts: hexToHsl, hslToHex, getCoverAmbientTones e getCoverProgressStyle), copiados aqui.
import { parseAudioMetadata } from '../../../src/audio/audioMetadata';
import { extractCoverPalette, getBookHighlightTheme, getGenericCoverColor } from '../../../src/lib/coverArt';

function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const c = hex.replace('#', '');
  const r = (parseInt(c.substring(0, 2), 16) || 0) / 255;
  const g = (parseInt(c.substring(2, 4), 16) || 0) / 255;
  const b = (parseInt(c.substring(4, 6), 16) || 0) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h = Math.round(h * 60);
  }
  return { h, s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToHex(h: number, s: number, l: number): string {
  const sNorm = Math.max(0, Math.min(100, s)) / 100;
  const lNorm = Math.max(0, Math.min(100, l)) / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sNorm * Math.min(lNorm, 1 - lNorm);
  const f = (n: number) => lNorm - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x: number) => Math.round(x * 255).toString(16).padStart(2, '0');
  return '#' + toHex(f(0)) + toHex(f(8)) + toHex(f(4));
}

function getCoverAmbientTones(coverHex: string) {
  const { h, s } = hexToHsl(coverHex || '#007AFF');
  const sat = s < 12 ? s : Math.min(90, Math.max(40, s));
  return {
    tonePrimary: hslToHex(h, sat, 48),
    toneLight: hslToHex(h, Math.min(95, sat + 8), 64),
    toneVeryLight: hslToHex(h, Math.min(95, sat + 10), 80),
    toneMedium: hslToHex(h, sat, 56),
    toneDeep: hslToHex(h, Math.min(90, sat + 5), 26),
    toneVeryDark: hslToHex(h, Math.max(10, sat * 0.8), 12),
    tonePastel: hslToHex(h, Math.max(10, sat * 0.7), 86),
    toneWhiteTint: hslToHex(h, Math.max(8, sat * 0.4), 95),
  };
}

function getCoverProgressStyle(coverHex: string, isDark: boolean) {
  const hex = coverHex || '#007AFF';
  const { h, s } = hexToHsl(hex);
  const isLowSat = s < 12;
  const baseS = isLowSat ? s : Math.min(100, Math.max(35, s));
  if (isDark) {
    const barColor1 = hslToHex(h, Math.min(100, Math.max(50, Math.round(baseS * 1.15))), 54);
    const barColor2 = hslToHex(h, Math.min(100, Math.max(60, Math.round(baseS * 1.25))), 64);
    const trackBg = hslToHex(h, Math.min(45, Math.round(baseS * 0.4)), 16);
    return { barFill: `linear-gradient(90deg, ${barColor1}, ${barColor2})`, barShadow: `0 0 14px ${barColor1}90, 0 0 5px ${barColor2}`, trackBg: `${trackBg}CC`, barColor: barColor1 };
  }
  const barColor1 = hslToHex(h, Math.min(95, Math.max(55, Math.round(baseS * 1.2))), 45);
  const barColor2 = hslToHex(h, Math.min(100, Math.max(65, Math.round(baseS * 1.3))), 54);
  const trackBg = hslToHex(h, Math.min(35, Math.round(baseS * 0.35)), 72);
  return { barFill: `linear-gradient(90deg, ${barColor1}, ${barColor2})`, barShadow: `0 0 14px ${barColor1}80, 0 0 5px ${barColor2}`, trackBg: `${trackBg}99`, barColor: barColor1 };
}

// Cor de destaque de uma capa (como o Player: a imagem reduzida a 32 x 32 e a paleta por matiz)
function corDaCapa(src: string): Promise<string | null> {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 32; c.height = 32;
        const ctx = c.getContext('2d');
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0, 32, 32);
        resolve(extractCoverPalette(ctx.getImageData(0, 0, 32, 32).data)?.primary || null);
      } catch { resolve(null); }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function lerAudiobook(file: File) {
  const m = await parseAudioMetadata(file);
  const cor = m.cover ? await corDaCapa(m.cover) : null;
  return { titulo: m.title, autor: m.author, capa: m.cover, cor };
}

// Cor de destaque de uma página de audiobook, como no Player: a cor da capa ajustada para o tema (ou a cor da capa
// genérica, sem capa)
async function destaqueDoLivro(capa: string | null, titulo: string, autor: string, escuro: boolean) {
  const bruta = (capa ? await corDaCapa(capa) : null) || getGenericCoverColor(undefined, titulo, autor);
  return getBookHighlightTheme(bruta, escuro);
}

(window as unknown as Record<string, unknown>).PlayerMetadados = { lerAudiobook, getCoverAmbientTones, getCoverProgressStyle, destaqueDoLivro };
