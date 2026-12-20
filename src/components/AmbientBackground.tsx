// Fundo animado das telas de ajustes iniciais, novidades e erro: o mesmo da página do celular pelo Wi-Fi, com manchas
// em azul claro, azul escuro, azul médio, roxo e lilás sobre branco (tema claro) ou preto (escuro). O movimento roda
// no CSS, sem custo de JavaScript a cada quadro.
export function AmbientBackground() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className={`ambient-orb ambient-orb-${i}`} />)}
    </div>
  );
}
