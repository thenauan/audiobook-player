// Tela da atualização do app instalado: novidades da versão nova, avisos de segurança e direitos autorais.
// Abre pelo botão "Nova versão" do cabeçalho. Os botões Atualizar agora / Atualizar depois ficam no cabeçalho (App.tsx no computador, HeaderActions no celular).
// Mesmo desenho da tela de informações de um app (AppInfoScreen): título, grupos com linhas de ícone + texto
// e o botão largo no fim.
import { motion } from 'motion/react';
import { SCREEN_GROUP_CLASS } from '../../components/library/LibraryCards';
import { ExternalLink, ShieldCheck, FileCheck, Lock, TriangleAlert, RotateCw, Copyright, Scale, BookOpen, Sparkles } from 'lucide-react';
import { transicaoConteudo } from '../../App';
import { useScreenScope } from '../../app/AppScope';
import { APP_VERSION } from '../../version';
import { useUpdateState, parseReleaseNotes, formatBytes, openReleasePage } from '../../lib/appUpdates';

export function UpdateInfoScreen() {
  const { t, resolvedLanguage } = useScreenScope();
  const info = useUpdateState();
  // Um título do Release igual ao da seção ("Novidades", "What's new") não se repete
  const sectionTitle = t('update_screen_whats_new').toLowerCase();
  // O texto do Release pode ter uma seção por idioma ("## Novidades", "## What's new"...): mostra a do idioma
  // do app (ou a em inglês); sem seções, mostra tudo
  const allNotes = parseReleaseNotes(info.notas);
  const sectionOf = (title: string) => {
    const i = allNotes.findIndex((n) => n.kind === 'heading' && n.text.toLowerCase() === title);
    if (i < 0) return null;
    const end = allNotes.findIndex((n, j) => j > i && n.kind === 'heading');
    return allNotes.slice(i + 1, end < 0 ? undefined : end);
  };
  const notes = sectionOf(sectionTitle) || sectionOf("what's new") || allNotes;
  const isMac = typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform || navigator.userAgent || '');
  const date = info.data ? new Date(info.data) : null;
  const subtitle = [
    t('update_screen_current', { ver: APP_VERSION }),
    date && !isNaN(date.getTime()) ? t('update_screen_published', { date: date.toLocaleDateString(resolvedLanguage, { day: 'numeric', month: 'long', year: 'numeric' }) }) : '',
    info.tamanho ? t('update_screen_size', { size: formatBytes(info.tamanho, resolvedLanguage) }) : '',
  ].filter(Boolean).join(' · ');

  const row = (r: { icon: React.ReactNode; label: string; value: string }) => (
    <div key={r.label} className="flex items-start gap-3.5 px-3 py-3">
      <span className="w-10 h-10 rounded-full bg-winblue/10 text-winblue flex items-center justify-center shrink-0">{r.icon}</span>
      <span className="flex-1 min-w-0 flex flex-col">
        <span className="text-[15px] font-semibold text-[var(--text-main)]">{r.label}</span>
        <span className="text-sm text-[var(--text-muted)] leading-relaxed mt-1">{r.value}</span>
      </span>
    </div>
  );

  // Títulos dos grupos: os mesmos de "Mais opções" nos Ajustes
  const heading = (text: string) => (
    <h2 className="text-xl font-bold text-[var(--text-main)] mb-2 tracking-tight">{text}</h2>
  );

  return (
    <motion.div key="update-info" variants={transicaoConteudo} initial="escondido" animate="visivel" exit="saindo" className="w-full flex flex-col">
      <h1 className="text-4xl md:text-5xl font-semibold text-[var(--text-main)] tracking-tight">
        {info.versao ? t('update_screen_title', { ver: info.versao }) : t('settings_updates')}
      </h1>
      <p className="text-sm leading-relaxed text-[var(--text-muted)] md:mt-2 mb-8">{subtitle}</p>

      {/* Andamento do download */}
      {(info.estado === 'baixando' || info.estado === 'pronta') && (
        <div className={`${SCREEN_GROUP_CLASS} mb-6`}>
          <div className="flex items-start gap-3.5 px-3 py-3">
            <span className="w-10 h-10 rounded-full bg-winblue/10 text-winblue flex items-center justify-center shrink-0">
              <RotateCw size={17} />
            </span>
            <span className="flex-1 min-w-0 flex flex-col">
              <span className="text-[15px] font-semibold text-[var(--text-main)]">
                {info.estado === 'pronta' ? t('update_ready_title', { ver: info.versao }) : t('update_downloading_title', { ver: info.versao })}
              </span>
              <span className="text-sm text-[var(--text-muted)] leading-relaxed mt-1">
                {info.estado === 'pronta' ? t('update_ready_text') : t('update_downloading_text', { pct: info.progresso })}
              </span>
              <span className="mt-3 h-1.5 rounded-full bg-[var(--text-main)]/10 overflow-hidden">
                <motion.span className="block h-full rounded-full bg-winblue" animate={{ width: `${info.progresso}%` }} transition={{ duration: 0.3 }} />
              </span>
            </span>
          </div>
        </div>
      )}

      {/* Novidades (texto do Release no GitHub) */}
      <div className="space-y-1">
        {heading(t('update_screen_whats_new'))}
        <div className={SCREEN_GROUP_CLASS}>
          {notes.length > 0 ? (
            <ul className="px-1 py-1">
              {notes.map((n, i) => n.kind === 'heading' ? (
                <li key={i} className="px-3 pt-3 pb-1 text-[15px] font-semibold text-[var(--text-main)]">{n.text}</li>
              ) : (
                // Mesmos itens da tela de novidades (WhatsNewScreen)
                <li key={i} className="flex items-start gap-3 px-3 py-2.5 text-sm sm:text-[15px] leading-snug text-[var(--text-main)]">
                  {n.kind === 'item'
                    ? <span aria-hidden="true" className="mt-[0.45em] w-1.5 h-1.5 rounded-full bg-current opacity-70 shrink-0" />
                    : null}
                  <span className={n.kind === 'text' ? 'text-[var(--text-muted)]' : ''}>{n.text}</span>
                </li>
              ))}
            </ul>
          ) : (
            row({ icon: <Sparkles size={17} />, label: t('update_screen_no_notes'), value: t('update_screen_no_notes_sub') })
          )}
        </div>
      </div>

      {/* Segurança */}
      <div className="pt-6 space-y-1">
        {heading(t('update_screen_security'))}
        <div className={SCREEN_GROUP_CLASS}>
          {[
            { icon: <ShieldCheck size={17} />, label: t('update_sec_official'), value: t('update_sec_official_sub') },
            ...(!isMac ? [{ icon: <FileCheck size={17} />, label: t('update_sec_verified'), value: t('update_sec_verified_sub') }] : []),
            { icon: <TriangleAlert size={17} />, label: t('update_sec_unsigned'), value: t(isMac ? 'update_sec_unsigned_mac' : 'update_sec_unsigned_sub') },
            { icon: <Lock size={17} />, label: t('update_sec_data'), value: t('update_sec_data_sub') },
            ...(!isMac ? [{ icon: <RotateCw size={17} />, label: t('update_sec_restart'), value: t('update_sec_restart_sub') }] : []),
          ].map(row)}
        </div>
      </div>

      {/* Direitos autorais e licença */}
      <div className="pt-6 space-y-1">
        {heading(t('update_screen_legal'))}
        <div className={SCREEN_GROUP_CLASS}>
          {[
            { icon: <Copyright size={17} />, label: t('update_legal_copyright'), value: t('update_legal_copyright_sub') },
            { icon: <Scale size={17} />, label: t('update_legal_license'), value: t('update_legal_license_sub') },
            { icon: <BookOpen size={17} />, label: t('update_legal_content'), value: t('update_legal_content_sub') },
          ].map(row)}
        </div>
      </div>

      <motion.button
        onClick={() => openReleasePage()}
        className="mt-8 h-12 w-full rounded-full bg-winblue/20 text-winblue text-sm font-bold flex items-center justify-center gap-2 shadow-sm"
      >
        <ExternalLink size={16} className="shrink-0" />
        <span>{t('update_open_release')}</span>
      </motion.button>
    </motion.div>
  );
}

export default UpdateInfoScreen;
