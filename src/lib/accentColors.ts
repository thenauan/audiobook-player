// Cor de destaque: só cores da paleta do próprio app (a do ícone: tons de azul).
// hex: tema claro (legível sobre branco); dark: tema escuro; sober*: com "Aumentar contraste" do sistema
export const DEFAULT_ACCENT = 'blue';
export const ACCENT_COLORS: Record<string, { name: string; hex: string; dark: string; soberLight: string; soberDark: string }> = {
  blue: { name: 'Azul', hex: '#0066CC', dark: '#0A84FF', soberLight: '#0040DD', soberDark: '#409CFF' },
  sky: { name: 'Azul-claro', hex: '#0077B6', dark: '#4DB5FF', soberLight: '#005A8C', soberDark: '#85CCFF' },
  royal: { name: 'Azul-royal', hex: '#2B4FD8', dark: '#6383FF', soberLight: '#1E389C', soberDark: '#95A9FF' },
  navy: { name: 'Azul-marinho', hex: '#1B4585', dark: '#6C93D6', soberLight: '#12305E', soberDark: '#9BB7E6' },
  steel: { name: 'Azul-aço', hex: '#3F6C8F', dark: '#7FAACC', soberLight: '#2D4F6A', soberDark: '#A9C7DE' },
};
