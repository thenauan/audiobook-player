import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Download, RotateCw, X, Clock, ExternalLink } from 'lucide-react';
import { desktop, type AtualizacaoSituacao } from '../lib/desktopBridge';
import { SPRING } from '../lib/motion';

// ===== Atualização do app instalado =====
// Cartão flutuante no canto da janela (electron/atualizacao.cjs avisa quando há versão nova):
// "Atualizar" baixa (com o andamento), e "Reiniciar agora" instala. "Depois" esconde o cartão;
// a versão baixada é instalada quando o app for fechado.
type T = (key: string, vars?: Record<string, any>) => string;

// Botões iguais aos das confirmações: ícone + texto, sem borda, fundo translúcido
const BTN = 'h-8 px-4 rounded-full bg-card/75 font-semibold text-xs flex items-center gap-1.5';

export function UpdatePrompt({ t }: { t: T }) {
  const [info, setInfo] = useState<AtualizacaoSituacao | null>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!desktop?.onAtualizacao) return;
    desktop.atualizacaoSituacao?.().then(setInfo).catch(() => {});
    return desktop.onAtualizacao((dados) => {
      setInfo((prev) => {
        // Download terminado ou com erro reabre o cartão escondido
        if (prev?.estado !== dados.estado && (dados.estado === 'pronta' || dados.estado === 'erro')) setHidden(false);
        return dados;
      });
    });
  }, []);

  const visible = !!info && !hidden && info.estado !== 'nenhuma';
  if (typeof document === 'undefined') return null;

  let title = '';
  let text = '';
  if (info?.estado === 'disponivel') {
    title = t('update_available_title', { ver: info.versao });
    text = t(info.manual ? 'update_available_manual' : 'update_available_text');
  } else if (info?.estado === 'baixando') {
    title = t('update_downloading_title', { ver: info.versao });
    text = t('update_downloading_text', { pct: info.progresso });
  } else if (info?.estado === 'pronta') {
    title = t('update_ready_title', { ver: info.versao });
    text = t('update_ready_text');
  } else if (info?.estado === 'erro') {
    title = t('update_error_title');
    text = t('update_error_text');
  }

  return createPortal(
    <AnimatePresence>
      {visible && info && (
        <motion.div
          key="update-prompt"
          role="alertdialog"
          aria-live="polite"
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.96 }}
          transition={SPRING.snappy}
          data-popup-content="true"
          // Mesmo cartão das confirmações do app (MobileConfirmCard no computador): fundo do cartão translúcido,
          // desfoque, cantos de 28px, título, texto e botões alinhados à direita
          className="fixed z-[10040] bottom-5 end-5 w-[360px] max-w-[calc(100vw-40px)] bg-card/95 backdrop-blur-3xl shadow-2xl text-[var(--text-main)] overflow-hidden"
          style={{ borderRadius: 28 }}
        >
          <div className="flex flex-col p-4 text-left rtl:text-right">
          <h4 className="text-sm font-bold text-[var(--text-main)] px-1 mb-1.5">{title}</h4>
          <p className="text-xs text-[var(--text-muted)] px-1 mb-4">{text}</p>
          {info.estado === 'baixando' && (
            <div className="mx-1 mb-3 h-1.5 rounded-full bg-[var(--text-main)]/10 overflow-hidden">
              <motion.div className="h-full rounded-full bg-winblue" animate={{ width: `${info.progresso}%` }} transition={{ duration: 0.3 }} />
            </div>
          )}
          <div className="flex items-center justify-end gap-2.5 pt-1">
            {info.estado === 'disponivel' && (
              <motion.button data-press="true" onClick={() => desktop?.atualizacaoBaixar?.()} className={`${BTN} shadow-md text-winblue`}>
                {info.manual ? <ExternalLink size={13} /> : <Download size={13} />}
                <span>{t(info.manual ? 'update_open_page' : 'update_download')}</span>
              </motion.button>
            )}
            {info.estado === 'pronta' && (
              <motion.button data-press="true" onClick={() => desktop?.atualizacaoReiniciar?.()} className={`${BTN} shadow-md text-winblue`}>
                <RotateCw size={13} />
                <span>{t('update_restart')}</span>
              </motion.button>
            )}
            {info.estado === 'erro' && (
              <motion.button data-press="true" onClick={() => desktop?.atualizacaoPagina?.()} className={`${BTN} shadow-md text-winblue`}>
                <ExternalLink size={13} />
                <span>{t('update_open_page')}</span>
              </motion.button>
            )}
            <motion.button data-press="true" onClick={() => setHidden(true)} className={`${BTN} shadow-sm text-[var(--text-main)]`}>
              {info.estado === 'erro' ? <X size={13} /> : <Clock size={13} />}
              <span>{t(info.estado === 'erro' ? 'close' : 'update_later')}</span>
            </motion.button>
          </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export default UpdatePrompt;
