import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Download, Clock, RotateCw, ExternalLink, Sparkles } from 'lucide-react';
import { MobileHeaderActions } from './MobileHeaderActions';
import { MorphPopup, morphTriggerAnimate } from './popups/Popovers';
import { getBackdropProps } from './popups/popupUtils';
import { MobileConfirmCard } from './popups/MobileConfirm';
import { useUpdateState, updateNow, restartToUpdate, openReleasePage, openUpdateInfo } from '../lib/appUpdates';

// ===== Cabeçalho da tela da atualização: Atualizar agora / Atualizar depois =====
// Computador: os mesmos dois botões de Salvar / Cancelar da edição (texto + ícone à direita, sem borda, fundo translúcido).
// Celular: a ação principal na pílula do cabeçalho e "Atualizar depois" nos três pontinhos, como nas outras telas.
type T = (key: string, vars?: Record<string, any>) => string;

function usePrimary(t: T) {
  const info = useUpdateState();
  if (info.estado === 'pronta') return { icon: RotateCw, label: t('update_restart'), onClick: () => restartToUpdate(), disabled: false };
  if (info.estado === 'baixando') return { icon: Download, label: t('update_downloading_short', { pct: info.progresso }), onClick: () => {}, disabled: true };
  if (info.estado === 'erro' || info.manual) return { icon: ExternalLink, label: t('update_open_page'), onClick: () => openReleasePage(), disabled: false };
  return { icon: Download, label: t('update_now'), onClick: () => updateNow(), disabled: false };
}

export function UpdateHeaderButtons({ t, goBack }: { t: T; goBack: () => void }) {
  const primary = usePrimary(t);
  const Icon = primary.icon;
  return (
    <div className="flex items-center gap-2.5">
      <motion.button
        data-press="true"
        title={primary.label}
        disabled={primary.disabled}
        onClick={primary.onClick}
        className="px-3.5 max-md:px-0 max-md:w-11 h-9 flex items-center justify-center gap-1.5 rounded-full bg-winblue/20 hover:bg-winblue/30 text-winblue transition-all backdrop-blur-3xl font-semibold text-xs disabled:opacity-60 disabled:cursor-default"
      >
        <span className="max-md:hidden tabular-nums">{primary.label}</span>
        <Icon size={13} className="shrink-0 max-md:w-5 max-md:h-5" />
      </motion.button>
      <motion.button
        data-press="true"
        title={t('update_later_long')}
        onClick={() => goBack()}
        className="px-3.5 max-md:px-0 max-md:w-11 h-9 flex items-center justify-center gap-1.5 rounded-full bg-card/75 shadow-xl hover:bg-[var(--hover-fill)] text-[var(--text-main)] transition-all backdrop-blur-3xl font-semibold text-xs"
      >
        <span className="max-md:hidden">{t('update_later_long')}</span>
        <Clock size={13} className="shrink-0 max-md:w-5 max-md:h-5" />
      </motion.button>
    </div>
  );
}

export function UpdateMobileHeaderActions({ t, goBack }: { t: T; goBack: () => void }) {
  const primary = usePrimary(t);
  const Icon = primary.icon;
  return (
    <MobileHeaderActions
      // A ação rápida também é a 1ª opção dos três pontinhos (MobileHeaderActions junta as duas)
      quick={{ id: 'update-now', icon: <Icon size={15} />, menuIcon: <Icon size={14} />, label: primary.label, onClick: () => { if (!primary.disabled) primary.onClick(); } }}
      menu={[
        { id: 'update-later', icon: <Clock size={14} />, label: t('update_later_long'), onClick: () => goBack() },
      ]}
    />
  );
}

// ===== Botão "Nova versão" no cabeçalho de todas as telas =====
// Aparece quando há versão nova, à esquerda dos botões da tela (como o de sair do modo de desenvolvedor).
// Computador: o botão vira o pop-up (o mesmo de Restaurar ajustes). Celular: um botão redondo do cabeçalho
// que abre o cartão de confirmação na base da tela (o mesmo das ações do cabeçalho).
function UpdatePopupContent({ t, onClose }: { t: T; onClose: () => void }) {
  const info = useUpdateState();
  const primary = usePrimary(t);
  const Icon = primary.icon;
  const title = info.estado === 'pronta' ? t('update_ready_title', { ver: info.versao })
    : info.estado === 'baixando' ? t('update_downloading_title', { ver: info.versao })
    : info.estado === 'erro' ? t('update_error_title')
    : t('update_available_title', { ver: info.versao });
  const text = info.estado === 'pronta' ? t('update_ready_text')
    : info.estado === 'baixando' ? t('update_downloading_text', { pct: info.progresso })
    : info.estado === 'erro' ? t('update_error_text')
    : t(info.manual ? 'update_available_manual' : 'update_available_text');
  return (
    <>
      <h4 className="text-sm font-bold text-[var(--text-main)] px-1 mb-1.5">{title}</h4>
      <p className="text-xs text-[var(--text-muted)] px-1 mb-4">{text}</p>
      {info.estado === 'baixando' && (
        <div className="mx-1 mb-4 h-1.5 rounded-full bg-[var(--text-main)]/10 overflow-hidden">
          <motion.div className="h-full rounded-full bg-winblue" animate={{ width: `${info.progresso}%` }} transition={{ duration: 0.3 }} />
        </div>
      )}
      <div className="flex items-center justify-end gap-2.5 pt-1">
        <motion.button
          data-press="true"
          disabled={primary.disabled}
          onClick={(e) => { e.stopPropagation(); primary.onClick(); }}
          className="h-8 px-4 rounded-full bg-card/75 shadow-md hover:bg-winblue/20 text-winblue transition-all backdrop-blur-3xl font-semibold text-xs flex items-center gap-1.5 disabled:opacity-60 disabled:cursor-default"
        >
          <Icon size={13} className="shrink-0" />
          <span className="tabular-nums whitespace-nowrap">{primary.label}</span>
        </motion.button>
        <motion.button
          data-press="true"
          onClick={(e) => { e.stopPropagation(); onClose(); openUpdateInfo(); }}
          className="h-8 px-4 rounded-full bg-card/75 shadow-sm hover:bg-[var(--hover-fill)] text-[var(--text-main)] transition-all backdrop-blur-3xl font-semibold text-xs flex items-center gap-1.5"
        >
          <Sparkles size={13} className="shrink-0" />
          <span className="whitespace-nowrap">{t('update_see_whats_new')}</span>
        </motion.button>
      </div>
    </>
  );
}

function useHeaderLabel(t: T) {
  const info = useUpdateState();
  if (info.estado === 'pronta') return t('update_restart');
  if (info.estado === 'baixando') return t('update_downloading_short', { pct: info.progresso });
  return t('update_header_new');
}

export const useUpdateAvailable = () => {
  const s = useUpdateState().estado;
  return s === 'disponivel' || s === 'baixando' || s === 'pronta' || s === 'erro';
};

// Entra e sai como o botão de sair do modo de desenvolvedor
const HEADER_BUTTON_MOTION = {
  initial: { opacity: 0, scale: 0.85, x: -10 },
  animate: { opacity: 1, scale: 1, x: 0 },
  exit: { opacity: 0, scale: 0.85, x: -10 },
};

export function UpdateHeaderButton({ t }: { t: T }) {
  const available = useUpdateAvailable();
  return <AnimatePresence>{available && <motion.div key="update-header" {...HEADER_BUTTON_MOTION} className="shrink-0"><UpdateHeaderButtonInner t={t} /></motion.div>}</AnimatePresence>;
}

export function UpdateMobileHeaderButton({ t }: { t: T }) {
  const available = useUpdateAvailable();
  return <AnimatePresence>{available && <motion.div key="update-header-mobile" {...HEADER_BUTTON_MOTION} className="shrink-0 me-2.5"><UpdateMobileHeaderButtonInner t={t} /></motion.div>}</AnimatePresence>;
}

// Brilho leve na cor de destaque (a mesma sombra do interruptor ligado dos Ajustes), pulsando devagar para
// chamar a atenção sem incomodar; parado para quem prefere menos movimento
function UpdateGlow({ hidden }: { hidden?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-full shadow-[0_0_14px_2px_rgba(var(--winblue-rgb),0.55)]"
      animate={hidden ? { opacity: 0 } : reduce ? { opacity: 0.7 } : { opacity: [0.3, 1, 0.3] }}
      transition={hidden || reduce ? { duration: 0.15 } : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}

function UpdateHeaderButtonInner({ t }: { t: T }) {
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const label = useHeaderLabel(t);
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    window.addEventListener('close-all-popups', close);
    return () => window.removeEventListener('close-all-popups', close);
  }, [open]);
  return (
    // Só o ícone, no mesmo botão redondo de Restaurar ajustes (o nome fica na dica e no pop-up)
    <div className={`relative w-9 h-9 shrink-0 ${open ? 'z-50' : 'z-10'}`}>
      <UpdateGlow hidden={open} />
      <motion.button
        ref={btnRef}
        data-press="true"
        animate={morphTriggerAnimate(open)}
        title={label}
        aria-label={label}
        onClick={(e) => { e.stopPropagation(); window.dispatchEvent(new Event('close-all-popups')); setOpen(true); }}
        className="relative w-9 h-9 flex items-center justify-center rounded-full bg-card/75 shadow-xl hover:bg-[var(--hover-fill)] text-winblue transition-all backdrop-blur-3xl"
      >
        <Download size={13} />
      </motion.button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40 cursor-default" {...getBackdropProps(() => setOpen(false))} />
            <MorphPopup originWidth={36} originHeight={36}
              key="popup-update"
              data-popup-content="true"
              style={{ transformOrigin: 'top right' }}
              onClick={(e) => e.stopPropagation()}
              className="absolute top-0 right-0 w-64 sm:w-80 bg-card/95 backdrop-blur-3xl rounded-[28px] shadow-2xl p-4 z-50 flex flex-col text-[var(--text-main)]"
            >
              <UpdatePopupContent t={t} onClose={() => setOpen(false)} />
            </MorphPopup>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function UpdateMobileHeaderButtonInner({ t }: { t: T }) {
  const [open, setOpen] = useState(false);
  const label = useHeaderLabel(t);
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    window.addEventListener('close-all-popups', close);
    return () => window.removeEventListener('close-all-popups', close);
  }, [open]);
  return (
    <div className="relative w-11 h-11 shrink-0">
      <UpdateGlow hidden={open} />
      <motion.button
        data-press="true"
        aria-label={label}
        title={label}
        onClick={(e) => { e.stopPropagation(); window.dispatchEvent(new Event('close-all-popups')); setOpen(true); }}
        // Mesmo botão redondo do cabeçalho do celular (MobileHeaderActions), na cor de destaque
        className="relative w-11 h-11 flex items-center justify-center rounded-full bg-card/75 shadow-xl text-winblue backdrop-blur-3xl transition-all shrink-0"
      >
        <Download size={18} />
      </motion.button>
      <AnimatePresence>
        {open && (
          <MobileConfirmCard key="update-confirm" onClose={() => setOpen(false)}>
            <div className="flex flex-col p-4 text-left rtl:text-right">
              <UpdatePopupContent t={t} onClose={() => setOpen(false)} />
            </div>
          </MobileConfirmCard>
        )}
      </AnimatePresence>
    </div>
  );
}
