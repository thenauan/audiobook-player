// Símbolo do app em 2D e numa cor só: marcador de página com ondas sonoras recortadas. Segue a cor do texto (branco no
// tema escuro, preto no claro). O recorte é justo nas formas, para o nome ficar colado nele. Sem "height", tem a altura
// das letras do texto ao lado (com o contêiner em items-baseline, a base do símbolo fica na linha do texto).
export const LOGO_PATH = 'M0.0 16.0A16 16 0 0 1 16.0 0.0L54.0 0.0A16 16 0 0 1 70.0 16.0L70.0 89.1A6 6 0 0 1 60.8 94.2L37.1 79.3A4 4 0 0 0 32.9 79.3L9.2 94.2A6 6 0 0 1 0.0 89.1ZM18 30H18A5 5 0 0 1 23 35V45A5 5 0 0 1 18 50H18A5 5 0 0 1 13 45V35A5 5 0 0 1 18 30ZM35 17H35A5 5 0 0 1 40 22V58A5 5 0 0 1 35 63H35A5 5 0 0 1 30 58V22A5 5 0 0 1 35 17ZM52 30H52A5 5 0 0 1 57 35V45A5 5 0 0 1 52 50H52A5 5 0 0 1 47 45V35A5 5 0 0 1 52 30Z';
export const LOGO_W = 70;
export const LOGO_H = 100;

export function AppLogo({ height, className }: { height?: number; className?: string }) {
  return (
    <svg viewBox={`0 0 ${LOGO_W} ${LOGO_H}`} style={{ height: height ?? '0.72em', width: 'auto' }} fill="currentColor" className={className} aria-hidden="true">
      <path d={LOGO_PATH} fillRule="evenodd" />
    </svg>
  );
}
