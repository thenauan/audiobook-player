// ===== Tela: explore (Explorar) =====
// Como o Explorar do BookStudio: audiobooks e e-books gratuitos (LibriVox e Project Gutenberg) e à venda (Apple Books),
// escolhidos pelos idiomas, gêneros, autores e favoritos da biblioteca. Cada seção mostra uma linha; "Ver todos" abre a
// lista inteira. Só existe com internet e com os dados da internet ligados (Ajustes → Biblioteca): offline, o item
// some do menu
import { motion } from 'motion/react';
import { ChevronRight, Loader2 } from 'lucide-react';
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { OnlineFilterButton, applyOnlineFilters, filtersActive, onlineFilters, useOnlineFilters } from '../../components/OnlineFilters';
import { FADE_IN } from '../../lib/motion';
import { OnlineSuggestionCard } from '../../components/library/LibraryCards';
import { getSuggestions, useOnlineAvailable, type OnlineItem, type OnlineSection } from '../../lib/onlineCatalog';
import { getGenreName } from '../../i18n/genreTranslations';
import { getLanguageCardName, normalizeAudiobookLanguage } from '../../i18n/translations';
import { splitGenreValues } from '../../data/genreData';
import { transicaoConteudo } from '../../App';
import { useScreenScope } from '../../app/AppScope';

// Guardadas entre visitas: voltar ao Explorar mostra as seções na hora (a busca nova só troca se mudar algo).
// O botão de filtros do cabeçalho lê daqui todos os itens das seções, sem repetir
let lastSections: OnlineSection[] | null = null;
let lastItems: OnlineItem[] = [];
const exploreListeners = new Set<() => void>();
const setLastSections = (secs: OnlineSection[]) => {
  lastSections = secs;
  lastItems = secs.flatMap(s => s.items).filter((it, i, a) => a.findIndex(x => x.id === it.id) === i);
  exploreListeners.forEach(l => l());
};
const subscribeExplore = (l: () => void) => { exploreListeners.add(l); return () => { exploreListeners.delete(l); }; };
const useExploreItems = () => useSyncExternalStore(subscribeExplore, () => lastItems, () => lastItems);
/** Botão de filtros do cabeçalho do Explorar (como o do BookStudio): filtra todos os itens das seções */
export function ExploreFilterButton({ mobile }: { mobile?: boolean }) {
  const items = useExploreItems();
  return <OnlineFilterButton items={items} mobile={mobile} />;
}

/** Seções do Explorar (sugestões da internet a partir da biblioteca; com ela vazia, pelo idioma do app).
 *  null = carregando. Usado no Explorar e no Início com a biblioteca vazia */
export function useExploreSections(enabled = true): OnlineSection[] | null {
  const { authors, books, resolvedLanguage, favoriteAuthorIds, favoriteBookIds } = useScreenScope();
  const onlineOn = useOnlineAvailable();
  const profile = useMemo(() => {
    const rank = (values: string[]) => {
      const n = new Map<string, number>();
      values.filter(Boolean).forEach(v => n.set(v, (n.get(v) || 0) + 1));
      return [...n.entries()].sort((a, b) => b[1] - a[1]).map(([v]) => v);
    };
    const favBooks = books.filter(b => favoriteBookIds.includes(b.id));
    const weighted = [...books, ...favBooks, ...favBooks];
    const favAuthorNames = authors.filter(a => favoriteAuthorIds.includes(a.id)).map(a => a.name);
    return {
      languages: (() => {
        const ranked = rank(weighted.map(b => normalizeAudiobookLanguage(b.language) || '').filter(l => l && l !== 'Outro'));
        const ui = ({ pt: 'Português', en: 'Inglês', es: 'Espanhol', ru: 'Russo', ar: 'Árabe' } as Record<string, string>)[resolvedLanguage];
        return ranked.length ? ranked : ui ? [ui] : [];
      })(),
      genres: rank(weighted.flatMap(b => splitGenreValues(b.category)).filter(g => g && !/desconhecid/i.test(g))),
      subgenres: rank(weighted.flatMap(b => splitGenreValues(b.subgenre)).filter(g => g && !/desconhecid/i.test(g))),
      authors: rank(weighted.map(b => b.author || '')).filter(Boolean),
      favoriteAuthors: [...favAuthorNames, ...favBooks.map(b => b.author)].filter((a, i, arr) => a && arr.indexOf(a) === i),
      favoriteTitles: favBooks.map(b => b.title),
      owned: books.map(b => ({ title: b.title, author: b.author })),
    };
  }, [books, authors, favoriteBookIds, favoriteAuthorIds, resolvedLanguage]);
  const profileKey = JSON.stringify([profile.languages.slice(0, 2), profile.genres.slice(0, 3), profile.authors.slice(0, 6), profile.owned.length]);
  const [sections, setSections] = useState<OnlineSection[] | null>(lastSections);
  useEffect(() => {
    if (!onlineOn || !enabled) return;
    let alive = true;
    getSuggestions(profile)
      .then(secs => { if (alive) { setLastSections(secs); setSections(secs); } })
      .catch(() => { if (alive) setSections(s => s || []); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onlineOn, enabled, profileKey]);
  return sections;
}

/** Linhas do Explorar: título, "Ver todos" e até 6 itens por seção */
export function ExploreSectionRows({ sections }: { sections: OnlineSection[] }) {
  const { resolvedLanguage, isMobile, t } = useScreenScope();
  return (
    <div className="space-y-12">
      {sections.map(sec => {
        const vars: Record<string, string> = {};
        if (sec.titleVars?.lang) vars.lang = getLanguageCardName(sec.titleVars.lang, resolvedLanguage);
        if (sec.titleVars?.genre) vars.genre = getGenreName(sec.titleVars.genre, resolvedLanguage);
        const title = t(sec.titleKey, vars);
        return (
          <motion.section key={`online-${sec.id}`} layout={isMobile ? false : "position"} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={FADE_IN}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-[var(--text-main)]">{title}</h2>
              {sec.items.length > 6 && (
                <motion.button
                  data-press="true"
                  onClick={() => window.dispatchEvent(new CustomEvent('open-online-list', { detail: { title, items: sec.items } }))}
                  className="h-8 pl-3.5 pr-2.5 rounded-full bg-card/75 backdrop-blur-3xl shadow-sm text-[var(--text-main)] hover:bg-[var(--hover-fill)] flex items-center gap-1 text-xs font-semibold transition-all shrink-0 ml-3"
                >
                  <span>{t('see_all')}</span>
                  <ChevronRight size={15} className="-mr-0.5" />
                </motion.button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-6 gap-4 mobile-row">
              {sec.items.slice(0, 6).map(item => <OnlineSuggestionCard key={`online-${sec.id}-${item.id}`} item={item} />)}
            </div>
          </motion.section>
        );
      })}
    </div>
  );
}

export function ExploreScreen() {
  const { t } = useScreenScope();
  const sections = useExploreSections();
  // Como no BookStudio: com filtros, uma lista só com tudo o que passa por eles. Abrir o Explorar começa sem filtros
  const filters = useOnlineFilters();
  useEffect(() => { onlineFilters.reset(); }, []);
  const filtered = useMemo(() => filtersActive(filters) && sections ? applyOnlineFilters(lastItems, filters) : null, [filters, sections]);

  return (
    <motion.div key="screen-explore" variants={transicaoConteudo} initial="escondido" animate="visivel" exit="saindo">
      <h1 className="text-4xl md:text-5xl font-semibold text-[var(--text-main)] capitalize mb-12 tracking-tight">
        {t('nav_explore')}
      </h1>
      {!sections ? (
        <div className="flex items-center gap-2.5 text-sm text-[var(--text-muted)] min-h-[30vh] justify-center">
          <Loader2 size={16} className="animate-spin" />
          <span>{t('explore_loading')}</span>
        </div>
      ) : sections.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">{t('explore_empty')}</p>
      ) : filtered ? (
        filtered.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)] py-12 text-center">{t('filter_none')}</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 gap-y-6">
            {filtered.map(item => <OnlineSuggestionCard key={`explore-filter-${item.id}`} item={item} />)}
          </div>
        )
      ) : (
        <ExploreSectionRows sections={sections} />
      )}
    </motion.div>
  );
}

export default ExploreScreen;
