// Ajustes › Biblioteca › Celular pelo Wi-Fi (só no app instalado no computador)
// Liga o servidor do computador e mostra o QR code que o celular escaneia.
import { useEffect, useState } from 'react';
import { Smartphone, Unplug, Wifi } from 'lucide-react';
import QRCode from 'qrcode';
import { desktop, type CelularSituacao } from '../lib/desktopBridge';
import { SettingToggle } from '../views/SettingsView';

type T = (key: string, vars?: Record<string, string | number>) => string;

export function CelularSetting({ t, showToast }: { t: T; showToast: (msg: string) => void }) {
  const [situacao, setSituacao] = useState<CelularSituacao | null>(null);
  const [qr, setQr] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [escolhido, setEscolhido] = useState(0);

  useEffect(() => {
    desktop?.celularSituacao?.().then(setSituacao).catch(() => {});
  }, []);

  const principal = situacao?.ligado ? (situacao.enderecos[escolhido] || situacao.enderecos[0]) : undefined;
  useEffect(() => {
    if (!principal) { setQr(''); return; }
    QRCode.toDataURL(principal.url, { margin: 1, width: 360, errorCorrectionLevel: 'M' })
      .then(setQr)
      .catch(() => setQr(''));
  }, [principal?.url]);

  if (!desktop?.celularSituacao) return null;

  const ligar = async (valor: boolean) => {
    if (ocupado) return;
    setOcupado(true);
    try {
      const nova = await desktop!.celularLigar!(valor);
      setSituacao(nova);
      // Avisa a biblioteca para mandar (ou parar de mandar) a lista de livros ao servidor
      window.dispatchEvent(new CustomEvent('celular-ligado', { detail: nova.ligado }));
    } finally { setOcupado(false); }
  };
  const desconectarTodos = async () => {
    setSituacao(await desktop!.celularNovoToken!());
    showToast(t('phone_link_disconnected'));
  };

  const ligado = Boolean(situacao?.ligado);

  return (
    <div className="max-md:hidden [@media(pointer:coarse)]:hidden settings-list-row py-3 sm:py-3.5 px-4 sm:px-5 rounded-[32px] bg-card/60 backdrop-blur-xl transition-colors flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-winblue/10 text-winblue flex items-center justify-center shrink-0">
            <Smartphone size={20} />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-base text-[var(--text-main)]">{t('phone_link_title')}</span>
            <span className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">{t('phone_link_sub')}</span>
          </div>
        </div>
        <SettingToggle checked={ligado} onChange={ligar} enabledLabel={t('phone_link_on')} disabledLabel={t('phone_link_off')} />
      </div>

      {situacao?.erro && !ligado && (
        <p className="text-sm text-red-500 ps-14">{t('phone_link_error', { error: situacao.erro })}</p>
      )}

      {ligado && situacao && (
        situacao.enderecos.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)] ps-14">{t('phone_link_no_network')}</p>
        ) : (
          <div className="flex items-start gap-5 ps-14 pb-1">
            <div className="w-40 h-40 shrink-0 rounded-2xl bg-white p-2 shadow-sm">
              {qr && <img src={qr} alt={t('phone_link_qr_alt')} className="w-full h-full [image-rendering:pixelated]" />}
            </div>
            <div className="flex flex-col gap-2 min-w-0 text-sm">
              <p className="text-[var(--text-main)] font-medium">{t('phone_link_scan')}</p>
              {/* O PC pode ter mais de uma rede (cabo e Wi-Fi, VPN): se o celular não abrir, troque o endereço do código */}
              {situacao.enderecos.length > 1 ? (
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]">
                  <span>{t('phone_link_network')}</span>
                  {situacao.enderecos.map((e, i) => (
                    <button
                      key={e.ip}
                      type="button"
                      onClick={() => setEscolhido(i)}
                      title={e.nome}
                      className={`h-7 px-3 rounded-full font-mono cursor-pointer transition-colors inline-flex items-center gap-1.5 ${principal?.ip === e.ip ? 'bg-winblue/15 text-winblue' : 'bg-card/75 hover:bg-[var(--hover-fill)]'}`}
                    >
                      <Wifi size={12} />
                      <span>{e.ip}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[var(--text-muted)]">{t('phone_link_network')} <span className="font-mono">{principal?.ip}</span></p>
              )}
              <p className="text-xs text-[var(--text-muted)]">{t('phone_link_firewall')}</p>
              <div>
                <button
                  type="button"
                  data-press="true"
                  onClick={desconectarTodos}
                  className="mt-1 h-8 px-4 rounded-full bg-card/75 backdrop-blur-3xl shadow-sm text-[var(--text-main)] hover:bg-[var(--hover-fill)] font-semibold text-xs transition-all cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Unplug size={14} />
                  <span>{t('phone_link_disconnect')}</span>
                </button>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}
