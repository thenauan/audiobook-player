// Símbolo do Audiobook Generator numa cor só (a do texto, então acompanha o tema): as barras de som e as estrelas
// do ícone, o mesmo desenho do app. `size` é a altura; a largura acompanha a proporção
const VIEWBOX = '0 0 130 100';
const PATH = 'M65 12C53 3 34 -1 12 1Q0 2 0 14V75Q0 87 12 86C34 84 52 88 65 100C78 88 96 84 118 86Q130 87 130 75V14Q130 2 118 1C96 -1 77 3 65 12ZM61.6 15.4A3.4 3.4 0 0 1 68.4 15.4C68.4 37.6 79.4 48.6 101.6 48.6A3.4 3.4 0 0 1 101.6 55.4C79.4 55.4 68.4 66.4 68.4 88.6A3.4 3.4 0 0 1 61.6 88.6C61.6 66.4 50.6 55.4 28.4 55.4A3.4 3.4 0 0 1 28.4 48.6C50.6 48.6 61.6 37.6 61.6 15.4Z';

export function GeneratorGlyph({ size, className }: { size?: number | string; className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={VIEWBOX} style={{ height: size ?? 16, width: 'auto' }} fill="currentColor" className={className} aria-hidden="true">
      <path fillRule="evenodd" d={PATH} />
    </svg>
  );
}
