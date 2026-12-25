import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppLogo } from './AppLogo';
import { ArrowRight } from 'lucide-react';
import { APP_VERSION } from '../version';
import type { SupportedLanguage } from '../i18n/translations';
import { SPRING, FADE_IN } from '../lib/motion';
import { AmbientBackground } from './AmbientBackground';

// ===== Tela de novidades =====
// Aparece uma vez depois de o app ser atualizado, no mesmo visual da tela inicial. Ao publicar uma versão,
// acrescente aqui as novidades dela: sem novidades cadastradas, a tela não aparece.
type Notes = Record<SupportedLanguage, string[]>;

const RELEASE_NOTES: Record<string, Notes> = {
  '1.0.43': {
    pt: ['Explorar: abrir e fechar um item agora usa a mesma animação a partir da capa que o Início e a Biblioteca, no celular e no computador'],
    en: ['Explore: opening and closing an item now uses the same cover-origin animation as Home and Library, on phones and computers'],
    es: ['Explorar: abrir y cerrar un elemento ahora usa la misma animación desde la portada que Inicio y Biblioteca, en el móvil y en el ordenador'],
    ru: ['Обзор: открытие и закрытие элемента теперь используют ту же анимацию от обложки, что на Главной и в Библиотеке, на телефоне и компьютере'],
    ar: ['استكشاف: فتح وإغلاق عنصر يستخدم الآن نفس الحركة انطلاقًا من الغلاف كما في الرئيسية والمكتبة، على الهاتف والحاسوب'],
  },
  '1.0.42': {
    pt: ['Celular pelo Wi-Fi: a luz de Enviar para o PC tem quinas arredondadas e uma mancha branca no tema claro (preta no escuro) no meio das cores'],
    en: ['Phone over Wi-Fi: the Send to PC light has rounded corners and a white patch in light mode (black in dark mode) in the middle of the colors'],
    es: ['Móvil por Wi-Fi: la luz de Enviar al PC tiene esquinas redondeadas y una mancha blanca en el tema claro (negra en el oscuro) en medio de los colores'],
    ru: ['Телефон по Wi-Fi: у свечения «Отправить на ПК» скруглённые углы, а в середине цветов — белое пятно в светлой теме (чёрное в тёмной)'],
    ar: ['الهاتف عبر Wi-Fi: ضوء الإرسال إلى الحاسوب بزوايا مستديرة وبقعة بيضاء في الوضع الفاتح (سوداء في الداكن) وسط الألوان'],
  },
  '1.0.41': {
    pt: ['Celular pelo Wi-Fi: a lista de Baixar do PC se atualiza sozinha quando a biblioteca do computador muda, e o menu de opções ganhou Atualizar', 'Celular pelo Wi-Fi: luz de Enviar para o PC centralizada e nítida também no Safari, e os itens saem da lista antes de a luz crescer'],
    en: ['Phone over Wi-Fi: the Download from PC list updates by itself when the computer library changes, and the options menu has Refresh', 'Phone over Wi-Fi: the Send to PC light is centered and sharp in Safari too, and items leave the list before the light grows'],
    es: ['Móvil por Wi-Fi: la lista de Descargar del PC se actualiza sola cuando cambia la biblioteca del ordenador, y el menú de opciones tiene Actualizar', 'Móvil por Wi-Fi: la luz de Enviar al PC está centrada y nítida también en Safari, y los elementos salen de la lista antes de que la luz crezca'],
    ru: ['Телефон по Wi-Fi: список «Скачать с ПК» обновляется сам, когда меняется библиотека компьютера, а в меню параметров появилось «Обновить»', 'Телефон по Wi-Fi: свечение «Отправить на ПК» по центру и чёткое и в Safari, а элементы уходят из списка до того, как свечение вырастет'],
    ar: ['الهاتف عبر Wi-Fi: تتحدّث قائمة التنزيل من الحاسوب تلقائيًا عندما تتغيّر مكتبة الحاسوب، وأصبح في قائمة الخيارات تحديث', 'الهاتف عبر Wi-Fi: ضوء الإرسال إلى الحاسوب في الوسط وواضح في Safari أيضًا، وتخرج العناصر من القائمة قبل أن يكبر الضوء'],
  },
  '1.0.40': {
    pt: ['Início com a biblioteca vazia: as sugestões do Explorar aparecem logo abaixo do botão de adicionar audiobooks, carregadas da internet'],
    en: ['Home with an empty library: Explore suggestions show up right below the add audiobooks button, loaded from the internet'],
    es: ['Inicio con la biblioteca vacía: las sugerencias de Explorar aparecen justo debajo del botón para añadir audiolibros, cargadas de internet'],
    ru: ['Главная с пустой библиотекой: рекомендации из «Обзора» загружаются из интернета и показываются сразу под кнопкой добавления аудиокниг'],
    ar: ['الرئيسية مع مكتبة فارغة: تظهر اقتراحات استكشاف أسفل زر إضافة الكتب الصوتية مباشرة، محمّلة من الإنترنت'],
  },
  '1.0.37': {
    pt: ['Atualizações automáticas: o app avisa quando há versão nova, mostra as novidades e se atualiza sozinho (Ajustes › Sistema › Atualizações)', 'O instalador reconhece a versão já instalada e oferece atualizar, em vez de instalar uma segunda cópia', 'Celular pelo Wi-Fi: página de cada audiobook com sinopse, capítulos e capa, no idioma do app, e downloads cancelados podem ser retomados', 'Barra de abas do celular na ordem Início, Explorar, Biblioteca, Mais e Pesquisar'],
    en: ['Automatic updates: the app lets you know when a new version is out, shows what is new and updates itself (Settings › System › Updates)', 'The installer recognizes the installed version and offers to update it instead of installing a second copy', 'Phone over Wi-Fi: a page for each audiobook with synopsis, chapters and cover, in the app language, and canceled downloads can be resumed', 'Phone tab bar in the order Home, Explore, Library, More and Search'],
    es: ['Actualizaciones automáticas: la app avisa cuando hay una versión nueva, muestra las novedades y se actualiza sola (Ajustes › Sistema › Actualizaciones)', 'El instalador reconoce la versión instalada y ofrece actualizarla en lugar de instalar una segunda copia', 'Móvil por Wi-Fi: página de cada audiolibro con sinopsis, capítulos y portada, en el idioma de la app, y las descargas canceladas se pueden retomar', 'Barra de pestañas del móvil en el orden Inicio, Explorar, Biblioteca, Más y Buscar'],
    ru: ['Автообновление: приложение сообщает о новой версии, показывает, что нового, и обновляется само (Настройки › Система › Обновления)', 'Установщик узнаёт установленную версию и предлагает обновить её, а не ставить вторую копию', 'Телефон по Wi-Fi: страница каждой аудиокниги с описанием, главами и обложкой на языке приложения; отменённые загрузки можно продолжить', 'Панель вкладок на телефоне в порядке: Главная, Обзор, Библиотека, Ещё и Поиск'],
    ar: ['تحديثات تلقائية: يخبرك التطبيق بوجود إصدار جديد ويعرض الجديد ويحدّث نفسه (الإعدادات › النظام › التحديثات)', 'يتعرّف المثبّت على الإصدار المثبّت ويعرض تحديثه بدل تثبيت نسخة ثانية', 'الهاتف عبر Wi-Fi: صفحة لكل كتاب صوتي بالملخص والفصول والغلاف بلغة التطبيق، ويمكن استئناف التنزيلات الملغاة', 'شريط التبويبات في الهاتف بالترتيب: الرئيسية، استكشاف، المكتبة، المزيد، البحث'],
  },
  '1.0.31': {
    pt: ['Audiobooks sem sinopse, capa, ano ou gênero: o app procura na internet e mostra um aviso na página para ver e aplicar', 'Ao adicionar audiobooks novos, um aviso diz quantos têm dados para completar'],
    en: ['Audiobooks missing a synopsis, cover, year or genre: the app looks online and shows a notice on the page to review and apply', 'When you add new audiobooks, a notice says how many have details to complete'],
    es: ['Audiolibros sin sinopsis, portada, año o género: la app busca en internet y muestra un aviso en la página para ver y aplicar', 'Al añadir audiolibros nuevos, un aviso indica cuántos tienen datos para completar'],
    ru: ['Если у аудиокниги нет описания, обложки, года или жанра, приложение ищет их в интернете и показывает уведомление на странице', 'При добавлении новых аудиокниг уведомление сообщает, сколько из них можно дополнить'],
    ar: ['الكتب الصوتية بلا ملخص أو غلاف أو سنة أو نوع: يبحث التطبيق عبر الإنترنت ويعرض تنبيهًا في الصفحة للعرض والتطبيق', 'عند إضافة كتب صوتية جديدة، يخبرك تنبيه بعدد الكتب التي يمكن إكمال بياناتها'],
  },
  '1.0.30': {
    pt: ['Autores ganham biografia, foto e nacionalidade da Wikipédia, depois de confirmar', 'Sem internet, o app funciona normalmente e o que é online some (com um aviso)', 'Filtros em tela cheia no celular, com título e botões sempre à vista', 'Audiobooks que você está ouvindo saem das recomendações e voltam em "Esquecidos" quando ficam parados'],
    en: ['Authors get biography, photo and nationality from Wikipedia, after you confirm', 'Offline, the app works normally and online items disappear (with a notice)', 'Full-screen filters on phones, with the title and buttons always visible', 'Audiobooks you are listening to leave the recommendations and come back in "Forgotten" when left aside'],
    es: ['Los autores reciben biografía, foto y nacionalidad de Wikipedia, tras confirmar', 'Sin internet, la app funciona con normalidad y lo que es en línea desaparece (con aviso)', 'Filtros a pantalla completa en el móvil, con título y botones siempre visibles', 'Los audiolibros que escuchas salen de las recomendaciones y vuelven en "Olvidados" cuando quedan parados'],
    ru: ['Авторы получают биографию, фото и национальность из Википедии после подтверждения', 'Без интернета приложение работает как обычно, а онлайн-разделы скрываются (с уведомлением)', 'Фильтры на весь экран на телефоне, заголовок и кнопки всегда видны', 'Книги, которые вы слушаете, убраны из рекомендаций и возвращаются в «Забытые», если давно не продолжались'],
    ar: ['يحصل المؤلفون على السيرة والصورة والجنسية من ويكيبيديا بعد التأكيد', 'بدون إنترنت يعمل التطبيق بشكل طبيعي وتختفي العناصر عبر الإنترنت (مع تنبيه)', 'مرشحات بملء الشاشة على الهاتف مع بقاء العنوان والأزرار ظاهرة', 'الكتب التي تستمع إليها تخرج من التوصيات وتعود في "المنسية" عند التوقف عنها'],
  },
  '1.0.27': {
    pt: ['Seções do Início dizem se são ebooks ou audiobooks, gratuitos ou à venda, com 6 itens e "Ver todos"', 'Filtros nas listas: tipo, preço, gênero, idioma, tamanho do download, ano e ordem', 'Página do autor com as sugestões online dele e "Ver mais" nos títulos', 'Autor das sugestões abre a página dele, e os itens à venda têm links para as lojas'],
    en: ['Home sections say whether they are ebooks or audiobooks, free or for sale, with 6 items and "See all"', 'Filters in lists: type, price, genre, language, download size, year and order', 'Author pages with their online suggestions and "See more" for titles', 'Suggestion authors open their page, and items for sale link to the stores'],
    es: ['Las secciones de Inicio indican si son libros o audiolibros, gratis o en venta, con 6 elementos y "Ver todos"', 'Filtros en las listas: tipo, precio, género, idioma, tamaño, año y orden', 'Página del autor con sus sugerencias en línea y "Ver más" en los títulos', 'El autor de las sugerencias abre su página, y lo que está en venta enlaza a las tiendas'],
    ru: ['Разделы «Главной» показывают, книги это или аудиокниги, бесплатные или платные: 6 элементов и «Смотреть все»', 'Фильтры в списках: тип, цена, жанр, язык, размер, год и порядок', 'Страница автора с его онлайн-рекомендациями и «Показать больше»', 'Автор рекомендации открывает свою страницу, а платные книги ведут в магазины'],
    ar: ['أقسام الرئيسية توضح هل هي كتب إلكترونية أم صوتية، مجانية أم للبيع، مع 6 عناصر و"عرض الكل"', 'مرشحات في القوائم: النوع والسعر والنوع الأدبي واللغة والحجم والسنة والترتيب', 'صفحة المؤلف مع اقتراحاته عبر الإنترنت و"عرض المزيد"', 'مؤلف الاقتراح يفتح صفحته، والعناصر المعروضة للبيع لها روابط للمتاجر'],
  },
  '1.0.25': {
    pt: ['Ebooks e audiobooks à venda (Apple Books), com preço e links para Amazon, Google Play e Audible', 'Mais sugestões, do que você mais deve gostar para o menos, por autores, favoritos, gêneros, subgêneros e idiomas', 'Novas seções, como "Para baixar em Português", e "Ver todos" em cada uma', 'Páginas das sugestões com a cor da capa e, no celular, a capa no fundo como nos audiobooks da biblioteca'],
    en: ['Ebooks and audiobooks for sale (Apple Books), with prices and links to Amazon, Google Play and Audible', 'More suggestions, from what you will most likely enjoy to least, by authors, favorites, genres, subgenres and languages', 'New sections, like "To download in English", and "See all" in each one', 'Suggestion pages in the cover color and, on phones, the cover in the background like library audiobooks'],
    es: ['Libros y audiolibros en venta (Apple Books), con precio y enlaces a Amazon, Google Play y Audible', 'Más sugerencias, de lo que más te puede gustar a lo que menos, por autores, favoritos, géneros, subgéneros e idiomas', 'Nuevas secciones, como "Para descargar en Español", y "Ver todos" en cada una', 'Páginas de sugerencias con el color de la portada y, en el móvil, la portada de fondo como en la biblioteca'],
    ru: ['Книги и аудиокниги в продаже (Apple Books) с ценой и ссылками на Amazon, Google Play и Audible', 'Больше рекомендаций — от самых подходящих к менее — по авторам, избранному, жанрам, поджанрам и языкам', 'Новые разделы, например «Скачать: Русский», и «Смотреть все» в каждом', 'Страницы рекомендаций в цвете обложки, а на телефоне — обложка на фоне, как в библиотеке'],
    ar: ['كتب إلكترونية وصوتية للبيع (Apple Books) مع السعر وروابط Amazon وGoogle Play وAudible', 'اقتراحات أكثر، من الأرجح أن تعجبك إلى الأقل، حسب المؤلفين والمفضلة والأنواع واللغات', 'أقسام جديدة مثل "للتنزيل بالعربية" و"عرض الكل" في كل قسم', 'صفحات الاقتراحات بلون الغلاف، وعلى الهاتف الغلاف في الخلفية كما في المكتبة'],
  },
  '1.0.21': {
    pt: ['Baixar audiobooks gratuitos da LibriVox agora funciona: eles entram na biblioteca com capítulos, capa e sinopse', 'Seções separadas de audiobooks e de ebooks sugeridos, pelos seus autores, gêneros e idiomas, incluindo gravações recentes', 'Sinopses de arquivos MP3 lidas corretamente'],
    en: ['Downloading free LibriVox audiobooks now works: they join your library with chapters, cover and synopsis', 'Separate sections for suggested audiobooks and ebooks, by your authors, genres and languages, including recent recordings', 'Synopses in MP3 files are read correctly'],
    es: ['Descargar audiolibros gratuitos de LibriVox ya funciona: entran en la biblioteca con capítulos, portada y sinopsis', 'Secciones separadas de audiolibros y libros sugeridos, por tus autores, géneros e idiomas, con grabaciones recientes', 'Las sinopsis de archivos MP3 se leen correctamente'],
    ru: ['Скачивание бесплатных аудиокниг LibriVox теперь работает: они попадают в библиотеку с главами, обложкой и описанием', 'Отдельные разделы рекомендуемых аудиокниг и книг по вашим авторам, жанрам и языкам, включая новые записи', 'Описания из файлов MP3 читаются правильно'],
    ar: ['تنزيل كتب LibriVox الصوتية المجانية يعمل الآن: تُضاف إلى المكتبة بالفصول والغلاف والملخص', 'أقسام منفصلة للكتب الصوتية والإلكترونية المقترحة حسب مؤلفيك وأنواعك ولغاتك، مع تسجيلات حديثة', 'تُقرأ ملخصات ملفات MP3 بشكل صحيح'],
  },
  '1.0.20': {
    pt: ['Audiobooks e ebooks gratuitos sugeridos pelos seus gostos, com audiobooks da LibriVox para baixar direto no app', '"Aplicar metadados": capa, ano, gênero e sinopse encontrados na internet, depois de confirmar', 'O backup da biblioteca agora guarda o andamento, os capítulos concluídos e os favoritos', 'Aviso quando o áudio de um audiobook precisa ser adicionado de novo'],
    en: ['Free audiobooks and ebooks suggested by your taste, with LibriVox audiobooks to download right in the app', '"Apply metadata": cover, year, genre and synopsis found online, after you confirm', 'Library backups now keep your progress, completed chapters and favorites', 'A notice when the audio of an audiobook needs to be added again'],
    es: ['Audiolibros y libros gratuitos sugeridos según tus gustos, con audiolibros de LibriVox para descargar en la app', '"Aplicar metadatos": portada, año, género y sinopsis de internet, tras confirmar', 'La copia de la biblioteca ahora guarda el progreso, los capítulos completados y los favoritos', 'Aviso cuando hay que volver a añadir el audio de un audiolibro'],
    ru: ['Бесплатные аудиокниги и книги по вашим вкусам, аудиокниги LibriVox можно скачать прямо в приложении', '«Применить данные»: обложка, год, жанр и описание из интернета после подтверждения', 'Резервная копия библиотеки теперь сохраняет прогресс, завершённые главы и избранное', 'Уведомление, когда аудио книги нужно добавить снова'],
    ar: ['كتب صوتية وإلكترونية مجانية حسب ذوقك، مع كتب LibriVox الصوتية للتنزيل داخل التطبيق', '"تطبيق البيانات": الغلاف والسنة والنوع والملخص من الإنترنت بعد التأكيد', 'النسخة الاحتياطية للمكتبة تحفظ الآن التقدم والفصول المكتملة والمفضلة', 'تنبيه عندما يلزم إضافة صوت كتاب صوتي مرة أخرى'],
  },
  '1.0.17': {
    pt: ['Ícone novo, com versões em branco e preto', 'Os dados editados de um audiobook são gravados dentro do arquivo de áudio (MP3 e M4B), para aparecerem em outros players'],
    en: ['New icon, with white and black versions', 'Edited audiobook details are saved inside the audio file (MP3 and M4B), so they show up in other players'],
    es: ['Icono nuevo, con versiones en blanco y negro', 'Los datos editados de un audiolibro se guardan dentro del archivo de audio (MP3 y M4B) para verse en otros reproductores'],
    ru: ['Новый значок с белой и чёрной версиями', 'Изменённые данные аудиокниги сохраняются в самом аудиофайле (MP3 и M4B) и видны в других плеерах'],
    ar: ['أيقونة جديدة بنسختين بيضاء وسوداء', 'تُحفظ بيانات الكتاب الصوتي المعدّلة داخل الملف الصوتي (MP3 وM4B) لتظهر في المشغلات الأخرى'],
  },
  '1.0.14': {
    pt: ['Telas de boas-vindas e de novidades na cor de destaque escolhida', 'Botões dos Ajustes com destaque e sombra também no celular', 'Ícones redondos em Outros apps', 'Ícone arredondado na janela e na barra de tarefas'],
    en: ["Welcome and what's new screens in your chosen accent color", 'Settings buttons with highlight and shadow on phones too', 'Round icons in Other apps', 'Rounded icon in the window and the taskbar'],
    es: ['Pantallas de bienvenida y novedades en el color de acento elegido', 'Botones de Ajustes con resaltado y sombra también en el móvil', 'Iconos redondos en Otras apps', 'Icono redondeado en la ventana y en la barra de tareas'],
    ru: ['Экраны приветствия и новинок в выбранном цвете акцента', 'Кнопки настроек с подсветкой и тенью и на телефоне', 'Круглые значки в разделе «Другие приложения»', 'Скруглённый значок в окне и на панели задач'],
    ar: ['شاشتا الترحيب والجديد بلون التمييز المختار', 'أزرار الإعدادات بتمييز وظل على الهاتف أيضًا', 'أيقونات دائرية في التطبيقات الأخرى', 'أيقونة مستديرة في النافذة وشريط المهام'],
  },
  '1.0.13': {
    pt: ['Animações com efeito de mola nos botões, no cabeçalho e nos pop-ups', 'Marcação de conteúdo explícito e opção para bloqueá-lo', 'Fonte serifada como opção e azul como cor padrão', 'Busca de trechos por relevância e pelo tempo do áudio', 'Compartilhe arquivos de outros apps para o app no Android', 'Ícone arredondado'],
    en: ['Spring animations on buttons, the header and pop-ups', 'Explicit content label and an option to block it', 'Serif font option and blue as the default color', 'Excerpt search by relevance and by audio time', 'Share files from other apps into the app on Android', 'Rounded icon'],
    es: ['Animaciones con efecto de muelle en botones, encabezado y ventanas', 'Marca de contenido explícito y opción para bloquearlo', 'Fuente con serifa como opción y azul como color predeterminado', 'Búsqueda de fragmentos por relevancia y por tiempo del audio', 'Comparte archivos de otras apps con la app en Android', 'Icono redondeado'],
    ru: ['Пружинная анимация кнопок, заголовка и окон', 'Метка откровенного содержания и возможность его блокировать', 'Шрифт с засечками на выбор и синий цвет по умолчанию', 'Поиск фрагментов по релевантности и по времени аудио', 'Делитесь файлами из других приложений в приложение на Android', 'Скруглённый значок'],
    ar: ['حركات نابضة في الأزرار والترويسة والنوافذ', 'وسم المحتوى الصريح وخيار لحظره', 'خط مذيَّل كخيار والأزرق كلون افتراضي', 'بحث المقاطع حسب الصلة وحسب وقت الصوت', 'شارك ملفات من تطبيقات أخرى إلى التطبيق على أندرويد', 'أيقونة مستديرة'],
  },
  '1.0.12': {
    pt: ['Notificações do sistema para capítulos, audiobooks e novos títulos', 'Letra abre, fecha e busca com transições mais fluidas', 'Lista de capítulos alinhada em colunas', 'Ajustes mais limpos no celular, sem bordas'],
    en: ['System notifications for chapters, audiobooks and new titles', 'Smoother transitions when opening, closing and searching lyrics', 'Chapter list aligned in columns', 'Cleaner settings on phones, without borders'],
    es: ['Notificaciones del sistema para capítulos, audiolibros y nuevos títulos', 'Transiciones más fluidas al abrir, cerrar y buscar en la letra', 'Lista de capítulos alineada en columnas', 'Ajustes más limpios en el móvil, sin bordes'],
    ru: ['Системные уведомления о главах, аудиокнигах и новых книгах', 'Более плавные переходы при открытии, закрытии текста и поиске в нём', 'Список глав выровнен по колонкам', 'Более чистые настройки на телефоне, без рамок'],
    ar: ['إشعارات النظام للفصول والكتب الصوتية والعناوين الجديدة', 'انتقالات أكثر سلاسة عند فتح النص وإغلاقه والبحث فيه', 'قائمة الفصول مصطفة في أعمدة', 'إعدادات أنظف على الهاتف بدون حدود'],
  },
  '1.0.11': {
    pt: ['Tema escuro com fundo preto de verdade', 'Pop-ups nascem de dentro do botão, num movimento só', 'Busca na letra melhorada no celular e no computador', 'Destaques mais limpos nos pop-ups e nas listas'],
    en: ['Dark theme with a true black background', 'Pop-ups grow from inside the button in one motion', 'Improved lyrics search on phone and computer', 'Cleaner highlights in pop-ups and lists'],
    es: ['Tema oscuro con fondo negro de verdad', 'Las ventanas nacen del botón en un solo movimiento', 'Búsqueda en la letra mejorada en el móvil y el ordenador', 'Resaltados más limpios en ventanas y listas'],
    ru: ['Тёмная тема с настоящим чёрным фоном', 'Окна вырастают из кнопки одним движением', 'Улучшенный поиск по тексту на телефоне и компьютере', 'Более чистое выделение в окнах и списках'],
    ar: ['سمة داكنة بخلفية سوداء حقيقية', 'النوافذ تنبثق من داخل الزر بحركة واحدة', 'بحث محسّن في النص على الهاتف والحاسوب', 'تمييز أوضح في النوافذ والقوائم'],
  },
  '1.0.10': {
    pt: ['Busca na letra: role o texto para a barra aparecer', 'A letra deixa você rolar e volta ao ponto atual depois de 4 segundos', 'Botões com pulinho antes de abrir os pop-ups, e ícones de +30 e -30 que giram', 'Aviso quando o texto enviado não combina com o áudio', 'Barra de menus estável ao rolar com o celular deitado'],
    en: ['Search the lyrics: scroll the text to reveal the bar', 'The lyrics let you scroll and return to the current point after 4 seconds', 'Buttons bounce before opening pop-ups, and the +30 and -30 icons spin', 'A warning when the uploaded text does not match the audio', 'Steady menu bar when scrolling in landscape'],
    es: ['Búsqueda en la letra: desplaza el texto para ver la barra', 'La letra te deja desplazarte y vuelve al punto actual tras 4 segundos', 'Los botones rebotan antes de abrir ventanas, y los iconos de +30 y -30 giran', 'Aviso cuando el texto enviado no coincide con el audio', 'Barra de menús estable al desplazarte en horizontal'],
    ru: ['Поиск по тексту: прокрутите текст, чтобы появилась строка', 'Текст можно прокручивать, а через 4 секунды он вернётся к текущему месту', 'Кнопки подпрыгивают перед открытием окон, а значки +30 и -30 вращаются', 'Предупреждение, если загруженный текст не совпадает с аудио', 'Стабильная панель меню при прокрутке в альбомной ориентации'],
    ar: ['البحث في النص: مرّر النص لإظهار الشريط', 'يمكنك تمرير النص وسيعود إلى الموضع الحالي بعد 4 ثوانٍ', 'الأزرار تقفز قبل فتح النوافذ، وأيقونتا +30 و-30 تدوران', 'تنبيه عندما لا يطابق النص المرفوع الصوت', 'شريط قوائم ثابت عند التمرير في الوضع الأفقي'],
  },
  '1.0.9': {
    pt: ['Letra mais limpa: destaque só com cor, com sombra suave', 'Destaque das palavras mais preciso', 'Metadados de Opus, OGG, FLAC, WAV e WMA, e capítulos em MP3'],
    en: ['Cleaner lyrics: color-only highlighting with a soft shadow', 'More precise word highlighting', 'Metadata for Opus, OGG, FLAC, WAV and WMA, plus MP3 chapters'],
    es: ['Letra más limpia: resaltado solo con color y sombra suave', 'Resaltado de palabras más preciso', 'Metadatos de Opus, OGG, FLAC, WAV y WMA, y capítulos en MP3'],
    ru: ['Более чистый текст: выделение только цветом и мягкая тень', 'Более точное выделение слов', 'Метаданные Opus, OGG, FLAC, WAV и WMA и главы в MP3'],
    ar: ['نص أوضح: تمييز باللون فقط مع ظل خفيف', 'تمييز أدق للكلمات', 'بيانات Opus وOGG وFLAC وWAV وWMA وفصول MP3'],
  },
  '1.0.8': {
    pt: [
      'Novo ícone do app',
      'Destaque das palavras mais preciso na letra',
      'Metadados de Opus, OGG, FLAC, WAV e WMA, e capítulos em MP3',
      'Correção do travamento ao abrir a letra',
      'No computador, pop-ups nascem dos botões e o volume fica salvo',
    ],
    en: [
      'New app icon',
      'More precise word highlighting in the lyrics',
      'Metadata for Opus, OGG, FLAC, WAV and WMA, plus MP3 chapters',
      'Fixed the freeze when opening the lyrics',
      'On the computer, pop-ups grow from their buttons and the volume is saved',
    ],
    es: [
      'Nuevo icono de la app',
      'Resaltado de palabras más preciso en la letra',
      'Metadatos de Opus, OGG, FLAC, WAV y WMA, y capítulos en MP3',
      'Corrección del bloqueo al abrir la letra',
      'En el ordenador, las ventanas nacen de los botones y el volumen se guarda',
    ],
    ru: [
      'Новый значок приложения',
      'Более точное выделение слов в тексте',
      'Метаданные Opus, OGG, FLAC, WAV и WMA и главы в MP3',
      'Исправлено зависание при открытии текста',
      'На компьютере окна появляются из кнопок, а громкость сохраняется',
    ],
    ar: [
      'أيقونة جديدة للتطبيق',
      'تمييز أدق للكلمات في النص',
      'بيانات Opus وOGG وFLAC وWAV وWMA وفصول MP3',
      'إصلاح التجمد عند فتح النص',
      'على الحاسوب تنبثق النوافذ من الأزرار ويُحفظ مستوى الصوت',
    ],
  },
  '1.0.7': {
    pt: [
      'Áudio mais estável no iPhone: pausas, volta ao app e retomada do ponto em que parou',
      'Letra completa, com busca no texto e opção de destacar frases ou palavras',
      'Gêneros e subgêneros reorganizados',
      'Opção de ocultar capítulos como introdução e agradecimentos',
      'Modo leve para aparelhos mais simples',
      'Nomes longos andam nos players, e os toques e destaques ficaram como no iOS',
    ],
    en: [
      'More stable audio on iPhone: pauses, returning to the app and resuming where you left off',
      'Full lyrics, with search in the text and a choice of highlighting sentences or words',
      'Genres and subgenres reorganized',
      'Option to hide chapters such as introductions and acknowledgments',
      'Lite mode for simpler devices',
      'Long names scroll in the players, and taps and highlights now feel like iOS',
    ],
    es: [
      'Audio más estable en iPhone: pausas, volver a la app y retomar donde lo dejaste',
      'Letra completa, con búsqueda en el texto y opción de resaltar frases o palabras',
      'Géneros y subgéneros reorganizados',
      'Opción de ocultar capítulos como introducción y agradecimientos',
      'Modo ligero para dispositivos más sencillos',
      'Los nombres largos se desplazan en los reproductores, y los toques y resaltados son como en iOS',
    ],
    ru: [
      'Более стабильный звук на iPhone: паузы, возврат в приложение и продолжение с нужного места',
      'Полный текст с поиском и выбором выделения фраз или слов',
      'Жанры и поджанры упорядочены заново',
      'Можно скрывать главы вроде введения и благодарностей',
      'Облегчённый режим для простых устройств',
      'Длинные названия прокручиваются в плеерах, а нажатия и выделение стали как в iOS',
    ],
    ar: [
      'صوت أكثر ثباتًا على iPhone: الإيقاف المؤقت والعودة إلى التطبيق والمتابعة من حيث توقفت',
      'النص كاملًا مع البحث فيه وخيار تمييز الجمل أو الكلمات',
      'إعادة تنظيم الأنواع والأنواع الفرعية',
      'خيار إخفاء فصول مثل المقدمة والشكر',
      'وضع خفيف للأجهزة البسيطة',
      'الأسماء الطويلة تتحرك في المشغلات، واللمسات والتمييز أصبحت كما في iOS',
    ],
  },
};

const KEY = 'app_last_seen_version';

// Quem acabou de instalar não vê a tela: a versão atual já conta como vista
function shouldShowOnStart(): boolean {
  try {
    const seen = localStorage.getItem(KEY);
    const returning = seen !== null || localStorage.getItem('app_onboarding_completed_v1') === 'true';
    if (seen === APP_VERSION) return false;
    if (!returning || !RELEASE_NOTES[APP_VERSION]) {
      localStorage.setItem(KEY, APP_VERSION);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

// Modo de desenvolvedor: abre a tela a qualquer momento (com as novidades da versão mais recente cadastrada)
export const OPEN_WHATS_NEW_EVENT = 'open-whats-new';
const LATEST_NOTES_VERSION = Object.keys(RELEASE_NOTES).sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))[0];

export function WhatsNewScreen({ language, t }: { language: SupportedLanguage; t: (key: string, vars?: Record<string, any>) => string }) {
  const [open, setOpen] = useState(shouldShowOnStart);
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_WHATS_NEW_EVENT, show);
    return () => window.removeEventListener(OPEN_WHATS_NEW_EVENT, show);
  }, []);
  const notesVersion = RELEASE_NOTES[APP_VERSION] ? APP_VERSION : LATEST_NOTES_VERSION;
  const notes = RELEASE_NOTES[notesVersion]?.[language] || RELEASE_NOTES[notesVersion]?.en || [];
  const close = () => {
    try { localStorage.setItem(KEY, APP_VERSION); } catch { /* sem armazenamento */ }
    setOpen(false);
  };
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="whats-new"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={FADE_IN}
          className="ambient-screen fixed inset-0 z-[9800] overflow-y-auto text-white select-none"
        >
          <AmbientBackground />
          <div
            className="relative w-full max-w-xl mx-auto min-h-full flex flex-col items-center justify-center text-center px-6"
            style={{ paddingTop: 'calc(var(--safe-top) + 32px)', paddingBottom: 'calc(env(safe-area-inset-bottom) + 32px)' }}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={SPRING.snappy}
              className="flex items-baseline tracking-tight mb-2 gap-[2px] text-[42px] leading-none"
            >
              <AppLogo className="shrink-0" />
              <span className="brand-wordmark">Player</span>
            </motion.div>
            <h2 className="text-xl sm:text-2xl font-semibold text-white/95 tracking-tight mt-1">{t('whats_new_title', { ver: APP_VERSION })}</h2>
            <ul className="w-full max-w-md mt-7 p-2 rounded-[26px] bg-white/[0.08] text-left rtl:text-right" style={{ backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}>
              {notes.map(note => (
                <li key={note} className="flex items-start gap-3 px-3 py-2.5 text-sm sm:text-[15px] leading-snug text-white/90">
                  <span aria-hidden="true" className="mt-[0.45em] w-1.5 h-1.5 rounded-full bg-current opacity-70 shrink-0" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
            <motion.button
              data-press="true"
              onClick={close}
              className="hover-grow mt-8 h-12 px-6 rounded-full bg-white/25 backdrop-blur-3xl text-white shadow-lg font-semibold text-sm flex items-center justify-center gap-2.5 transition-all backdrop-blur-3xl cursor-pointer"
            >
              <span>{t('whats_new_go')}</span>
              <ArrowRight size={18} className="shrink-0 text-white/75 rtl:rotate-180" />
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
