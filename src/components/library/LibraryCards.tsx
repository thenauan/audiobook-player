// Extraído do App.tsx (conteúdo sem alterações)
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Search, ChevronLeft, Trash2, CheckCircle2, Download, Globe, Languages, Calendar, ShoppingBag } from 'lucide-react';
import { storeLinks, type OnlineItem } from '../../lib/onlineCatalog';
import { getLanguageDisplayName } from '../../i18n/translations';
import { 
  BsPlayFill, BsPauseFill, BsCheck2
} from 'react-icons/bs';
import { FaGithub, FaApple, FaAmazon, FaGooglePlay } from 'react-icons/fa';
import { SiAudible } from 'react-icons/si';
import { Audiobook, Author, Chapter, Collection } from '../../data/catalog';
import { getGenericBookCover, getAuthorAvatar, getEffectiveAuthorAvatar } from '../../lib/coverArt';
import { MenuOptionItem, PagedMenu, useCompactPopups, PopupMorphContainer, checkChapterMenuShouldOpenUp, checkIsLeftEdgeCard, MorphPopup, morphTriggerAnimate, emitZoomOrigin } from '../popups/Popovers';
import { getNationalityDisplayName } from '../../i18n/nationalityTranslations';
import { useI18n } from '../../i18n/translations';
import { ExplicitBadge } from '../ExplicitBadge';
import { useExplicitBlocked } from '../../lib/explicitContent';
import { Play, Pause, ListPlus, Info, MoreHorizontal, BookOpen, User, Headphones, Star, StarOff, FolderPlus, FolderMinus, Plus, Bookmark, Share, Quote } from 'lucide-react';
import { getBackdropProps, useCloseOnOutsideScrollOrDrag } from '../popups/popupUtils';
import { MobileConfirmCard } from '../popups/MobileConfirm';
import { MobileContextMenu, useLongPress, isMobileViewport, useIsMobile } from '../popups/MobileContextMenu';
import { SPRING, FADE_IN, FADE_OUT } from '../../lib/motion';
import { EmojiIcon } from '../EmojiIcon';

export function _FavoriteChapterCard({
  item,
  onPlay,
  onToggleFavorite,
  onSelectBook,
  onAddToQueue,
}: {
  item: { book: Audiobook; chapter: Chapter; chapterIndex: number };
  onPlay: () => void;
  onToggleFavorite: () => void;
  onSelectBook: () => void;
  onAddToQueue?: (pos: 'next' | 'last') => void;
}) {
  const { t } = useI18n();
  const [showOptions, setShowOptions] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const [alignLeft, setAlignLeft] = useState(false);

  const handleClose = () => {
    setShowOptions(false);
  };

  useEffect(() => {
    if (!showOptions) return;
    const onCloseAll = () => setShowOptions(false);
    window.addEventListener('close-all-popups', onCloseAll);
    return () => window.removeEventListener('close-all-popups', onCloseAll);
  }, [showOptions]);

  useCloseOnOutsideScrollOrDrag(showOptions, handleClose);

  return (
    <div 
      className={`group/favchap relative flex flex-col transition-all ${showOptions ? 'z-50' : ''}`}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        window.dispatchEvent(new Event('close-all-popups'));
        setOpenUp(checkChapterMenuShouldOpenUp(e.clientY, 220));
        setAlignLeft(checkIsLeftEdgeCard(e.currentTarget));
        setShowOptions(true);
      }}
    >
      <div 
        className="relative aspect-[1/1.6] w-full rounded-3xl overflow-hidden mb-2 cursor-pointer shadow-md group-hover/favchap:shadow-xl transition-shadow"
        onClick={onPlay}
      >
        <img 
          src={item.book.cover || getGenericBookCover(item.book.title, item.book.author)} 
          onError={(e) => {
            const fallback = getGenericBookCover(item.book.title, item.book.author);
            if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
          }}
          alt={item.chapter.title} 
          className="w-full h-full aspect-[1/1.6] object-cover transition-transform duration-500 group-hover/favchap:scale-105" 
        />

        {/* Estrela de favorito */}
        <div 
          className="absolute top-2.5 right-2.5 z-10 w-7 h-7 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center text-yellow-400 cursor-pointer hover:scale-[1.05] transition-transform"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          title={t('remove_from_favorites')}
        >
          <Star size={13} className="fill-yellow-400 text-yellow-400" />
        </div>

        {/* Botão Reproduzir sobre o capítulo */}
        <div className="max-md:hidden absolute inset-0 bg-black/30 opacity-0 group-hover/favchap:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
          <motion.button 
            whileHover={{ scale: 1.05 }}
            data-press="true"
            onClick={(e) => { e.stopPropagation(); onPlay(); }} 
            className="w-13 h-13 rounded-full bg-white/20 hover:bg-[var(--hover-fill)] backdrop-blur-2xl shadow-2xl flex items-center justify-center text-white hover:text-white transition-all pointer-events-auto "
            title={t('listen_chapter')}
          >
            <BsPlayFill size={28} className="translate-x-[2px] transition-colors" />
          </motion.button>
        </div>
      </div>

      <div className="flex items-start justify-between gap-1.5 mt-2 relative">
        <div className="flex-1 min-w-0 pr-1">
          <h4 
            className="text-sm font-bold text-[var(--text-main)] truncate cursor-pointer hover:text-winblue transition-colors"
            title={item.chapter.title}
            onClick={onPlay}
          >
            {item.chapter.title}
          </h4>
          <p 
            className="text-xs text-[var(--text-muted)] truncate cursor-pointer hover:text-winblue transition-colors mt-0.5"
            title={`${item.book.title} • ${item.book.author}`}
            onClick={onSelectBook}
          >
            {item.book.title} • {item.book.author}
          </p>
          <p className="text-xs text-[var(--text-muted)] font-medium mt-0.5">
            {t('book_chapter')}
          </p>
        </div>

        {/* Três Pontinhos */}
        <div className={`relative w-8 h-8 shrink-0 transition-opacity duration-200 ${
          showOptions ? 'opacity-100 z-50' : 'opacity-0 group-hover/favchap:opacity-100'
        }`}>
          {showOptions && (
            <div 
              className="fixed inset-0 z-40 cursor-default" 
              {...getBackdropProps(handleClose)}
            />
          )}

          <motion.button 
            key="btn"
            whileHover={{ scale: 1.05 }}
            data-press="true"
            animate={morphTriggerAnimate(showOptions)}
            onClick={(e) => { 
              e.stopPropagation(); 
              const next = !showOptions;
              window.dispatchEvent(new Event('close-all-popups'));
              if (next) {
                const rect = e.currentTarget.getBoundingClientRect();
                setOpenUp(checkChapterMenuShouldOpenUp(rect.bottom, 220));
                setAlignLeft(checkIsLeftEdgeCard(e.currentTarget));
                setShowOptions(true);
              } else {
                setShowOptions(false);
              }
            }}
            className="w-8 h-8 flex items-center justify-center rounded-full backdrop-blur-3xl text-[var(--text-main)] bg-card/75 hover:bg-[var(--hover-fill)] transition-all cursor-pointer"
            title={t('more_options_chapter')}
          >
            <MoreHorizontal size={16} />
          </motion.button>

          <AnimatePresence>
            {showOptions && (
              <MorphPopup originWidth={32} originHeight={32} 
                key="menu"
                data-popup-content="true"
                style={{
                  transformOrigin: `${openUp ? 'bottom' : 'top'} ${alignLeft ? 'left' : 'right'}`
                }}
                onClick={(e) => e.stopPropagation()}
                className={`absolute ${openUp ? 'bottom-0' : 'top-0'} ${alignLeft ? 'left-0' : 'right-0'} bg-card/95 backdrop-blur-3xl rounded-[24px] shadow-2xl z-50 p-2 flex flex-col text-left overflow-hidden w-56`}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, filter: "blur(3px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, scale: 0.94, filter: "blur(3px)", transition: FADE_OUT }}
                  transition={FADE_IN}
                  className="relative z-10 flex flex-col"
                >
                  <MenuOptionItem 
                    variant="play"
                    icon={<Play size={14} />} 
                    onClick={() => { 
                      onPlay(); 
                      handleClose(); 
                    }} 
                  >
                    <span>{t('listen_chapter')}</span>
                  </MenuOptionItem>
                  {onAddToQueue && (
                    <>
                      <MenuOptionItem 
                        icon={<ListPlus size={14} />} 
                        onClick={() => { 
                          onAddToQueue('next'); 
                          handleClose(); 
                        }} 
                      >
                        <span>{t('play_next')}</span>
                      </MenuOptionItem>
                      <MenuOptionItem 
                        icon={<ListPlus size={14} />} 
                        onClick={() => { 
                          onAddToQueue('last'); 
                          handleClose(); 
                        }} 
                      >
                        <span>{t('add_to_queue_end')}</span>
                      </MenuOptionItem>
                    </>
                  )}
                  <MenuOptionItem 
                    icon={<StarOff size={14} />} 
                    onClick={() => { 
                      onToggleFavorite(); 
                      handleClose(); 
                    }} 
                  >
                    <span>{t('remove_from_favorites')}</span>
                  </MenuOptionItem>
                  <MenuOptionItem 
                    icon={<BookOpen size={14} />} 
                    onClick={() => { 
                      onSelectBook(); 
                      handleClose(); 
                    }} 
                  >
                    <span>{t('view_audiobook')}</span>
                  </MenuOptionItem>
                </motion.div>
              </MorphPopup>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export interface CollectionsContextType {
  collections: Collection[];
  onToggleItemInCollection: (collectionId: string, itemType: 'book' | 'author', itemId: string) => void;
  // Abre a criação de uma coleção nova já com o item escolhido
  onCreateCollection?: (initialItem: { type: 'book' | 'author'; id: string }) => void;
}

export const CollectionsContext = React.createContext<CollectionsContextType>({
  collections: [],
  onToggleItemInCollection: () => {},
});

export const useCollections = () => React.useContext(CollectionsContext);

// Linha de opção selecionável no padrão dos pop-ups (igual ao menu de ordenar):
// destaque branco/cinza com brilho no hover e cor de destaque com check quando selecionada
export function PopupSelectableRow({
  selected,
  onClick,
  leading,
  title,
  subtitle,
  unselectedTrailing,
  rowTitle,
}: {
  selected: boolean;
  onClick: () => void;
  leading?: React.ReactNode;
  title: string;
  subtitle?: string;
  unselectedTrailing?: React.ReactNode;
  rowTitle?: string;
}) {
  return (
    <button
      type="button"
      title={rowTitle}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`relative w-full flex items-center justify-between gap-2.5 px-2.5 py-1.5 text-xs font-semibold rounded-2xl select-none transition-all duration-150 text-left rtl:text-right group ${
        selected
          ? 'bg-winblue/15 hover:bg-winblue/25 '
          : ' hover:bg-[var(--hover-fill)] '
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        {leading}
        <div className="min-w-0 flex-1">
          <p className={`truncate transition-colors ${selected ? 'text-winblue font-bold' : 'text-[var(--text-main)] group-hover:text-white'}`}>
            {title}
          </p>
          {subtitle && (
            <p className="text-[10px] font-medium text-[var(--text-muted)] truncate mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      <span className={`shrink-0 flex items-center justify-center w-5 ${selected ? 'text-winblue' : 'text-[var(--text-muted)] group-hover:text-white transition-colors'}`}>
        {selected ? <BsCheck2 size={16} /> : unselectedTrailing}
      </span>
    </button>
  );
}

// Telas cheias do celular (submenus): opções num único destaque, como nas opções dos ajustes
export const SCREEN_GROUP_CLASS = "settings-option-list p-1.5 rounded-[32px] bg-card/60 backdrop-blur-xl space-y-0.5";

export function ScreenSelectableRow({
  selected,
  onClick,
  leading,
  title,
  subtitle,
  unselectedTrailing,
}: {
  selected: boolean;
  onClick: () => void;
  leading?: React.ReactNode;
  title: string;
  subtitle?: string;
  unselectedTrailing?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      className={`w-full min-h-[52px] flex items-center gap-3.5 px-3 py-2 text-left rtl:text-right rounded-[26px] transition-colors select-none ${
        selected ? 'bg-winblue/15 ' : ''
      }`}
    >
      {leading}
      <span className="flex-1 min-w-0 flex flex-col">
        <span className={`text-[15px] font-semibold truncate ${selected ? 'text-winblue' : 'text-[var(--text-main)]'}`}>{title}</span>
        {subtitle && <span className="text-xs text-[var(--text-muted)] truncate mt-0.5">{subtitle}</span>}
      </span>
      <span className={`shrink-0 w-6 flex items-center justify-center ${selected ? 'text-winblue' : 'text-[var(--text-muted)]'}`}>
        {selected ? <BsCheck2 size={18} /> : unselectedTrailing}
      </span>
    </button>
  );
}

// Barra de pesquisa dos pop-ups com o botão de X ao lado (mesmo comportamento da pesquisa do app)
export function PopupSearchField({
  value,
  onChange,
  placeholder,
  autoFocus = true,
  icon: Icon = Search,
}: {
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoFocus?: boolean;
}) {
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  // O X tem a mesma altura da caixa (e é redondo)
  const isMobileField = useIsMobile();
  return (
    <div className="flex items-center gap-2 px-1 pb-1">
      <div data-popup-search="true" className="relative group/popsearch flex-1 min-w-0 h-9 max-md:h-11 flex items-center gap-2 px-3.5 rounded-full bg-card/75 shadow-xl hover:bg-[var(--hover-fill)] focus-within:bg-winblue/15 text-[var(--text-main)] transition-all backdrop-blur-3xl">
        <Icon size={13} className="text-[var(--text-muted)] group-focus-within/popsearch:text-winblue transition-colors shrink-0" />
        <input
          ref={inputRef}
          autoFocus={autoFocus}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && value) {
              e.preventDefault();
              e.stopPropagation();
              onChange('');
            }
          }}
          placeholder={placeholder}
          className="bg-transparent border-none outline-none text-xs text-[var(--text-main)] placeholder-[var(--text-muted)] w-full font-medium"
        />
      </div>
      <AnimatePresence initial={false}>
        {value.length > 0 && (
          <motion.button
            key="popup-search-clear"
            type="button"
            initial={{ opacity: 0, scale: 0.55, width: 0, marginLeft: -8 }}
            animate={{ opacity: 1, scale: 1, width: isMobileField ? 44 : 36, marginLeft: 0 }}
            exit={{ opacity: 0, scale: 0.55, width: 0, marginLeft: -8 }}
            transition={SPRING.snappy}
            whileHover={{ scale: 1.05 }}
            data-press="true"
            data-popup-search-clear="true"
            onClick={(e) => {
              e.stopPropagation();
              onChange('');
              inputRef.current?.focus();
            }}
            className="h-9 max-md:h-11 shrink-0 flex items-center justify-center rounded-full bg-card/75 shadow-sm hover:bg-[var(--hover-fill)] text-[var(--text-main)] transition-colors cursor-pointer overflow-hidden"
            title={t('clear_search')}
          >
            <X size={13} className="shrink-0" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

// Conteúdo do pop-up de adicionar autores/audiobooks a uma coleção
export function CollectionItemsPickerContent({
  mode,
  authors,
  books,
  selectedAuthorIds,
  selectedBookIds,
  onToggleAuthor,
  onToggleBook,
  asScreen = false,
  orderBooks,
}: {
  asScreen?: boolean;
  // Ordem dos audiobooks escolhida em "Ordenar por"
  orderBooks?: (list: Audiobook[]) => Audiobook[];
  mode: 'authors' | 'books' | 'all';
  authors: Author[];
  books: Audiobook[];
  selectedAuthorIds: string[];
  selectedBookIds: string[];
  onToggleAuthor: (authorId: string) => void;
  onToggleBook: (bookId: string) => void;
}) {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const showAuthors = mode === 'authors' || mode === 'all';
  const showBooks = mode === 'books' || mode === 'all';
  const filteredAuthors = showAuthors
    ? authors.filter(a => !q || a.name.toLowerCase().includes(q))
    : [];
  const filteredBooks = showBooks
    ? (orderBooks ? orderBooks(books) : books).filter(b => !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
    : [];
  const placeholder = mode === 'authors'
    ? t('search_authors_placeholder')
    : mode === 'books'
      ? t('search_books_placeholder')
      : t('search_placeholder');

  // Lista única. Com a ordem de "Ordenar por": autores (por nome) e depois os audiobooks nessa ordem; sem ela,
  // tudo em ordem alfabética
  const authorItems = filteredAuthors.map(author => ({ kind: 'author' as const, id: author.id, name: author.name, author }));
  const bookItems = filteredBooks.map(book => ({ kind: 'book' as const, id: book.id, name: book.title, book }));
  const byName = (x: { name: string }, y: { name: string }) => x.name.localeCompare(y.name, undefined, { sensitivity: 'base' });
  const allItems = orderBooks
    ? [...authorItems.sort(byName), ...bookItems]
    : [...authorItems, ...bookItems].sort(byName);
  // Selecionados primeiro e depois os demais, numa lista só (cada parte na mesma ordem): ao marcar, o item sobe para
  // junto dos selecionados; ao desmarcar, volta para baixo deles
  const isItemSelected = (item: { kind: 'author' | 'book'; id: string }) =>
    item.kind === 'author' ? selectedAuthorIds.includes(item.id) : selectedBookIds.includes(item.id);
  const mixedItems = [...allItems.filter(isItemSelected), ...allItems.filter(item => !isItemSelected(item))];

  // Celular (folha): pesquisa no topo; sem pesquisa, os itens já adicionados primeiro e, abaixo, o restante;
  // com pesquisa, os resultados
  if (asScreen) {
    const renderRow = (item: typeof mixedItems[number]) => {
      if (item.kind === 'author') {
        const isAdded = selectedAuthorIds.includes(item.id);
        return (
          <ScreenSelectableRow
            key={`author-${item.id}`}
            selected={isAdded}
            onClick={() => onToggleAuthor(item.id)}
            leading={<img src={getEffectiveAuthorAvatar(item.author.name, item.author.picture)} alt="" className="w-10 h-10 rounded-full object-cover shrink-0" />}
            title={item.author.name}
            subtitle={t('author_label')}
          />
        );
      }
      const book = item.book;
      const isAdded = selectedBookIds.includes(book.id);
      return (
        <ScreenSelectableRow
          key={`book-${book.id}`}
          selected={isAdded}
          onClick={() => onToggleBook(book.id)}
          leading={
            <img
              src={book.cover || getGenericBookCover(book.title, book.author)}
              onError={(e) => {
                const fallback = getGenericBookCover(book.title, book.author);
                if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
              }}
              alt=""
              className="w-[30px] h-12 rounded-lg object-cover shadow-sm shrink-0 mx-[5px]"
            />
          }
          title={book.title}
          subtitle={book.author}
        />
      );
    };
    return (
      <div className="flex flex-col gap-4 w-full text-left rtl:text-right">
        <PopupSearchField value={query} onChange={setQuery} placeholder={placeholder} autoFocus={false} />
        {mixedItems.length === 0 ? (
          <div className="py-8 text-center text-sm text-[var(--text-muted)]">{t('no_results_found')}</div>
        ) : (
          // Mesmo destaque para adicionados e a adicionar; o item desliza até o novo lugar ao ser marcado
          <div className={SCREEN_GROUP_CLASS}>
            {mixedItems.map(item => (
              <motion.div key={`${item.kind}-${item.id}`} layout="position" transition={{ layout: SPRING.snappy }}>
                {renderRow(item)}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col p-1.5 w-full text-left rtl:text-right">
      <div className="px-3 pt-2 pb-2">
        <h3 className="text-sm font-bold text-[var(--text-main)]">{t('add_to_collection')}</h3>
      </div>

      <PopupSearchField value={query} onChange={setQuery} placeholder={placeholder} />

      <div className="max-h-64 overflow-y-auto custom-scrollbar space-y-0.5 pt-1 pr-0.5">
        {mixedItems.map(item => {
          if (item.kind === 'author') {
            const isAdded = selectedAuthorIds.includes(item.id);
            return (
              <motion.div key={`author-${item.id}`} layout="position" transition={{ layout: SPRING.snappy }}>
              <PopupSelectableRow
                selected={isAdded}
                onClick={() => onToggleAuthor(item.id)}
                rowTitle={isAdded ? t('remove') : t('add')}
                leading={
                  <img
                    src={getEffectiveAuthorAvatar(item.author.name, item.author.picture)}
                    alt={item.author.name}
                    className="w-7 h-7 rounded-full object-cover shrink-0"
                  />
                }
                title={item.author.name}
                subtitle={mode === 'all' ? t('author_label') : undefined}
                unselectedTrailing={<Plus size={13} />}
              />
              </motion.div>
            );
          }
          const book = item.book;
          const isAdded = selectedBookIds.includes(book.id);
          return (
            <motion.div key={`book-${book.id}`} layout="position" transition={{ layout: SPRING.snappy }}>
            <PopupSelectableRow
              selected={isAdded}
              onClick={() => onToggleBook(book.id)}
              rowTitle={isAdded ? t('remove') : t('add')}
              leading={
                <img
                  src={book.cover || getGenericBookCover(book.title, book.author)}
                  onError={(e) => {
                    const fallback = getGenericBookCover(book.title, book.author);
                    if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                  }}
                  alt={book.title}
                  className="w-6 h-[38px] aspect-[1/1.6] rounded-md object-cover shadow-sm shrink-0"
                />
              }
              title={book.title}
              subtitle={book.author}
              unselectedTrailing={<Plus size={13} />}
            />
            </motion.div>
          );
        })}

        {filteredAuthors.length === 0 && filteredBooks.length === 0 && (
          <div className="py-5 text-center text-xs text-[var(--text-muted)]">
            {t('no_results_found')}
          </div>
        )}
      </div>
    </div>
  );
}

export function CollectionPickerPopupContent({
  itemType,
  itemId,
  collections,
  onToggleItem,
  onBack,
  onClose: _onClose,
  title,
}: {
  itemType: 'book' | 'author';
  itemId: string;
  collections: Collection[];
  onToggleItem: (collectionId: string, itemType: 'book' | 'author', itemId: string) => void;
  onBack?: () => void;
  onClose: () => void;
  title?: string;
}) {
  const { t } = useI18n();
  const compact = useCompactPopups();
  const { onCreateCollection } = useCollections();
  // Primeira opção da lista: criar uma coleção nova já com este audiobook/autor
  const createRow = onCreateCollection ? (
    <MenuOptionItem
      key="create-collection"
      icon={<FolderPlus size={14} />}
      onClick={() => onCreateCollection({ type: itemType, id: itemId })}
    >
      <span>{t('create_collection')}</span>
    </MenuOptionItem>
  ) : null;

  // Coleções em que o item está primeiro e depois as demais (cada parte na ordem das coleções): ao marcar, a coleção
  // sobe para junto das marcadas; ao desmarcar, volta para baixo delas
  const inCol = (col: Collection) => (itemType === 'book' ? col.bookIds.includes(itemId) : (col.authorIds || []).includes(itemId));
  const ordered = [...collections.filter(inCol), ...collections.filter(col => !inCol(col))];

  // Celular: sem botão de voltar; a lista mostra até 4 coleções por vez e "Mais opções" no fim
  // (passa para as seguintes e, na última página, volta para as opções do item)
  if (compact) {
    const rows = ordered.map((col) => {
      const isInCol = itemType === 'book'
        ? col.bookIds.includes(itemId)
        : (col.authorIds || []).includes(itemId);
      return (
        <PopupSelectableRow
          key={col.id}
          selected={isInCol}
          onClick={() => onToggleItem(col.id, itemType, itemId)}
          rowTitle={isInCol ? t('remove_from_collection') : t('add_to_collection')}
          leading={
            <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${col.gradient} flex items-center justify-center text-lg shrink-0 shadow-sm select-none`}>
              <EmojiIcon emoji={col.emoji} />
            </div>
          }
          title={col.name}
          subtitle={col.description || undefined}
          unselectedTrailing={<Plus size={13} />}
        />
      );
    });
    return (
      <div className="flex flex-col p-1.5 w-full text-left rtl:text-right">
        <h3 className="px-3 pt-2 pb-1.5 text-sm font-bold text-[var(--text-main)] truncate">
          {title || t('add_to_collection')}
        </h3>
        {collections.length === 0 && !createRow && (
          <div className="py-4 px-2 text-center text-xs text-[var(--text-muted)]">
            {t('no_collections_yet')}
          </div>
        )}
        <PagedMenu className="flex flex-col space-y-0.5" onBackToParent={onBack}>
          {createRow}
          {rows}
        </PagedMenu>
      </div>
    );
  }

  return (
    <div className="flex flex-col p-1.5 w-full text-left rtl:text-right">
      {/* Cabeçalho no padrão dos pop-ups: voltar para "Mais opções" + título */}
      <div className={`flex items-center gap-2.5 ${onBack ? 'px-1.5 pt-1.5 pb-2' : 'px-3 pt-2 pb-1.5'}`}>
        {onBack && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            data-press="true"
            onClick={(e) => {
              e.stopPropagation();
              onBack();
            }}
            className="h-7 px-2.5 rounded-full bg-card/75 flex items-center gap-1.5 text-[var(--text-main)] hover:bg-[var(--hover-fill)] transition-all shrink-0 cursor-pointer text-xs font-semibold"
            title={t('more_options')}
          >
            <ChevronLeft size={14} className="rtl:rotate-180" />
            <span>{t('more_options')}</span>
          </motion.button>
        )}
        <h3 className="text-sm font-bold text-[var(--text-main)] truncate">
          {title || t('add_to_collection')}
        </h3>
      </div>

      <div className="overflow-y-auto custom-scrollbar max-h-60 space-y-0.5 pr-0.5">
        {createRow}
        {collections.length === 0 && createRow ? null : collections.length === 0 ? (
          <div className="py-5 px-2 text-center text-xs text-[var(--text-muted)]">
            {t('no_collections_yet')}
          </div>
        ) : (
          ordered.map((col) => {
            const isInCol = itemType === 'book'
              ? col.bookIds.includes(itemId)
              : (col.authorIds || []).includes(itemId);
            return (
              <motion.div key={col.id} layout="position" transition={{ layout: SPRING.snappy }}>
              <PopupSelectableRow
                selected={isInCol}
                onClick={() => onToggleItem(col.id, itemType, itemId)}
                rowTitle={isInCol ? t('remove_from_collection') : t('add_to_collection')}
                leading={
                  <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${col.gradient} flex items-center justify-center text-lg shrink-0 shadow-sm select-none`}>
                    <EmojiIcon emoji={col.emoji} />
                  </div>
                }
                title={col.name}
                subtitle={col.description || undefined}
                unselectedTrailing={<Plus size={13} />}
              />
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function AuthorCard({
  author,
  onSelect,
  isFavorite = false,
  onToggleFavorite,
  onAddToCollection: _onAddToCollection,
  isSelectionMode = false,
  isSelected = false,
  onToggleSelect,
  collections: collectionsProp,
  onToggleItemInCollection: onToggleItemInCollectionProp,
  currentCollectionId,
}: {
  author: Author;
  onSelect: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  onAddToCollection?: () => void;
  isSelectionMode?: boolean;
  isSelected?: boolean;
  onToggleSelect?: () => void;
  collections?: Collection[];
  onToggleItemInCollection?: (collectionId: string, itemType: 'book' | 'author', itemId: string) => void;
  currentCollectionId?: string;
}) {
  const { t, language } = useI18n();
  // No celular, sem animação de layout (medir cada card a cada atualização deixa a rolagem pesada)
  const layoutAnim = useIsMobile() ? false : ('position' as const);
  const collectionsCtx = useCollections();
  const effectiveCollections = collectionsProp || collectionsCtx.collections || [];
  const handleToggleCol = onToggleItemInCollectionProp || collectionsCtx.onToggleItemInCollection;
  const authorPhotoRef = useRef<HTMLDivElement>(null);
  // Abre o autor com a animação de expansão a partir da foto
  const openAuthorWithZoom = () => {
    emitZoomOrigin(authorPhotoRef.current, getEffectiveAuthorAvatar(author.name, author.picture), 24, `author-${author.id}`);
    onSelect();
  };

  const [showOptions, setShowOptions] = useState(false);
  const [menuMode, setMenuMode] = useState<'options' | 'collections'>('options');
  const [openUp, setOpenUp] = useState(false);
  const [alignLeft, setAlignLeft] = useState(false);

  const handleClose = () => {
    setShowOptions(false);
    setMenuMode('options');
  };

  useEffect(() => {
    if (!showOptions) return;
    const onCloseAll = () => {
      setShowOptions(false);
      setMenuMode('options');
    };
    window.addEventListener('close-all-popups', onCloseAll);
    return () => window.removeEventListener('close-all-popups', onCloseAll);
  }, [showOptions]);

  useCloseOnOutsideScrollOrDrag(showOptions, handleClose);

  // Mobile: toque longo abre o menu de contexto (o item se destaca e o menu surge abaixo dele)
  const [contextRect, setContextRect] = React.useState<DOMRect | null>(null);
  const contextElRef = React.useRef<HTMLElement | null>(null);
  React.useEffect(() => {
    if (!showOptions) setContextRect(null);
  }, [showOptions]);
  const openContextMenu = (el: HTMLElement) => {
    window.dispatchEvent(new Event('close-all-popups'));
    contextElRef.current = el;
    setContextRect(el.getBoundingClientRect());
    setMenuMode('options');
    setShowOptions(true);
  };
  const longPress = useLongPress(openContextMenu);
  const contextPreview = (
    <div className="flex flex-col">
      <img
        src={getEffectiveAuthorAvatar(author.name, author.picture)}
        alt=""
        className="w-full aspect-square rounded-3xl object-cover shadow-2xl"
      />
      <div className="mt-2 px-0.5">
        <p className="text-sm font-bold leading-snug text-[var(--text-main)] [overflow-wrap:anywhere]">{author.name}</p>
        {Boolean(author.nationality && author.nationality.trim()) && (
          <p className="text-xs leading-snug text-[var(--text-muted)] mt-0.5 [overflow-wrap:anywhere]">{getNationalityDisplayName(author.nationality, language)}</p>
        )}
      </div>
    </div>
  );
  const menuBody = (
    <>

                  {menuMode === 'options' ? (
                    <PagedMenu className="flex flex-col p-1.5 text-left rtl:text-right">

                      {/* Dentro de uma coleção: remover da coleção atual; fora dela: adicionar à coleção */}
                      {currentCollectionId ? (
                        <MenuOptionItem 
                          icon={<FolderMinus size={14} />} 
                          onClick={() => { 
                            handleToggleCol(currentCollectionId, 'author', author.id);
                            handleClose();
                          }} 
                        >
                          <span>{t('remove_from_current_collection')}</span>
                        </MenuOptionItem>
                      ) : (
                        <MenuOptionItem 
                          icon={<FolderPlus size={14} />} 
                          onClick={() => { 
                            setMenuMode('collections'); 
                          }} 
                        >
                          <span>{t('add_to_collection')}</span>
                        </MenuOptionItem>
                      )}

                      {onToggleFavorite && (
                        <MenuOptionItem 
                          icon={isFavorite ? <StarOff size={14} /> : <Star size={14} />} 
                          onClick={() => { 
                            onToggleFavorite(); 
                            handleClose(); 
                          }} 
                        >
                          <span>{isFavorite ? t('remove_favorite_author') : t('favorite_author')}</span>
                        </MenuOptionItem>
                      )}
                      <MenuOptionItem 
                        icon={<User size={14} />} 
                        onClick={() => { 
                          onSelect(); 
                          handleClose(); 
                        }} 
                      >
                        <span>{t('view_author')}</span>
                      </MenuOptionItem>
                    </PagedMenu>
                  ) : (
                    <CollectionPickerPopupContent
                      itemType="author"
                      itemId={author.id}
                      collections={effectiveCollections}
                      onToggleItem={handleToggleCol}
                      onBack={() => setMenuMode('options')}
                      onClose={handleClose}
                    />
                  )}
                
    </>
  );

  return (
    <motion.div
      {...longPress}
      style={{ WebkitTouchCallout: 'none' }} 
      layout={layoutAnim}
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={FADE_IN}
      className={`group group/author relative flex flex-col ${showOptions ? 'z-50' : ''}`} 
      onContextMenu={(e) => {
        if (isMobileViewport()) { e.preventDefault(); e.stopPropagation(); openContextMenu(e.currentTarget as HTMLElement); return; }
        if (isSelectionMode) return;
        e.preventDefault();
        e.stopPropagation();
        window.dispatchEvent(new Event('close-all-popups'));
        setOpenUp(checkChapterMenuShouldOpenUp(e.clientY, 160));
        setAlignLeft(checkIsLeftEdgeCard(e.currentTarget));
        setMenuMode('options');
        setShowOptions(true);
      }}
    >
      {/* Foto do Autor: Quadrada (1:1) com cantos arredondados padrão rounded-3xl */}
      <div 
        ref={authorPhotoRef}
        data-zoom-key={`author-${author.id}`}
        className="relative aspect-square w-full rounded-3xl overflow-hidden mb-2 cursor-pointer shadow-md group-hover/author:shadow-xl transition-shadow"
        onClick={() => {
          if (showOptions) {
            handleClose();
            return;
          }
          if (isSelectionMode) {
            onToggleSelect?.();
          } else {
            openAuthorWithZoom();
          }
        }}
      >
        <div className={`relative w-full h-full rounded-3xl ring-2 transition-all ${
          isSelectionMode && isSelected 
            ? 'ring-winblue ' 
            : 'ring-transparent group-hover/author:ring-winblue/40'
        }`}>
          <img 
            src={getEffectiveAuthorAvatar(author.name, author.picture)} 
            alt={author.name} 
            onError={(e) => { e.currentTarget.src = getAuthorAvatar(author.name); }} 
            className={`w-full h-full aspect-square object-cover transition-transform duration-500 ${
              isSelectionMode 
                ? (isSelected ? 'scale-95 opacity-50' : 'scale-100 opacity-80') 
                : 'group-hover/author:scale-105'
            }`} 
          />
        </div>

        {/* Modo de Seleção: Checkbox Badge */}
        {isSelectionMode && (
          <div className="absolute inset-0 rounded-3xl flex items-center justify-center bg-black/25 pointer-events-none">
            <div className={`w-9 h-9 rounded-full border-2 flex items-center justify-center transition-all ${
              isSelected ? 'bg-winblue text-white shadow-lg' : ' bg-black/30 text-transparent'
            }`}
            >
              <CheckCircle2 size={18} />
            </div>
          </div>
        )}

        {/* Estrela de Favorito sobre a foto */}
        {!isSelectionMode && isFavorite && (
          <div 
            className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center text-yellow-400 cursor-pointer hover:scale-[1.05] transition-transform"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite?.();
            }}
            title={t('remove_favorite_author')}
          >
            <Star size={13} className="fill-yellow-400 text-yellow-400" />
          </div>
        )}
      </div>

      {/* Linha de Nome, Nacionalidade e Botão de Três Pontinhos */}
      <div className="flex items-start justify-between gap-1.5 mt-2 relative w-full">
        <div className="flex-1 min-w-0 pr-1 text-left">
          <h4 
            className="text-sm font-bold text-[var(--text-main)] truncate cursor-pointer hover:text-winblue transition-colors" 
            title={author.name}
            onClick={(e) => {
              e.stopPropagation();
              if (isSelectionMode) {
                onToggleSelect?.();
              } else {
                openAuthorWithZoom();
              }
            }}
          >
            {author.name}
          </h4>

          {Boolean(author.nationality && author.nationality.trim()) && (
            <p 
              className="text-xs text-[var(--text-muted)] truncate mt-0.5 cursor-default" 
              title={getNationalityDisplayName(author.nationality, language)}
            >
              {getNationalityDisplayName(author.nationality, language)}
            </p>
          )}
        </div>

        {/* Botão de Três Pontinhos à direita */}
        {!isSelectionMode && (
          <div className={`relative w-8 h-8 shrink-0 transition-opacity duration-200 max-md:hidden ${
            showOptions ? 'opacity-100 z-50' : 'opacity-0 group-hover/author:opacity-100'
          }`}>
            {showOptions && (
              <div 
                className="fixed inset-0 z-40 cursor-default" 
                {...getBackdropProps(handleClose)}
              />
            )}

            <motion.button
              key="btn"
              whileHover={{ scale: 1.05 }}
              data-press="true"
              animate={morphTriggerAnimate(showOptions)}
              onClick={(e) => {
                e.stopPropagation();
                const next = !showOptions;
                window.dispatchEvent(new Event('close-all-popups'));
                if (next) {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setOpenUp(checkChapterMenuShouldOpenUp(rect.bottom, menuMode === 'collections' ? 260 : 160));
                  setAlignLeft(checkIsLeftEdgeCard(e.currentTarget));
                  setMenuMode('options');
                  setShowOptions(true);
                } else {
                  handleClose();
                }
              }}
              className="w-8 h-8 flex items-center justify-center rounded-full backdrop-blur-3xl text-[var(--text-main)] bg-card/75 hover:bg-[var(--hover-fill)] transition-all cursor-pointer"
              title={t('more_options_author')}
            >
              <MoreHorizontal size={16} />
            </motion.button>

            <AnimatePresence>
              {showOptions && (
                !contextRect ? (
<PopupMorphContainer
                  key="menu"
                  activeKey={menuMode === 'collections' ? "collections-list" : "options-list"}
                  direction={menuMode === 'collections' ? 1 : -1}
                  targetWidth={menuMode === 'collections' ? 260 : 180}
                  targetRadius={menuMode === 'collections' ? 24 : 20}
                  style={{
                    transformOrigin: `${openUp ? 'bottom' : 'top'} ${alignLeft ? 'left' : 'right'}`
                  }}
                  className={`absolute ${openUp ? 'bottom-0' : 'top-0'} ${alignLeft ? 'left-0' : 'right-0'} z-50`}
                >{menuBody}</PopupMorphContainer>
) : null
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
      <MobileContextMenu
        onPreviewClick={() => { handleClose(); openAuthorWithZoom(); }}
        open={showOptions && Boolean(contextRect)}
        rect={contextRect}
        sourceEl={contextElRef.current}
        preview={contextPreview}
        onClose={handleClose}
        activeKey={menuMode === 'collections' ? "collections-list" : "options-list"}
        direction={menuMode === 'collections' ? 1 : -1}
        targetWidth={menuMode === 'collections' ? 260 : 180}
        targetRadius={menuMode === 'collections' ? 24 : 20}
        estimatedMenuHeight={190}
      >
        {menuBody}
      </MobileContextMenu>
    </motion.div>
  );
}

export function OtherAppCard({
  app,
  onOpenUrl,
}: {
  app: {
    id: string;
    title: string;
    author: string;
    url: string;
    // Ícone redondo do app (arquivo em public/icons)
    iconSrc: string;
    whatItDoes: string;
    howItWorks: string;
  };
  onOpenUrl: (url: string) => void;
}) {
  const { t } = useI18n();
  // No celular, sem animação de layout (medir cada card a cada atualização deixa a rolagem pesada)
  const layoutAnim = useIsMobile() ? false : ('position' as const);
  const [showOptions, setShowOptions] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const [alignLeft, setAlignLeft] = useState(false);
  // Ícone do app: só aparece quando carregado (sem ícone provisório antes); se falhar, fica um círculo neutro
  const [iconLoaded, setIconLoaded] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);

  const handleClose = () => {
    setShowOptions(false);
    setShowDetails(false);
  };

  useEffect(() => {
    if (!showOptions) return;
    const onCloseAll = () => {
      setShowOptions(false);
      setShowDetails(false);
    };
    window.addEventListener('close-all-popups', onCloseAll);
    return () => window.removeEventListener('close-all-popups', onCloseAll);
  }, [showOptions]);

  useCloseOnOutsideScrollOrDrag(showOptions, handleClose);

  // Mobile: toque longo abre o menu de contexto (o item se destaca e o menu surge abaixo dele)
  const [contextRect, setContextRect] = React.useState<DOMRect | null>(null);
  const contextElRef = React.useRef<HTMLElement | null>(null);
  React.useEffect(() => {
    if (!showOptions) setContextRect(null);
  }, [showOptions]);
  const openContextMenu = (el: HTMLElement) => {
    window.dispatchEvent(new Event('close-all-popups'));
    contextElRef.current = el;
    setContextRect(el.getBoundingClientRect());
    setShowDetails(false);
    setShowOptions(true);
  };
  const longPress = useLongPress(openContextMenu);
  const contextPreview = (
    <div className="flex flex-col">
      <div className="w-full aspect-square rounded-full overflow-hidden drop-shadow-2xl">
        {!iconFailed && <img src={app.iconSrc} alt="" className="w-full h-full object-cover" />}
      </div>
      <div className="mt-2 px-0.5">
        <p className="text-sm font-bold text-[var(--text-main)] truncate">{app.title}</p>
        <p className="text-xs text-[var(--text-muted)] truncate mt-0.5 flex items-center gap-1">
          <FaGithub size={12} className="shrink-0" />
          <span>{app.author}</span>
        </p>
      </div>
    </div>
  );
  const menuBody = (
    <>

                {!showDetails ? (
                  <PagedMenu className="flex flex-col p-2">
                    <MenuOptionItem
                      icon={<FaGithub size={14} />}
                      onClick={() => {
                        onOpenUrl(app.url);
                        handleClose();
                      }}
                    >
                      <span>{t('download_on_github')}</span>
                    </MenuOptionItem>
                    <MenuOptionItem
                      immediate
                      icon={<Info size={14} />}
                      onClick={() => {
                        // Celular: os detalhes abrem numa tela cheia (submenu), sem botão de voltar no pop-up
                        if (isMobileViewport()) {
                          handleClose();
                          window.dispatchEvent(new CustomEvent('open-app-info', { detail: { id: app.id, title: app.title, author: app.author, url: app.url, whatItDoes: app.whatItDoes, howItWorks: app.howItWorks } }));
                          return;
                        }
                        setShowDetails(true);
                      }}
                    >
                      <span>{t('details')}</span>
                    </MenuOptionItem>
                  </PagedMenu>
                ) : (
                  <div className="flex flex-col gap-3 p-4 text-left rtl:text-right">
                    <div className="flex items-center gap-2.5 pb-0.5">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        data-press="true"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowDetails(false);
                        }}
                        className="h-7 px-2.5 rounded-full bg-card/75 flex items-center gap-1.5 text-[var(--text-main)] hover:bg-[var(--hover-fill)] transition-all shrink-0 cursor-pointer text-xs font-semibold"
                        title={t('more_options')}
                      >
                        <ChevronLeft size={14} className="rtl:rotate-180" />
                        <span>{t('more_options')}</span>
                      </motion.button>
                      <h4 className="text-sm font-bold text-[var(--text-main)] truncate">
                        {t('details')}
                      </h4>
                    </div>

                    <div className="space-y-2.5 text-xs leading-relaxed">
                      <div>
                        <span className="font-bold text-[var(--text-main)] block mb-0.5">{t('what_it_does')}</span>
                        <p className="text-[var(--text-muted)] text-[11px] leading-snug">{app.whatItDoes}</p>
                      </div>
                      <div>
                        <span className="font-bold text-[var(--text-main)] block mb-0.5">{t('how_it_works')}</span>
                        <p className="text-[var(--text-muted)] text-[11px] leading-snug">{app.howItWorks}</p>
                      </div>
                    </div>
                  </div>
                )}
              
    </>
  );

  return (
    <motion.div
      {...longPress}
      style={{ WebkitTouchCallout: 'none' }}
      layout={layoutAnim}
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={FADE_IN}
      className={`group group/appcard relative flex flex-col ${showOptions ? 'z-50' : ''}`}
      onContextMenu={(e) => {
        if (isMobileViewport()) { e.preventDefault(); e.stopPropagation(); openContextMenu(e.currentTarget as HTMLElement); return; }
        e.preventDefault();
        e.stopPropagation();
        window.dispatchEvent(new Event('close-all-popups'));
        setOpenUp(checkChapterMenuShouldOpenUp(e.clientY, 260));
        setAlignLeft(checkIsLeftEdgeCard(e.currentTarget));
        setShowDetails(false);
        setShowOptions(true);
      }}
    >
      {/* Ícone quadrado do App (1:1 com cantos arredondados padrão dos Autores) */}
      <div
        onClick={() => {
          if (showOptions) {
            handleClose();
            return;
          }
          onOpenUrl(app.url);
        }}
        // Ícone redondo, como no Audiobook Generator
        className="relative aspect-square w-full mb-2 cursor-pointer rounded-full drop-shadow-md group-hover/appcard:drop-shadow-xl transition-[filter]"
      >
        <div className="relative w-full h-full transition-all overflow-hidden rounded-full">
          <div className="w-full h-full relative transition-transform duration-500 group-hover/appcard:scale-105">
            {!iconFailed && (
              <img
                src={app.iconSrc}
                alt={app.title}
                onLoad={() => setIconLoaded(true)}
                onError={() => setIconFailed(true)}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-200 ${iconLoaded ? 'opacity-100' : 'opacity-0'}`}
              />
            )}
          </div>
        </div>

        {/* Botão de Ir para o App na Web no centro ao passar o mouse (estilo Play dos audiobooks) */}
        <div className="absolute inset-0 rounded-full bg-black/30 opacity-0 group-hover/appcard:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none z-20">
          <motion.button
            whileHover={{ scale: 1.05 }}
            data-press="true"
            onClick={(e) => {
              e.stopPropagation();
              onOpenUrl(app.url);
            }}
            className="w-13 h-13 rounded-full bg-white/20 hover:bg-[var(--hover-fill)] backdrop-blur-2xl shadow-2xl flex items-center justify-center text-white hover:text-white transition-all pointer-events-auto cursor-pointer"
            title={t('download_on_github')}
          >
            <Globe size={24} className="transition-colors" />
          </motion.button>
        </div>
      </div>

      {/* Linha de Nome, GitHub (@thenauan no lugar da nacionalidade) e Botão de Três Pontinhos */}
      <div className="flex items-start justify-between gap-1.5 mt-2 relative w-full">
        <div className="flex-1 min-w-0 pr-1 text-left rtl:text-right">
          <h4
            onClick={() => onOpenUrl(app.url)}
            className="text-sm font-bold text-[var(--text-main)] truncate cursor-pointer hover:text-winblue transition-colors"
            title={app.title}
          >
            {app.title}
          </h4>

          <div
            onClick={(e) => {
              e.stopPropagation();
              onOpenUrl('https://github.com/thenauan');
            }}
            className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-winblue transition-colors mt-0.5 cursor-pointer w-fit max-w-full"
            title={`GitHub: ${app.author}`}
          >
            <FaGithub size={12} className="shrink-0" />
            <span className="truncate">{app.author}</span>
          </div>
        </div>

        {/* Botão de Três Pontinhos à direita */}
        <div className={`relative w-8 h-8 shrink-0 transition-opacity duration-200 max-md:hidden ${
          showOptions ? 'opacity-100 z-50' : 'opacity-0 group-hover/appcard:opacity-100'
        }`}>
          {showOptions && (
            <div
              className="fixed inset-0 z-40 cursor-default"
              {...getBackdropProps(handleClose)}
            />
          )}

          <motion.button
            key="btn"
            whileHover={{ scale: 1.05 }}
            data-press="true"
            animate={morphTriggerAnimate(showOptions)}
            onClick={(e) => {
              e.stopPropagation();
              const next = !showOptions;
              window.dispatchEvent(new Event('close-all-popups'));
              if (next) {
                const rect = e.currentTarget.getBoundingClientRect();
                setOpenUp(checkChapterMenuShouldOpenUp(rect.bottom, 260));
                setAlignLeft(checkIsLeftEdgeCard(e.currentTarget));
                setShowDetails(false);
                setShowOptions(true);
              } else {
                handleClose();
              }
            }}
            className="w-8 h-8 flex items-center justify-center rounded-full backdrop-blur-3xl text-[var(--text-main)] bg-card/75 hover:bg-[var(--hover-fill)] transition-all cursor-pointer"
            title={t('more_options')}
          >
            <MoreHorizontal size={16} />
          </motion.button>

          <AnimatePresence>
            {showOptions && (
              !contextRect ? (
<PopupMorphContainer
                key="menu"
                activeKey={showDetails ? "app-details" : "options-list"}
                direction={showDetails ? 1 : -1}
                targetWidth={showDetails ? 256 : 168}
                targetRadius={showDetails ? 26 : 24}
                openUp={openUp}
                style={{
                  transformOrigin: `${openUp ? 'bottom' : 'top'} ${alignLeft ? 'left' : 'right'}`
                }}
                className={`absolute ${openUp ? 'bottom-0' : 'top-0'} ${alignLeft ? 'left-0' : 'right-0'} z-50`}
              >{menuBody}</PopupMorphContainer>
) : null
            )}
          </AnimatePresence>
        </div>
      </div>
      <MobileContextMenu
        onPreviewClick={() => { handleClose(); onOpenUrl(app.url); }}
        open={showOptions && Boolean(contextRect)}
        rect={contextRect}
        sourceEl={contextElRef.current}
        preview={contextPreview}
        onClose={handleClose}
        activeKey={showDetails ? "app-details" : "options-list"}
        direction={showDetails ? 1 : -1}
        targetWidth={showDetails ? 256 : 168}
        targetRadius={showDetails ? 26 : 24}
        estimatedMenuHeight={140}
      >
        {menuBody}
      </MobileContextMenu>
    </motion.div>
  );
}

// ===== Sugestão da internet (Início) =====
// Audiobook da LibriVox (dá para baixar para a biblioteca) ou ebook do Project Gutenberg (só para ler online).
// O selo na capa diz isso: download = ainda não está na biblioteca e pode ser baixado; online = só no site.
// Tocar abre a página do item no app (sinopse e opções), nunca reproduz.
export const openOnlineItem = (item: OnlineItem) => window.dispatchEvent(new CustomEvent('open-online-item', { detail: item }));

export function OnlineSuggestionCard({ item }: { item: OnlineItem }) {
  const { t } = useI18n();
  const layoutAnim = useIsMobile() ? false : ('position' as const);
  const [showOptions, setShowOptions] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const [alignLeft, setAlignLeft] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);
  const store = item.source === 'apple';
  const downloadable = item.kind === 'audiobook' && !store;
  const cover = coverFailed ? getGenericBookCover(item.title, item.author) : item.cover;

  const handleClose = () => { setShowOptions(false); setShowDetails(false); };
  useEffect(() => {
    if (!showOptions) return;
    const onCloseAll = () => { setShowOptions(false); setShowDetails(false); };
    window.addEventListener('close-all-popups', onCloseAll);
    return () => window.removeEventListener('close-all-popups', onCloseAll);
  }, [showOptions]);
  useCloseOnOutsideScrollOrDrag(showOptions, handleClose);

  const [contextRect, setContextRect] = React.useState<DOMRect | null>(null);
  const contextElRef = React.useRef<HTMLElement | null>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  React.useEffect(() => { if (!showOptions) setContextRect(null); }, [showOptions]);
  const openContextMenu = (el: HTMLElement) => {
    window.dispatchEvent(new Event('close-all-popups'));
    contextElRef.current = el;
    setContextRect(el.getBoundingClientRect());
    setShowDetails(false);
    setShowOptions(true);
  };
  const longPress = useLongPress(openContextMenu);
  const open = () => {
    handleClose();
    emitZoomOrigin(coverRef.current, cover, 24, `online-${item.id}`);
    openOnlineItem(item);
  };

  // Selo: baixar (gratuito), online (ebook gratuito) ou à venda (com o preço)
  const badgeLabel = store ? (item.price || t('online_badge_store')) : downloadable ? t('online_badge_download') : t('online_badge_online');
  const badge = (
    <div aria-label={badgeLabel} className={`absolute top-2.5 left-2.5 z-10 h-6 ${store ? 'px-2.5' : 'max-md:w-6 md:px-2.5'} rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center gap-1 shadow-lg text-white pointer-events-none text-[10px] font-bold`}>
      {store ? <FaApple size={12} /> : downloadable ? <Download size={12} /> : <Globe size={12} />}
      <span className={store ? '' : 'max-md:hidden'}>{badgeLabel}</span>
    </div>
  );
  // Mesmo formato das informações dos audiobooks da biblioteca: ícone e nome à esquerda, valor à direita
  const detailRows = [
    { icon: item.kind === 'audiobook' ? <Headphones size={13} /> : <BookOpen size={13} />, label: t('online_type'), value: store ? (item.kind === 'audiobook' ? t('online_type_store_audiobook') : t('online_type_store_ebook')) : downloadable ? t('online_type_audiobook') : t('online_type_ebook') },
    ...(store ? [{ icon: <ShoppingBag size={13} />, label: t('online_price'), value: item.price || t('online_badge_store') }] : []),
    ...(item.genre ? [{ icon: <BookOpen size={13} />, label: t('genres'), value: item.genre }] : []),
    { icon: <User size={13} />, label: t('author_label'), value: item.author },
    { icon: <Languages size={13} />, label: t('language_label'), value: item.language ? getLanguageDisplayName(item.language) : '' },
    { icon: <Calendar size={13} />, label: t('year'), value: item.year || '' },
    { icon: <Globe size={13} />, label: t('online_source'), value: store ? 'Apple Books' : downloadable ? 'LibriVox' : 'Project Gutenberg' },
  ].filter(r => r.value);

  const contextPreview = (
    <div className="flex flex-col">
      <div className="relative w-full aspect-[1/1.6] rounded-3xl overflow-hidden drop-shadow-2xl">
        <img src={cover} alt="" className="w-full h-full object-cover" />
        {badge}
      </div>
      <div className="mt-2 px-0.5">
        <p className="text-sm font-bold text-[var(--text-main)] leading-snug [overflow-wrap:anywhere]">{item.title}</p>
        <p className="text-xs text-[var(--text-muted)] leading-snug [overflow-wrap:anywhere] mt-0.5">{item.author}</p>
      </div>
    </div>
  );
  const menuBody = !showDetails ? (
    <PagedMenu className="flex flex-col p-2">
      <MenuOptionItem icon={<Info size={14} />} onClick={open}>
        <span>{t('online_go_to_info')}</span>
      </MenuOptionItem>
      {/* À venda: as páginas das lojas */}
      {store && storeLinks(item).map(link => (
        <MenuOptionItem
          key={link.id}
          icon={link.id === 'apple' ? <FaApple size={14} /> : link.id === 'amazon' ? <FaAmazon size={14} /> : link.id === 'google' ? <FaGooglePlay size={13} /> : <SiAudible size={15} />}
          onClick={() => { handleClose(); window.dispatchEvent(new CustomEvent('open-external-url', { detail: link.url })); }}
        >
          <span>{link.id === 'apple' ? t('online_view_store') : t('online_search_store', { store: link.name })}</span>
        </MenuOptionItem>
      ))}
      <MenuOptionItem
        immediate
        icon={<BookOpen size={14} />}
        onClick={() => {
          if (isMobileViewport()) { open(); return; }
          setShowDetails(true);
        }}
      >
        <span>{t('details')}</span>
      </MenuOptionItem>
    </PagedMenu>
  ) : (
    <div className="flex flex-col gap-3 p-4 text-left rtl:text-right">
      <div className="flex items-center gap-2.5 pb-0.5">
        <motion.button
          whileHover={{ scale: 1.05 }}
          data-press="true"
          onClick={(e) => { e.stopPropagation(); setShowDetails(false); }}
          className="h-7 px-2.5 rounded-full bg-card/75 flex items-center gap-1.5 text-[var(--text-main)] hover:bg-[var(--hover-fill)] transition-all shrink-0 cursor-pointer text-xs font-semibold"
          title={t('more_options')}
        >
          <ChevronLeft size={14} className="rtl:rotate-180" />
          <span>{t('more_options')}</span>
        </motion.button>
        <h4 className="text-sm font-bold text-[var(--text-main)] truncate">{t('details')}</h4>
      </div>
      <div className="space-y-3 px-1 py-1">
        {detailRows.map(r => (
          <div key={r.label} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[var(--text-muted)] shrink-0 flex">{r.icon}</span>
              <span className="text-xs text-[var(--text-muted)] font-medium">{r.label}</span>
            </div>
            <span className="text-xs font-semibold text-[var(--text-main)] text-right truncate min-w-0" title={r.value}>{r.value}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <motion.div
      {...longPress}
      style={{ WebkitTouchCallout: 'none' }}
      layout={layoutAnim}
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={FADE_IN}
      className={`group group/bookcard relative flex flex-col ${showOptions ? 'z-50' : ''}`}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isMobileViewport()) { openContextMenu(e.currentTarget as HTMLElement); return; }
        window.dispatchEvent(new Event('close-all-popups'));
        setOpenUp(checkChapterMenuShouldOpenUp(e.clientY, 220));
        setAlignLeft(checkIsLeftEdgeCard(e.currentTarget));
        setShowDetails(false);
        setShowOptions(true);
      }}
    >
      <div
        ref={coverRef}
        data-zoom-key={`online-${item.id}`}
        className="relative aspect-[1/1.6] w-full rounded-3xl overflow-hidden mb-2 cursor-pointer shadow-md group-hover/bookcard:shadow-xl transition-shadow"
        onClick={() => (showOptions ? handleClose() : open())}
      >
        <img src={cover} onError={() => setCoverFailed(true)} alt={item.title} loading="lazy" className="w-full h-full aspect-[1/1.6] object-cover transition-transform duration-500 group-hover/bookcard:scale-105" />
        {badge}
        {/* No lugar do "tocar": abrir as informações */}
        <div className="max-md:hidden absolute inset-0 bg-black/30 opacity-0 group-hover/bookcard:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
          <motion.button
            whileHover={{ scale: 1.05 }}
            data-press="true"
            onClick={(e) => { e.stopPropagation(); open(); }}
            className="w-13 h-13 rounded-full bg-white/20 hover:bg-[var(--hover-fill)] backdrop-blur-2xl shadow-2xl flex items-center justify-center text-white hover:text-white transition-all pointer-events-auto cursor-pointer"
            title={t('online_go_to_info')}
          >
            <Info size={24} />
          </motion.button>
        </div>
      </div>
      <div className="flex items-start justify-between gap-1.5 mt-2 relative">
        <div className="flex-1 min-w-0 pr-1">
          <h4 onClick={open} title={item.title} className="text-sm font-bold text-[var(--text-main)] cursor-pointer hover:text-winblue transition-colors truncate">{item.title}</h4>
          <p onClick={(e) => { e.stopPropagation(); handleClose(); window.dispatchEvent(new CustomEvent('open-online-author', { detail: item.author.split(',')[0] })); }} title={item.author} className="text-xs text-[var(--text-muted)] truncate cursor-pointer hover:text-winblue transition-colors mt-0.5">{item.author}</p>
        </div>
        <div className={`relative w-8 h-8 shrink-0 transition-opacity duration-200 max-md:hidden ${showOptions ? 'opacity-100 z-50' : 'opacity-0 group-hover/bookcard:opacity-100'}`}>
          {showOptions && <div className="fixed inset-0 z-40 cursor-default" {...getBackdropProps(handleClose)} />}
          <motion.button
            key="btn"
            whileHover={{ scale: 1.05 }}
            data-press="true"
            animate={morphTriggerAnimate(showOptions)}
            onClick={(e) => {
              e.stopPropagation();
              const next = !showOptions;
              window.dispatchEvent(new Event('close-all-popups'));
              if (next) {
                const rect = e.currentTarget.getBoundingClientRect();
                setOpenUp(checkChapterMenuShouldOpenUp(rect.bottom, 220));
                setAlignLeft(checkIsLeftEdgeCard(e.currentTarget));
                setShowDetails(false);
                setShowOptions(true);
              } else handleClose();
            }}
            className="w-8 h-8 flex items-center justify-center rounded-full backdrop-blur-3xl text-[var(--text-main)] bg-card/75 hover:bg-[var(--hover-fill)] transition-all cursor-pointer"
            title={t('more_options')}
          >
            <MoreHorizontal size={16} />
          </motion.button>
          <AnimatePresence>
            {showOptions && !contextRect && (
              <PopupMorphContainer
                key="menu"
                activeKey={showDetails ? 'online-details' : 'online-options'}
                direction={showDetails ? 1 : -1}
                targetWidth={showDetails ? 280 : 196}
                targetRadius={showDetails ? 26 : 24}
                openUp={openUp}
                style={{ transformOrigin: `${openUp ? 'bottom' : 'top'} ${alignLeft ? 'left' : 'right'}` }}
                className={`absolute ${openUp ? 'bottom-0' : 'top-0'} ${alignLeft ? 'left-0' : 'right-0'} z-50`}
              >{menuBody}</PopupMorphContainer>
            )}
          </AnimatePresence>
        </div>
      </div>
      <MobileContextMenu
        onPreviewClick={open}
        open={showOptions && Boolean(contextRect)}
        rect={contextRect}
        sourceEl={contextElRef.current}
        preview={contextPreview}
        onClose={handleClose}
        activeKey={showDetails ? 'online-details' : 'online-options'}
        direction={showDetails ? 1 : -1}
        targetWidth={showDetails ? 280 : 196}
        targetRadius={showDetails ? 26 : 24}
        estimatedMenuHeight={110}
      >
        {menuBody}
      </MobileContextMenu>
    </motion.div>
  );
}

export function _FavoriteAuthorCard({
  author,
  onSelect,
  onToggleFavorite,
}: {
  author: Author;
  onSelect: () => void;
  onToggleFavorite: () => void;
  isMenuOpen?: boolean;
  onOpenMenu?: (e: React.MouseEvent<HTMLElement>, anchorEl?: HTMLElement) => void;
}) {
  return (
    <AuthorCard 
      author={author} 
      onSelect={onSelect} 
      isFavorite={true} 
      onToggleFavorite={onToggleFavorite} 
    />
  );
}


export function BookCard({ 
  book, 
  onSelect, 
  onSelectAuthor,
  onPlay, 
  onEdit: _onEdit, 
  onAddToQueue, 
  onDelete,
  onAddToCollection: _onAddToCollection,
  isSelectionMode, 
  isSelected, 
  onToggleSelect,
  isFavorite,
  onToggleFavorite,
  isBookPlaying,
  isCompleted,
  isStarted,
  onToggleCompleted,
  typeLabel: _typeLabel,
  className,
  collections: collectionsProp,
  onToggleItemInCollection: onToggleItemInCollectionProp,
  currentCollectionId,
}: { 
  book: any, 
  onSelect: () => void, 
  onSelectAuthor?: (authorId?: string, authorName?: string) => void,
  onPlay: () => void, 
  onEdit?: () => void, 
  onAddToQueue: (pos: 'next' | 'last') => void, 
  onDelete?: () => void,
  onAddToCollection?: () => void,
  isSelectionMode?: boolean, 
  isSelected?: boolean, 
  onToggleSelect?: () => void,
  isFavorite?: boolean,
  onToggleFavorite?: () => void,
  isBookPlaying?: boolean,
  isCompleted?: boolean,
  isStarted?: boolean,
  onToggleCompleted?: () => void,
  typeLabel?: string,
  className?: string,
  collections?: Collection[],
  onToggleItemInCollection?: (collectionId: string, itemType: 'book' | 'author', itemId: string) => void,
  currentCollectionId?: string,
}) {
  // Conteúdo explícito bloqueado (Ajustes → Reprodução): capa apagada
  const explicitBlockedCard = useExplicitBlocked() && Boolean(book.explicit);
  const { t } = useI18n();
  // No celular, sem animação de layout (medir cada card a cada atualização deixa a rolagem pesada)
  const layoutAnim = useIsMobile() ? false : ('position' as const);
  const collectionsCtx = useCollections();
  const effectiveCollections = collectionsProp || collectionsCtx.collections || [];
  const handleToggleCol = onToggleItemInCollectionProp || collectionsCtx.onToggleItemInCollection;
  const bookCoverRef = useRef<HTMLDivElement>(null);
  // Abre o audiobook com a animação de expansão a partir da capa
  const openBookWithZoom = () => {
    emitZoomOrigin(bookCoverRef.current, book.cover || getGenericBookCover(book.title, book.author), 24, `book-${book.id}`);
    onSelect();
  };

  const [showOptions, setShowOptions] = React.useState(false);
  const [menuMode, setMenuMode] = React.useState<'options' | 'collections' | 'delete'>('options');
  const [mobileDeleteOpen, setMobileDeleteOpen] = React.useState(false);
  const [openUp, setOpenUp] = React.useState(false);
  const [alignLeft, setAlignLeft] = React.useState(false);

  const handleClose = () => {
    setShowOptions(false);
    setMenuMode('options');
  };

  React.useEffect(() => {
    if (!showOptions) return;
    const onCloseAll = () => {
      setShowOptions(false);
      setMenuMode('options');
    };
    window.addEventListener('close-all-popups', onCloseAll);
    return () => {
      window.removeEventListener('close-all-popups', onCloseAll);
    };
  }, [showOptions]);

  useCloseOnOutsideScrollOrDrag(showOptions, handleClose);

  // Mobile: toque longo abre o menu de contexto (o item se destaca e o menu surge abaixo dele)
  const [contextRect, setContextRect] = React.useState<DOMRect | null>(null);
  const contextElRef = React.useRef<HTMLElement | null>(null);
  React.useEffect(() => {
    if (!showOptions) setContextRect(null);
  }, [showOptions]);
  const openContextMenu = (el: HTMLElement) => {
    window.dispatchEvent(new Event('close-all-popups'));
    contextElRef.current = el;
    setContextRect(el.getBoundingClientRect());
    setMenuMode('options');
    setShowOptions(true);
  };
  const longPress = useLongPress(openContextMenu);
  const contextPreview = (
    <div className="flex flex-col">
      <img
        src={book.cover || getGenericBookCover(book.title, book.author)}
        alt=""
        className="w-full aspect-[1/1.6] rounded-3xl object-cover shadow-2xl"
      />
      <div className="mt-2 px-0.5">
        <p className="text-sm font-bold leading-snug text-[var(--text-main)] [overflow-wrap:anywhere]">{book.title}{book.explicit && <ExplicitBadge label={t('explicit')} size={13} className="ml-1 -mt-0.5" />}</p>
        <p className="text-xs leading-snug text-[var(--text-muted)] mt-0.5 [overflow-wrap:anywhere]">{book.author}</p>
      </div>
    </div>
  );
  const menuBody = (
    <>

                {menuMode === 'options' && (
                  <PagedMenu className="flex flex-col p-2 text-left rtl:text-right">
                    {/* Ordem das opções (igual em todo o app): tocar, a seguir e final da fila; concluído; marcações;
                        coleção; favoritar; compartilhar; trecho; ir para o audiobook e o autor; detalhes; editar; excluir */}
                    {/* Tocando agora: a primeira opção pausa */}
                    <MenuOptionItem variant="play" icon={isBookPlaying ? <Pause size={14} /> : <Play size={14} />} onClick={() => { onPlay(); handleClose(); }}>
                      <span>{isBookPlaying ? t('pause') : t('listen')}</span>
                    </MenuOptionItem>
                    <MenuOptionItem icon={<ListPlus size={14} />} onClick={() => { onAddToQueue('next'); handleClose(); }}>
                      <span>{t('play_next')}</span>
                    </MenuOptionItem>
                    <MenuOptionItem icon={<ListPlus size={14} />} onClick={() => { onAddToQueue('last'); handleClose(); }}>
                      <span>{t('add_to_queue_end')}</span>
                    </MenuOptionItem>

                    {/* Marcar como concluido / nao ouvido */}
                    <MenuOptionItem 
                      icon={isCompleted ? <Headphones size={14} /> : <CheckCircle2 size={14} />} 
                      onClick={() => { 
                        onToggleCompleted?.(); 
                        handleClose(); 
                      }}
                    >
                      <span>{isCompleted ? t('mark_as_unstarted') : t('mark_as_completed')}</span>
                    </MenuOptionItem>

                    {/* Marcações de todo o audiobook (quando houver) */}
                    {(book.chapters || []).some((c: any) => (c.bookmarks || c.comments || []).length > 0) && (
                      <MenuOptionItem icon={<Bookmark size={14} />} onClick={() => { handleClose(); window.dispatchEvent(new CustomEvent('open-book-bookmarks', { detail: book.id })); }}>
                        <span>{t('all_bookmarks')}</span>
                      </MenuOptionItem>
                    )}

                    {/* Dentro de uma coleção: remover da coleção atual; fora dela: adicionar à coleção */}
                    {currentCollectionId ? (
                      <MenuOptionItem 
                        icon={<FolderMinus size={14} />} 
                        onClick={() => { 
                          handleToggleCol(currentCollectionId, 'book', book.id);
                          handleClose();
                        }}
                      >
                        <span>{t('remove_from_current_collection')}</span>
                      </MenuOptionItem>
                    ) : (
                      <MenuOptionItem 
                        icon={<FolderPlus size={14} />} 
                        onClick={() => { 
                          setMenuMode('collections'); 
                        }}
                      >
                        <span>{t('add_to_collection')}</span>
                      </MenuOptionItem>
                    )}

                    <MenuOptionItem 
                      icon={isFavorite ? <StarOff size={14} /> : <Star size={14} />} 
                      onClick={() => { onToggleFavorite?.(); handleClose(); }}
                    >
                      <span>{isFavorite ? t('remove_from_favorites') : t('favorite')}</span>
                    </MenuOptionItem>

                    {/* Compartilhar (imagem) e trecho do texto (só com texto sincronizado): só no celular */}
                    {isMobileViewport() && (
                    <MenuOptionItem icon={<Share size={14} />} onClick={() => { handleClose(); window.dispatchEvent(new CustomEvent('share-book-image', { detail: { bookId: book.id } })); }}>
                      <span>{t('share_audiobook')}</span>
                    </MenuOptionItem>
                    )}
                    {isMobileViewport() && (book.transcript || []).length > 0 && (
                      <MenuOptionItem icon={<Quote size={14} />} onClick={() => { handleClose(); window.dispatchEvent(new CustomEvent('share-book-lyrics', { detail: { bookId: book.id } })); }}>
                        <span>{t('share_excerpt')}</span>
                      </MenuOptionItem>
                    )}

                    {/* Ir para audiobook */}
                    <MenuOptionItem icon={<BookOpen size={14} />} onClick={() => { onSelect(); handleClose(); }}>
                      <span>{t('go_to_audiobook')}</span>
                    </MenuOptionItem>

                    {/* Ir para o autor */}
                    <MenuOptionItem icon={<User size={14} />} onClick={() => { if (onSelectAuthor) onSelectAuthor(book.authorId, book.author); else onSelect(); handleClose(); }}>
                      <span>{t('go_to_author')}</span>
                    </MenuOptionItem>

                    {/* Excluir */}
                    <MenuOptionItem 
                      danger
                      immediate
                      icon={<Trash2 size={14} />} 
                      onClick={() => { 
                        // Celular: a confirmação aparece num cartão na base da tela
                        if (isMobileViewport()) {
                          handleClose();
                          setMobileDeleteOpen(true);
                          return;
                        }
                        setMenuMode('delete'); 
                      }}
                    >
                      <span>{t('delete')}</span>
                    </MenuOptionItem>
                  </PagedMenu>
                )}

                {menuMode === 'collections' && (
                  <CollectionPickerPopupContent
                    itemType="book"
                    itemId={book.id}
                    collections={effectiveCollections}
                    onToggleItem={handleToggleCol}
                    onBack={() => setMenuMode('options')}
                    onClose={handleClose}
                  />
                )}

                {menuMode === 'delete' && (
                  <div className="flex flex-col gap-3 p-4">
                    <h4 className="text-sm font-bold text-[var(--text-main)] px-1 mb-3">
                      {t('confirm_delete_single_book')}
                    </h4>

                    <div className="space-y-2 max-h-56 overflow-y-auto custom-scrollbar pr-1 mb-4">
                      <div className="flex items-center gap-3 p-2">
                        <img 
                          src={book.cover || getGenericBookCover(book.title, book.author)} 
                          onError={(e) => {
                            const fallback = getGenericBookCover(book.title, book.author);
                            if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                          }}
                          alt={book.title} 
                          className="w-7 h-11 aspect-[1/1.6] rounded-lg object-cover shrink-0 shadow-sm" 
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-[var(--text-main)] truncate">{book.title}</p>
                          <p className="text-[11px] text-[var(--text-muted)] truncate">{book.author}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-1">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        data-press="true"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleClose();
                          onDelete?.();
                        }}
                        className="h-8 px-4 rounded-full bg-card/75 shadow-md hover:bg-red-500/20 text-red-500 transition-all backdrop-blur-3xl font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 size={13} />
                        <span>{t('delete')}</span>
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        data-press="true"
                        onClick={(e) => {
                          e.stopPropagation();
                          setMenuMode('options');
                        }}
                        className="h-8 px-4 rounded-full bg-card/75 shadow-sm hover:bg-[var(--hover-fill)] text-[var(--text-main)] transition-all backdrop-blur-3xl font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <X size={13} />
                        <span>{t('cancel')}</span>
                      </motion.button>
                    </div>
                  </div>
                )}
              
    </>
  );

  return (
    <motion.div
      {...longPress}
      style={{ WebkitTouchCallout: 'none' }} 
      layout={layoutAnim}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={FADE_OUT}
      className={`group/bookcard relative flex flex-col ${showOptions ? 'z-50' : ''} ${className || ''}`}
      onContextMenu={(e) => {
        if (isMobileViewport()) { e.preventDefault(); e.stopPropagation(); openContextMenu(e.currentTarget as HTMLElement); return; }
        e.preventDefault();
        e.stopPropagation();
        window.dispatchEvent(new Event('close-all-popups'));
        setOpenUp(checkChapterMenuShouldOpenUp(e.clientY, 280));
        setAlignLeft(checkIsLeftEdgeCard(e.currentTarget));
        setMenuMode('options');
        setShowOptions(true);
      }}
    >
      {/* Capa do Audiobook (sem borda ou contorno externo no card) */}
      <div 
        ref={bookCoverRef}
        data-zoom-key={`book-${book.id}`}
        className="relative aspect-[1/1.6] w-full rounded-3xl overflow-hidden mb-2 cursor-pointer shadow-md group-hover/bookcard:shadow-xl transition-shadow" 
        onClick={(e) => {
          if (isSelectionMode) {
            e.stopPropagation();
            onToggleSelect?.();
          } else {
            openBookWithZoom();
          }
        }}
      >
        <img 
          src={book.cover || getGenericBookCover(book.title, book.author)} 
          onError={(e) => { e.currentTarget.src = getGenericBookCover(book.title, book.author); }} 
          alt={book.title} 
          className={`w-full h-full aspect-[1/1.6] object-cover transition-transform duration-500 ${isSelectionMode ? (isSelected ? 'scale-95 opacity-50' : 'scale-100 opacity-80') : 'group-hover/bookcard:scale-105'} ${explicitBlockedCard ? 'grayscale opacity-40' : ''}`} 
        />

        {/* Destaque de favorito com a mesma altura do badge de status (ouvindo/concluído) */}
        {isFavorite && (
          <div className="absolute top-2.5 right-2.5 z-10 w-6 h-6 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center text-yellow-400 pointer-events-none">
            <Star size={12} className="fill-yellow-400 text-yellow-400" />
          </div>
        )}
        {isCompleted ? (
          <div aria-label={t('completed')} className="absolute top-2.5 left-2.5 z-10 h-6 max-md:w-6 md:px-2.5 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center gap-1 shadow-lg text-white pointer-events-none text-[10px] font-bold">
            <CheckCircle2 size={12} />
            <span className="max-md:hidden">{t('completed')}</span>
          </div>
        ) : isStarted ? (
          <div aria-label={t('listening')} className="absolute top-2.5 left-2.5 z-10 h-6 max-md:w-6 md:px-2.5 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center gap-1 shadow-lg text-white pointer-events-none text-[10px] font-bold">
            <Headphones size={12} />
            <span className="max-md:hidden">{t('listening')}</span>
          </div>
        ) : null}
        
        {isSelectionMode && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/25">
            <div className={`w-9 h-9 rounded-full border-2 flex items-center justify-center ${isSelected ? 'bg-winblue border-winblue text-white' : 'border-white/70 bg-black/30 text-transparent'}`}>
              <CheckCircle2 size={18} />
            </div>
          </div>
        )}

        {/* Botão Reproduzir sobre a capa: Efeito de Blur, destaque branco no modo escuro e preto no modo claro ao passar o mouse */}
        {!isSelectionMode && (
          <div className="max-md:hidden absolute inset-0 bg-black/30 opacity-0 group-hover/bookcard:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              data-press="true"
              onClick={(e) => { e.stopPropagation(); onPlay(); }} 
              className="w-13 h-13 rounded-full bg-white/20 hover:bg-[var(--hover-fill)] backdrop-blur-2xl shadow-2xl flex items-center justify-center text-white hover:text-white transition-all pointer-events-auto "
              title={isBookPlaying ? t('pause') : t('listen')}
            >
              {isBookPlaying ? (
                <BsPauseFill size={28} className="transition-colors" />
              ) : (
                <BsPlayFill size={28} className="translate-x-[2px] transition-colors" />
              )}
            </motion.button>
          </div>
        )}
      </div>

      {/* Linha de Título, Autor e Três Pontinhos */}
      <div className="flex items-start justify-between gap-1.5 mt-2 relative">
        <div className="flex-1 min-w-0 pr-1">
          {/* Título clicável que leva à página do livro */}
          <h4
            className="text-sm font-bold text-[var(--text-main)] cursor-pointer hover:text-winblue transition-colors flex items-center gap-1 min-w-0"
            title={book.title}
            onClick={(e) => {
              e.stopPropagation();
              if (isSelectionMode) {
                onToggleSelect?.();
              } else {
                openBookWithZoom();
              }
            }}
          >
            <span className="truncate">{book.title}</span>
            {book.explicit && <ExplicitBadge label={t('explicit')} size={13} />}
          </h4>

          {/* Nome do Autor clicável que leva à página do autor */}
          <p 
            className="text-xs text-[var(--text-muted)] truncate cursor-pointer hover:text-winblue transition-colors mt-0.5" 
            title={book.author}
            onClick={(e) => {
              e.stopPropagation();
              if (isSelectionMode) {
                onToggleSelect?.();
              } else {
                onSelectAuthor ? onSelectAuthor(book.authorId, book.author) : onSelect();
              }
            }}
          >
            {book.author}
          </p>
        </div>

        {/* Três Pontinhos invisível até o hover, surgindo suavemente ao passar o mouse */}
        <div className={`relative w-8 h-8 shrink-0 transition-opacity duration-200 max-md:hidden ${
          showOptions ? 'opacity-100 z-50' : 'opacity-0 group-hover/bookcard:opacity-100'
        }`}>
          {showOptions && (
            <div 
              className="fixed inset-0 z-40 cursor-default" 
              {...getBackdropProps(handleClose)}
            />
          )}

          <motion.button 
            key="btn"
            whileHover={{ scale: 1.05 }}
            data-press="true"
            animate={morphTriggerAnimate(showOptions)}
            onClick={(e) => { 
              e.stopPropagation(); 
              const next = !showOptions;
              window.dispatchEvent(new Event('close-all-popups'));
              if (next) {
                const rect = e.currentTarget.getBoundingClientRect();
                setOpenUp(checkChapterMenuShouldOpenUp(rect.bottom, menuMode === 'delete' ? 320 : menuMode === 'collections' ? 260 : 280));
                setAlignLeft(checkIsLeftEdgeCard(e.currentTarget));
                setMenuMode('options'); 
                setShowOptions(true);
              } else {
                handleClose();
              }
            }}
            className="w-8 h-8 flex items-center justify-center rounded-full backdrop-blur-3xl text-[var(--text-main)] bg-card/75 hover:bg-[var(--hover-fill)] transition-all cursor-pointer"
            title={t('more_options')}
          >
            <MoreHorizontal size={16} />
          </motion.button>

          <AnimatePresence>
            {showOptions && (
              !contextRect ? (
<PopupMorphContainer
                key="menu"
                activeKey={menuMode === 'delete' ? "confirm-delete" : menuMode === 'collections' ? "collections-list" : "options-list"}
                direction={menuMode === 'options' ? -1 : 1}
                targetWidth={menuMode === 'options' ? 180 : 260}
                targetRadius={menuMode === 'options' ? 20 : 24}
                style={{
                  transformOrigin: `${openUp ? 'bottom' : 'top'} ${alignLeft ? 'left' : 'right'}`
                }}
                className={`absolute ${openUp ? 'bottom-0' : 'top-0'} ${alignLeft ? 'left-0' : 'right-0'} z-50`}
              >{menuBody}</PopupMorphContainer>
) : null
            )}
          </AnimatePresence>
        </div>
      </div>
      <MobileContextMenu
        onPreviewClick={() => { handleClose(); openBookWithZoom(); }}
        open={showOptions && Boolean(contextRect)}
        rect={contextRect}
        sourceEl={contextElRef.current}
        preview={contextPreview}
        onClose={handleClose}
        activeKey={menuMode === 'delete' ? "confirm-delete" : menuMode === 'collections' ? "collections-list" : "options-list"}
        direction={menuMode === 'options' ? -1 : 1}
        targetWidth={menuMode === 'options' ? 180 : 260}
        targetRadius={menuMode === 'options' ? 20 : 24}
        estimatedMenuHeight={380}
      >
        {menuBody}
      </MobileContextMenu>
      <AnimatePresence>
        {mobileDeleteOpen && (
          <MobileConfirmCard key="book-delete-confirm" onClose={() => setMobileDeleteOpen(false)}>
            <div className="flex flex-col gap-3 p-4">
                    <h4 className="text-sm font-bold text-[var(--text-main)] px-1 mb-3">
                      {t('confirm_delete_single_book')}
                    </h4>

                    <div className="space-y-2 max-h-56 overflow-y-auto custom-scrollbar pr-1 mb-4">
                      <div className="flex items-center gap-3 p-2">
                        <img 
                          src={book.cover || getGenericBookCover(book.title, book.author)} 
                          onError={(e) => {
                            const fallback = getGenericBookCover(book.title, book.author);
                            if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                          }}
                          alt={book.title} 
                          className="w-7 h-11 aspect-[1/1.6] rounded-lg object-cover shrink-0 shadow-sm" 
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-[var(--text-main)] truncate">{book.title}</p>
                          <p className="text-[11px] text-[var(--text-muted)] truncate">{book.author}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-1">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        data-press="true"
                        onClick={(e) => {
                          e.stopPropagation();
                          setMobileDeleteOpen(false);
                          onDelete?.();
                        }}
                        className="h-8 px-4 rounded-full bg-card/75 shadow-md hover:bg-red-500/20 text-red-500 transition-all backdrop-blur-3xl font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 size={13} />
                        <span>{t('delete')}</span>
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        data-press="true"
                        onClick={(e) => {
                          e.stopPropagation();
                          setMobileDeleteOpen(false);
                        }}
                        className="h-8 px-4 rounded-full bg-card/75 shadow-sm hover:bg-[var(--hover-fill)] text-[var(--text-main)] transition-all backdrop-blur-3xl font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <X size={13} />
                        <span>{t('cancel')}</span>
                      </motion.button>
                    </div>
                  </div>
          </MobileConfirmCard>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ===== Card de coleção =====
// Tocar abre a coleção (ou marca/desmarca no modo de seleção). No celular, segurar o dedo abre o menu de
// opções como nos audiobooks: o card se destaca e o menu surge junto dele.
export interface CollectionCardMenuEntry {
  id: string;
  label: string;
  icon: React.ReactNode;
  danger?: boolean;
  onSelect: () => void;
}

export function CollectionCard({
  col,
  selectionMode = false,
  selected = false,
  onClick,
  menu = [],
}: {
  col: Collection;
  selectionMode?: boolean;
  selected?: boolean;
  onClick: () => void;
  menu?: CollectionCardMenuEntry[];
}) {
  const [contextRect, setContextRect] = useState<DOMRect | null>(null);
  const contextElRef = useRef<HTMLElement | null>(null);
  // Computador: menu pelos três pontinhos (ao passar o mouse) ou pelo clique direito
  const [desktopMenu, setDesktopMenu] = useState(false);
  const close = () => { setContextRect(null); setDesktopMenu(false); };
  useEffect(() => {
    if (!contextRect && !desktopMenu) return;
    window.addEventListener('close-all-popups', close);
    return () => window.removeEventListener('close-all-popups', close);
  }, [contextRect, desktopMenu]);
  useCloseOnOutsideScrollOrDrag(desktopMenu, close);
  const openContextMenu = (el: HTMLElement) => {
    if (selectionMode || !isMobileViewport() || menu.length === 0) return;
    window.dispatchEvent(new Event('close-all-popups'));
    contextElRef.current = el;
    setContextRect(el.getBoundingClientRect());
  };
  const longPress = useLongPress(openContextMenu);
  const gradientRef = useRef<HTMLDivElement>(null);
  // Abre a coleção com a expansão a partir do card (o degradê dele vira a página)
  const handleOpen = (e: React.MouseEvent<HTMLElement>) => {
    if (!selectionMode) {
      const fill = gradientRef.current ? getComputedStyle(gradientRef.current).backgroundImage : undefined;
      emitZoomOrigin(e.currentTarget, undefined, 24, `collection-${col.id}`, fill && fill !== 'none' ? fill : undefined);
    }
    onClick();
  };

  const face = (
    <>
      <div className="absolute inset-0 rounded-[inherit] overflow-hidden pointer-events-none z-0">
        <div ref={gradientRef} className={`absolute inset-0 bg-gradient-to-br ${col.gradient} ${selectionMode && selected ? 'opacity-70' : ''}`} />
        <div className="absolute inset-0 bg-black/20" />
        <span className="absolute bottom-2 right-2 rtl:right-auto rtl:left-2 text-7xl sm:text-8xl select-none pointer-events-none card-tone-icon">
          <EmojiIcon emoji={col.emoji} />
        </span>
      </div>
      <div className="relative z-10">
        <h3 className="text-xl sm:text-2xl font-bold text-white drop-shadow-md tracking-tight category-card-title origin-bottom-left rtl:origin-bottom-right transition-transform duration-500 truncate">{col.name}</h3>
        {col.description && (
          <p className="text-xs font-medium text-white/80 mt-0.5 line-clamp-1 truncate">{col.description}</p>
        )}
      </div>
    </>
  );

  return (
    <>
      <motion.div
        {...longPress}
        style={{ WebkitTouchCallout: 'none' }}
        layout="position"
        initial={false}
        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
        exit={{ opacity: 0, scale: 0.92, filter: 'blur(4px)' }}
        transition={FADE_IN}
        onClick={handleOpen}
        data-zoom-key={`collection-${col.id}`}
        // Toque longo (Android e navegadores que disparam o menu de contexto ao segurar)
        onContextMenu={(e) => {
          if (menu.length === 0 || selectionMode) return;
          e.preventDefault();
          e.stopPropagation();
          if (isMobileViewport()) { openContextMenu(e.currentTarget as HTMLElement); return; }
          window.dispatchEvent(new Event('close-all-popups'));
          setDesktopMenu(true);
        }}
        className={`relative isolate category-card aspect-[16/9] rounded-3xl cursor-pointer group shadow-lg transition-[border-color,box-shadow] p-5 flex flex-col justify-end ${desktopMenu ? 'z-50' : ''} ${
          selectionMode && selected
            ? ' '
            : ' '
        }`}
      >
        {face}
        {/* Computador: três pontinhos no canto ao passar o mouse; o menu nasce deles */}
        {menu.length > 0 && !selectionMode && (
          <div
            className={`absolute top-3 right-3 rtl:right-auto rtl:left-3 z-20 w-8 h-8 max-md:hidden transition-opacity duration-200 ${desktopMenu ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
            onClick={(e) => e.stopPropagation()}
          >
            {desktopMenu && <div className="fixed inset-0 z-40 cursor-default" {...getBackdropProps(close)} />}
            <motion.button
              whileHover={{ scale: 1.05 }}
              data-press="true"
              animate={morphTriggerAnimate(desktopMenu)}
              onClick={(e) => {
                e.stopPropagation();
                const next = !desktopMenu;
                window.dispatchEvent(new Event('close-all-popups'));
                setDesktopMenu(next);
              }}
              className="w-8 h-8 flex items-center justify-center rounded-full backdrop-blur-3xl text-white bg-black/25 hover:bg-[var(--hover-fill)] transition-all cursor-pointer"
              aria-label="..."
            >
              <MoreHorizontal size={16} />
            </motion.button>
            <AnimatePresence>
              {desktopMenu && (
                <PopupMorphContainer
                  key="collection-menu"
                  activeKey="collection-options"
                  direction={-1}
                  targetWidth={200}
                  targetRadius={20}
                  originWidth={32}
                  originHeight={32}
                  style={{ transformOrigin: 'top right' }}
                  className="absolute top-0 right-0 z-50"
                >
                  <PagedMenu className="flex flex-col p-2">
                    {menu.map(entry => (
                      <MenuOptionItem key={entry.id} icon={entry.icon} danger={entry.danger} onClick={() => { close(); entry.onSelect(); }}>
                        <span>{entry.label}</span>
                      </MenuOptionItem>
                    ))}
                  </PagedMenu>
                </PopupMorphContainer>
              )}
            </AnimatePresence>
          </div>
        )}
        {selectionMode && (
          <div className="absolute top-4 right-4 z-20">
            <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
              selected ? 'bg-winblue text-white shadow-lg' : ' bg-black/30 text-transparent'
            }`}>
              <CheckCircle2 size={16} />
            </div>
          </div>
        )}
      </motion.div>
      <MobileContextMenu
        onPreviewClick={() => { close(); onClick(); }}
        open={Boolean(contextRect)}
        rect={contextRect}
        sourceEl={contextElRef.current}
        preview={
          <div className="relative isolate aspect-[16/9] w-full rounded-3xl shadow-2xl p-5 flex flex-col justify-end overflow-hidden">
            {face}
          </div>
        }
        onClose={close}
        activeKey="collection-options"
        direction={-1}
        targetWidth={200}
        targetRadius={20}
        estimatedMenuHeight={52 * Math.min(menu.length, 6) + 16}
      >
        <PagedMenu className="flex flex-col p-2">
          {menu.map(entry => (
            <MenuOptionItem key={entry.id} icon={entry.icon} danger={entry.danger} onClick={() => { close(); entry.onSelect(); }}>
              <span>{entry.label}</span>
            </MenuOptionItem>
          ))}
        </PagedMenu>
      </MobileContextMenu>
    </>
  );
}
