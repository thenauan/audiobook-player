// Página que o celular abre pelo QR code: envia audiobooks do celular para o computador e baixa os do computador.
// Servida pelo próprio app do computador (electron/celular.cjs); sem internet e sem bibliotecas externas.
// Três telas, como no app: Início (duas opções), Enviar para o PC e Baixar do PC (busca igual à do app, filtros e
// "Baixar todos"). O visual segue o Player no celular (vidro, sem bordas, mesmas molas).
(function () {
  'use strict';

  var TEXTOS = {
    pt: {
      dica_geral: 'O arquivo baixado vai para a pasta de downloads do aparelho (no iPhone, app Arquivos › Downloads). No Player, toque em Adicionar e escolha o arquivo de lá.',
      atualizar: 'Atualizar', atualizada: 'Lista atualizada',
      d_sinopse_de: 'Sinopse de {t}',
      d_sinopse: 'Sinopse', d_ler_sinopse: 'Ler sinopse completa', d_menos: 'Mostrar menos', d_capitulos: 'Capítulos', d_narrado: 'Narrado por', d_info: 'Informações', d_idioma: 'Idioma', d_formato: 'Formato', d_tamanho: 'Tamanho', d_adicionado: 'Adicionado em', d_baixar: 'Baixar', d_baixado: 'Baixado', d_carregando: 'Carregando…', d_erro: 'Não deu para abrir este audiobook.', d_voltar: 'Baixar do PC', d_genero: 'Gênero', d_ano: 'Ano', d_duracao: 'Duração',
      ord_longos: 'Mais longos', ord_curtos: 'Mais curtos', ord_menor: 'Menor tamanho (MB)', dur_20: 'Mais de 20 h', dur_10: '10 a 20 h', dur_5: '5 a 10 h', dur_menos: 'Até 5 h', dur_sem: 'Sem duração',
      ordenar_por: 'Ordenar por', ord_az: 'Título (A-Z)', ord_za: 'Título (Z-A)', ord_autor: 'Autor (A-Z)', ord_recentes: 'Adicionados recentemente', ord_tamanho: 'Maior tamanho (MB)',
      grupo_sem_data: 'Sem data', tam_1g: 'Mais de 1 GB', tam_500: '500 MB a 1 GB', tam_100: '100 a 500 MB', tam_menos: 'Até 100 MB', barra_grupos: 'Ir para',
      aba_enviar: 'Enviar', aba_baixar: 'Baixar', opcoes: 'Mais opções', selecionar: 'Selecionar',
      enviar_todos: 'Enviar todos', cancelar_todos: 'Cancelar todos', enviar_um: 'Enviar', cancelar: 'Cancelar',
      pronto: 'Pronto para enviar', selecionados_n: '{n} selecionado(s)', toque_escolher: 'Toque nos audiobooks para escolher',
      baixar_selecionados: 'Baixar selecionados', nada_selecionado: 'Escolha pelo menos um audiobook.',
      pc: 'Conectado a {pc}',
      enviar_titulo: 'Enviar para o PC',
      enviar_sub: 'Os audiobooks entram direto na biblioteca do Player do computador.',
      enviar_botao: 'Escolher audiobooks',
      enviar_dica: 'Você pode escolher vários de uma vez.',
      baixar_titulo: 'Baixar do PC',
      baixar_sub: 'Os audiobooks da biblioteca do computador, para ouvir no celular.',
      baixar_resumo_um: '1 audiobook no computador', baixar_resumo_muitos: '{n} audiobooks no computador',
      busca: 'Buscar na biblioteca',
      limpar_busca: 'Limpar busca',
      voltar: 'Voltar',
      baixar: 'Baixar {titulo}',
      baixar_todos: 'Baixar todos', baixar_todos_n: 'Baixar {n}',
      baixando_todos: 'Baixando {i} de {n}…',
      contagem_um: '1 audiobook', contagem_muitos: '{n} audiobooks', contagem_filtro: '{n} de {total} audiobooks',
      vazio: 'Nenhum audiobook com arquivo no computador ainda.',
      nada_achado: 'Nada encontrado.',
      filtros: 'Filtros', filtrar: 'Filtrar',
      filtro_genero: 'Gêneros', filtro_idioma: 'Idioma', filtro_formato: 'Formato', filtro_ordem: 'Ordenar por',
      ordem_titulo: 'Título', ordem_autor: 'Autor', ordem_recentes: 'Adicionados recentemente', ordem_tamanho: 'Tamanho',
      filtro_resultado: '{n} audiobook(s)', filtro_limpar: 'Limpar', filtro_aplicar: 'Aplicar',
      enviando: 'Enviando… {p}%', na_fila: 'Na fila',
      enviado: 'Enviado. Já está na biblioteca do computador.',
      erro_formato: 'Este arquivo não é um audiobook.',
      erro_grande: 'Arquivo grande demais.',
      erro_app: 'O Player do computador está fechado.',
      erro_disco: 'O computador está sem espaço.',
      erro_rede: 'A conexão caiu. Confira se o celular e o computador estão no mesmo Wi-Fi e tente de novo.',
      erro_acesso: 'Acesso encerrado no computador. Escaneie o QR code de novo.',
      erro_lista: 'Não deu para falar com o computador. Ele está ligado e com o Player aberto?',
      tentar: 'Tentar de novo',
      dica_ios: 'No iPhone e no iPad, o arquivo baixado vai para o app Arquivos › Downloads. No Player, toque em Adicionar e escolha o arquivo de lá.',
      dica_android: 'No Android, o arquivo baixado vai para a pasta Downloads. No Player, toque em Adicionar e escolha o arquivo de lá.',
    },
    en: {
      dica_geral: "The downloaded file goes to your device's downloads folder (on iPhone, Files › Downloads). In the Player, tap Add and choose the file from there.",
      atualizar: 'Refresh', atualizada: 'List updated',
      d_sinopse_de: 'Synopsis of {t}',
      d_sinopse: 'Synopsis', d_ler_sinopse: 'Read full synopsis', d_menos: 'Show less', d_capitulos: 'Chapters', d_narrado: 'Narrated by', d_info: 'Information', d_idioma: 'Language', d_formato: 'Format', d_tamanho: 'Size', d_adicionado: 'Added on', d_baixar: 'Download', d_baixado: 'Downloaded', d_carregando: 'Loading…', d_erro: "Couldn't open this audiobook.", d_voltar: 'Download from PC', d_genero: 'Genre', d_ano: 'Year', d_duracao: 'Length',
      ord_longos: 'Longest', ord_curtos: 'Shortest', ord_menor: 'Smallest', dur_20: 'Over 20 h', dur_10: '10 to 20 h', dur_5: '5 to 10 h', dur_menos: 'Up to 5 h', dur_sem: 'No length',
      ordenar_por: 'Sort by', ord_az: 'Title (A-Z)', ord_za: 'Title (Z-A)', ord_autor: 'Author (A-Z)', ord_recentes: 'Recently added', ord_tamanho: 'Largest',
      grupo_sem_data: 'No date', tam_1g: 'Over 1 GB', tam_500: '500 MB to 1 GB', tam_100: '100 to 500 MB', tam_menos: 'Up to 100 MB', barra_grupos: 'Jump to',
      aba_enviar: 'Send', aba_baixar: 'Download', opcoes: 'More options', selecionar: 'Select',
      enviar_todos: 'Send all', cancelar_todos: 'Cancel all', enviar_um: 'Send', cancelar: 'Cancel',
      pronto: 'Ready to send', selecionados_n: '{n} selected', toque_escolher: 'Tap audiobooks to choose them',
      baixar_selecionados: 'Download selected', nada_selecionado: 'Choose at least one audiobook.',
      pc: 'Connected to {pc}',
      enviar_titulo: 'Send to PC',
      enviar_sub: 'Audiobooks go straight into the Player library on the computer.',
      enviar_botao: 'Choose audiobooks',
      enviar_dica: 'You can pick several at once.',
      baixar_titulo: 'Download from PC',
      baixar_sub: 'The audiobooks in the computer library, to listen on your phone.',
      baixar_resumo_um: '1 audiobook on the computer', baixar_resumo_muitos: '{n} audiobooks on the computer',
      busca: 'Search the library',
      limpar_busca: 'Clear search',
      voltar: 'Back',
      baixar: 'Download {titulo}',
      baixar_todos: 'Download all', baixar_todos_n: 'Download {n}',
      baixando_todos: 'Downloading {i} of {n}…',
      contagem_um: '1 audiobook', contagem_muitos: '{n} audiobooks', contagem_filtro: '{n} of {total} audiobooks',
      vazio: 'No audiobooks with a file on the computer yet.',
      nada_achado: 'Nothing found.',
      filtros: 'Filters', filtrar: 'Filter',
      filtro_genero: 'Genres', filtro_idioma: 'Language', filtro_formato: 'Format', filtro_ordem: 'Sort by',
      ordem_titulo: 'Title', ordem_autor: 'Author', ordem_recentes: 'Recently added', ordem_tamanho: 'Size',
      filtro_resultado: '{n} audiobook(s)', filtro_limpar: 'Clear', filtro_aplicar: 'Apply',
      enviando: 'Sending… {p}%', na_fila: 'Waiting',
      enviado: 'Sent. It is now in the computer library.',
      erro_formato: 'This file is not an audiobook.',
      erro_grande: 'File too large.',
      erro_app: 'The Player on the computer is closed.',
      erro_disco: 'The computer is out of space.',
      erro_rede: 'The connection dropped. Check that the phone and computer are on the same Wi-Fi and try again.',
      erro_acesso: 'Access was ended on the computer. Scan the QR code again.',
      erro_lista: 'Could not reach the computer. Is it on with the Player open?',
      tentar: 'Try again',
      dica_ios: 'On iPhone, downloads go to the Files app › Downloads. In the Player, tap Add and pick the file from there.',
      dica_android: 'On Android, downloads go to the Downloads folder. In the Player, tap Add and pick the file from there.',
    },
    es: {
      dica_geral: 'El archivo descargado va a la carpeta de descargas del dispositivo (en iPhone, Archivos › Descargas). En el Player, toca Añadir y elige el archivo desde ahí.',
      atualizar: 'Actualizar', atualizada: 'Lista actualizada',
      d_sinopse_de: 'Sinopsis de {t}',
      d_sinopse: 'Sinopsis', d_ler_sinopse: 'Leer sinopsis completa', d_menos: 'Mostrar menos', d_capitulos: 'Capítulos', d_narrado: 'Narrado por', d_info: 'Información', d_idioma: 'Idioma', d_formato: 'Formato', d_tamanho: 'Tamaño', d_adicionado: 'Añadido el', d_baixar: 'Descargar', d_baixado: 'Descargado', d_carregando: 'Cargando…', d_erro: 'No se pudo abrir este audiolibro.', d_voltar: 'Descargar del PC', d_genero: 'Género', d_ano: 'Año', d_duracao: 'Duración',
      ord_longos: 'Más largos', ord_curtos: 'Más cortos', ord_menor: 'Menor tamaño', dur_20: 'Más de 20 h', dur_10: '10 a 20 h', dur_5: '5 a 10 h', dur_menos: 'Hasta 5 h', dur_sem: 'Sin duración',
      ordenar_por: 'Ordenar por', ord_az: 'Título (A-Z)', ord_za: 'Título (Z-A)', ord_autor: 'Autor (A-Z)', ord_recentes: 'Añadidos recientemente', ord_tamanho: 'Mayor tamaño',
      grupo_sem_data: 'Sin fecha', tam_1g: 'Más de 1 GB', tam_500: '500 MB a 1 GB', tam_100: '100 a 500 MB', tam_menos: 'Hasta 100 MB', barra_grupos: 'Ir a',
      aba_enviar: 'Enviar', aba_baixar: 'Descargar', opcoes: 'Más opciones', selecionar: 'Seleccionar',
      enviar_todos: 'Enviar todos', cancelar_todos: 'Cancelar todos', enviar_um: 'Enviar', cancelar: 'Cancelar',
      pronto: 'Listo para enviar', selecionados_n: '{n} seleccionado(s)', toque_escolher: 'Toca los audiolibros para elegirlos',
      baixar_selecionados: 'Descargar seleccionados', nada_selecionado: 'Elige al menos un audiolibro.',
      pc: 'Conectado a {pc}',
      enviar_titulo: 'Enviar al PC',
      enviar_sub: 'Los audiolibros entran directo en la biblioteca del Player del ordenador.',
      enviar_botao: 'Elegir audiolibros',
      enviar_dica: 'Puedes elegir varios a la vez.',
      baixar_titulo: 'Descargar del PC',
      baixar_sub: 'Los audiolibros de la biblioteca del ordenador, para escuchar en el móvil.',
      baixar_resumo_um: '1 audiolibro en el ordenador', baixar_resumo_muitos: '{n} audiolibros en el ordenador',
      busca: 'Buscar en la biblioteca',
      limpar_busca: 'Borrar búsqueda',
      voltar: 'Volver',
      baixar: 'Descargar {titulo}',
      baixar_todos: 'Descargar todos', baixar_todos_n: 'Descargar {n}',
      baixando_todos: 'Descargando {i} de {n}…',
      contagem_um: '1 audiolibro', contagem_muitos: '{n} audiolibros', contagem_filtro: '{n} de {total} audiolibros',
      vazio: 'Todavía no hay audiolibros con archivo en el ordenador.',
      nada_achado: 'No se encontró nada.',
      filtros: 'Filtros', filtrar: 'Filtrar',
      filtro_genero: 'Géneros', filtro_idioma: 'Idioma', filtro_formato: 'Formato', filtro_ordem: 'Ordenar por',
      ordem_titulo: 'Título', ordem_autor: 'Autor', ordem_recentes: 'Añadidos recientemente', ordem_tamanho: 'Tamaño',
      filtro_resultado: '{n} audiolibro(s)', filtro_limpar: 'Borrar', filtro_aplicar: 'Aplicar',
      enviando: 'Enviando… {p}%', na_fila: 'En espera',
      enviado: 'Enviado. Ya está en la biblioteca del ordenador.',
      erro_formato: 'Este archivo no es un audiolibro.',
      erro_grande: 'Archivo demasiado grande.',
      erro_app: 'El Player del ordenador está cerrado.',
      erro_disco: 'El ordenador no tiene espacio.',
      erro_rede: 'Se cortó la conexión. Comprueba que el móvil y el ordenador estén en la misma Wi-Fi e inténtalo de nuevo.',
      erro_acesso: 'El acceso se cerró en el ordenador. Vuelve a escanear el código QR.',
      erro_lista: 'No se pudo conectar con el ordenador. ¿Está encendido y con el Player abierto?',
      tentar: 'Reintentar',
      dica_ios: 'En el iPhone, las descargas van a la app Archivos › Descargas. En el Player, toca Añadir y elige el archivo.',
      dica_android: 'En Android, las descargas van a la carpeta Descargas. En el Player, toca Añadir y elige el archivo.',
    },
    ru: {
      dica_geral: 'Скачанный файл попадает в папку загрузок устройства (на iPhone — Файлы › Загрузки). В Player нажмите «Добавить» и выберите файл оттуда.',
      atualizar: 'Обновить', atualizada: 'Список обновлён',
      d_sinopse_de: 'Описание {t}',
      d_sinopse: 'Описание', d_ler_sinopse: 'Читать полностью', d_menos: 'Свернуть', d_capitulos: 'Главы', d_narrado: 'Читает', d_info: 'Информация', d_idioma: 'Язык', d_formato: 'Формат', d_tamanho: 'Размер', d_adicionado: 'Добавлено', d_baixar: 'Скачать', d_baixado: 'Скачано', d_carregando: 'Загрузка…', d_erro: 'Не удалось открыть эту аудиокнигу.', d_voltar: 'Скачать с ПК', d_genero: 'Жанр', d_ano: 'Год', d_duracao: 'Длительность',
      ord_longos: 'Самые длинные', ord_curtos: 'Самые короткие', ord_menor: 'Самые маленькие', dur_20: 'Больше 20 ч', dur_10: 'От 10 до 20 ч', dur_5: 'От 5 до 10 ч', dur_menos: 'До 5 ч', dur_sem: 'Без длительности',
      ordenar_por: 'Сортировка по', ord_az: 'Название (А-Я)', ord_za: 'Название (Я-А)', ord_autor: 'Автор (А-Я)', ord_recentes: 'Недавно добавленные', ord_tamanho: 'Самые большие',
      grupo_sem_data: 'Без даты', tam_1g: 'Больше 1 ГБ', tam_500: 'От 500 МБ до 1 ГБ', tam_100: 'От 100 до 500 МБ', tam_menos: 'До 100 МБ', barra_grupos: 'Перейти к',
      aba_enviar: 'Отправить', aba_baixar: 'Скачать', opcoes: 'Другие действия', selecionar: 'Выбрать',
      enviar_todos: 'Отправить все', cancelar_todos: 'Отменить все', enviar_um: 'Отправить', cancelar: 'Отменить',
      pronto: 'Готово к отправке', selecionados_n: 'Выбрано: {n}', toque_escolher: 'Нажмите на аудиокниги, чтобы выбрать',
      baixar_selecionados: 'Скачать выбранные', nada_selecionado: 'Выберите хотя бы одну аудиокнигу.',
      pc: 'Подключено к {pc}',
      enviar_titulo: 'Отправить на ПК',
      enviar_sub: 'Аудиокниги попадут прямо в библиотеку Player на компьютере.',
      enviar_botao: 'Выбрать аудиокниги',
      enviar_dica: 'Можно выбрать сразу несколько.',
      baixar_titulo: 'Скачать с ПК',
      baixar_sub: 'Аудиокниги из библиотеки компьютера, чтобы слушать на телефоне.',
      baixar_resumo_um: '1 аудиокнига на компьютере', baixar_resumo_muitos: 'Аудиокниг на компьютере: {n}',
      busca: 'Поиск в библиотеке',
      limpar_busca: 'Очистить поиск',
      voltar: 'Назад',
      baixar: 'Скачать {titulo}',
      baixar_todos: 'Скачать все', baixar_todos_n: 'Скачать {n}',
      baixando_todos: 'Скачивание {i} из {n}…',
      contagem_um: '1 аудиокнига', contagem_muitos: 'Аудиокниг: {n}', contagem_filtro: '{n} из {total}',
      vazio: 'На компьютере пока нет аудиокниг с файлом.',
      nada_achado: 'Ничего не найдено.',
      filtros: 'Фильтры', filtrar: 'Фильтр',
      filtro_genero: 'Жанры', filtro_idioma: 'Язык', filtro_formato: 'Формат', filtro_ordem: 'Сортировка',
      ordem_titulo: 'Название', ordem_autor: 'Автор', ordem_recentes: 'Недавно добавленные', ordem_tamanho: 'Размер',
      filtro_resultado: 'Найдено: {n}', filtro_limpar: 'Сбросить', filtro_aplicar: 'Применить',
      enviando: 'Отправка… {p}%', na_fila: 'В очереди',
      enviado: 'Отправлено. Книга уже в библиотеке компьютера.',
      erro_formato: 'Этот файл не аудиокнига.',
      erro_grande: 'Файл слишком большой.',
      erro_app: 'Player на компьютере закрыт.',
      erro_disco: 'На компьютере нет места.',
      erro_rede: 'Соединение прервалось. Проверьте, что телефон и компьютер в одной сети Wi-Fi, и попробуйте снова.',
      erro_acesso: 'Доступ закрыт на компьютере. Отсканируйте QR-код снова.',
      erro_lista: 'Не удалось связаться с компьютером. Он включён и Player открыт?',
      tentar: 'Повторить',
      dica_ios: 'На iPhone загрузки попадают в приложение «Файлы» › «Загрузки». В Player нажмите «Добавить» и выберите файл.',
      dica_android: 'На Android загрузки попадают в папку «Загрузки». В Player нажмите «Добавить» и выберите файл.',
    },
    ar: {
      dica_geral: 'يذهب الملف المُنزَّل إلى مجلد التنزيلات في الجهاز (على iPhone: الملفات › التنزيلات). في Player، اضغط إضافة واختر الملف من هناك.',
      atualizar: 'تحديث', atualizada: 'تم تحديث القائمة',
      d_sinopse_de: 'ملخص {t}',
      d_sinopse: 'الملخص', d_ler_sinopse: 'قراءة الملخص كاملًا', d_menos: 'عرض أقل', d_capitulos: 'الفصول', d_narrado: 'بصوت', d_info: 'معلومات', d_idioma: 'اللغة', d_formato: 'الصيغة', d_tamanho: 'الحجم', d_adicionado: 'أُضيف في', d_baixar: 'تنزيل', d_baixado: 'تم التنزيل', d_carregando: 'جارٍ التحميل…', d_erro: 'تعذّر فتح هذا الكتاب الصوتي.', d_voltar: 'التنزيل من الحاسوب', d_genero: 'النوع', d_ano: 'السنة', d_duracao: 'المدة',
      ord_longos: 'الأطول', ord_curtos: 'الأقصر', ord_menor: 'الأصغر حجمًا', dur_20: 'أكثر من 20 ساعة', dur_10: 'من 10 إلى 20 ساعة', dur_5: 'من 5 إلى 10 ساعات', dur_menos: 'حتى 5 ساعات', dur_sem: 'بدون مدة',
      ordenar_por: 'ترتيب حسب', ord_az: 'العنوان (أ - ي)', ord_za: 'العنوان (ي - أ)', ord_autor: 'المؤلف (أ - ي)', ord_recentes: 'المضافة حديثًا', ord_tamanho: 'الأكبر حجمًا',
      grupo_sem_data: 'بدون تاريخ', tam_1g: 'أكثر من 1 غيغابايت', tam_500: 'من 500 ميغابايت إلى 1 غيغابايت', tam_100: 'من 100 إلى 500 ميغابايت', tam_menos: 'حتى 100 ميغابايت', barra_grupos: 'انتقل إلى',
      aba_enviar: 'إرسال', aba_baixar: 'تنزيل', opcoes: 'خيارات أخرى', selecionar: 'تحديد',
      enviar_todos: 'إرسال الكل', cancelar_todos: 'إلغاء الكل', enviar_um: 'إرسال', cancelar: 'إلغاء',
      pronto: 'جاهز للإرسال', selecionados_n: 'تم تحديد {n}', toque_escolher: 'اضغط على الكتب الصوتية لاختيارها',
      baixar_selecionados: 'تنزيل المحدد', nada_selecionado: 'اختر كتابًا صوتيًا واحدًا على الأقل.',
      pc: 'متصل بـ {pc}',
      enviar_titulo: 'إرسال إلى الكمبيوتر',
      enviar_sub: 'تدخل الكتب الصوتية مباشرة إلى مكتبة Player على الكمبيوتر.',
      enviar_botao: 'اختيار كتب صوتية',
      enviar_dica: 'يمكنك اختيار عدة ملفات مرة واحدة.',
      baixar_titulo: 'تنزيل من الكمبيوتر',
      baixar_sub: 'الكتب الصوتية في مكتبة الكمبيوتر، للاستماع على الهاتف.',
      baixar_resumo_um: 'كتاب صوتي واحد على الكمبيوتر', baixar_resumo_muitos: '{n} كتب صوتية على الكمبيوتر',
      busca: 'البحث في المكتبة',
      limpar_busca: 'مسح البحث',
      voltar: 'رجوع',
      baixar: 'تنزيل {titulo}',
      baixar_todos: 'تنزيل الكل', baixar_todos_n: 'تنزيل {n}',
      baixando_todos: 'جارٍ تنزيل {i} من {n}…',
      contagem_um: 'كتاب صوتي واحد', contagem_muitos: '{n} كتب صوتية', contagem_filtro: '{n} من {total}',
      vazio: 'لا توجد بعد كتب صوتية بملف على الكمبيوتر.',
      nada_achado: 'لم يتم العثور على شيء.',
      filtros: 'عوامل التصفية', filtrar: 'تصفية',
      filtro_genero: 'الأنواع', filtro_idioma: 'اللغة', filtro_formato: 'الصيغة', filtro_ordem: 'الترتيب حسب',
      ordem_titulo: 'العنوان', ordem_autor: 'المؤلف', ordem_recentes: 'المضافة حديثًا', ordem_tamanho: 'الحجم',
      filtro_resultado: '{n} كتاب', filtro_limpar: 'مسح', filtro_aplicar: 'تطبيق',
      enviando: 'جارٍ الإرسال… {p}%', na_fila: 'في الانتظار',
      enviado: 'تم الإرسال. أصبح في مكتبة الكمبيوتر.',
      erro_formato: 'هذا الملف ليس كتابًا صوتيًا.',
      erro_grande: 'الملف كبير جدًا.',
      erro_app: 'تطبيق Player على الكمبيوتر مغلق.',
      erro_disco: 'لا توجد مساحة كافية على الكمبيوتر.',
      erro_rede: 'انقطع الاتصال. تأكد أن الهاتف والكمبيوتر على نفس شبكة Wi-Fi وحاول مجددًا.',
      erro_acesso: 'تم إنهاء الوصول من الكمبيوتر. امسح رمز QR مرة أخرى.',
      erro_lista: 'تعذر الاتصال بالكمبيوتر. هل هو يعمل وتطبيق Player مفتوح؟',
      tentar: 'إعادة المحاولة',
      dica_ios: 'على iPhone، تذهب التنزيلات إلى تطبيق الملفات › التنزيلات. في Player، اضغط إضافة واختر الملف.',
      dica_android: 'على Android، تذهب التنزيلات إلى مجلد التنزيلات. في Player، اضغط إضافة واختر الملف.',
    },
  };

  // O idioma escolhido no Player do computador (o servidor o põe na página); sem ele, o do celular
  var idioma = (document.documentElement.getAttribute('data-idioma-app') ? document.documentElement.lang : navigator.language || 'en').slice(0, 2).toLowerCase();
  if (!TEXTOS[idioma]) idioma = 'en';
  var T = TEXTOS[idioma];
  document.documentElement.lang = idioma;
  if (idioma === 'ar') document.documentElement.dir = 'rtl';
  function t(chave, vars) {
    var s = T[chave] || TEXTOS.en[chave] || chave;
    for (var k in vars || {}) s = s.split('{' + k + '}').join(vars[k]);
    return s;
  }
  function el(id) { return document.getElementById(id); }
  function criar(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  }
  // Ícones (traço no estilo Lucide, os mesmos do app), criados por código porque a página não carrega bibliotecas
  var ICONES = {
    baixar: ['M12 15V3', 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'm7 10 5 5 5-5'],
    enviar: ['M12 3v12', 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'm17 8-5-5-5 5'],
    voltar: ['m15 18-6-6 6-6'],
    seta: ['m9 18 6-6-6-6'],
    lupa: ['m21 21-4.34-4.34', 'M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16'],
    x: ['M18 6 6 18', 'm6 6 12 12'],
    filtro: ['M3 6h18', 'M7 12h10', 'M10 18h4'],
    tentar: ['M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8', 'M21 3v5h-5', 'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16', 'M8 16H3v5'],
    feito: ['M20 6 9 17l-5-5'],
    check: ['M20 6 9 17l-5-5'],
    mais: ['M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2', 'M19 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2', 'M5 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2'],
    marcar: ['M21.801 10A10 10 0 1 1 17 3.335', 'm9 11 3 3L22 4'],
    ordenar: ['m21 16-4 4-4-4', 'M17 20V4', 'm3 8 4-4 4 4', 'M7 4v16'],
    az: ['m3 16 4 4 4-4', 'M7 20V4', 'M20 8h-5', 'M15 10V6.5a2.5 2.5 0 0 1 5 0V10', 'M15 14h5l-5 6h5'],
    za: ['m3 8 4-4 4 4', 'M7 4v16', 'M20 8h-5', 'M15 10V6.5a2.5 2.5 0 0 1 5 0V10', 'M15 14h5l-5 6h5'],
    pessoa: ['M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2', 'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8'],
    calendario: ['M8 2v4', 'M16 2v4', 'M3 10h18', 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2'],
    cronometro: ['M10 2h4', 'm12 14 3-3', 'M12 6a8 8 0 1 0 0 16 8 8 0 0 0 0-16'],
    relogio: ['M12 6v6l4 2', 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20'],
    disco: ['M21 12a9 3 0 0 1-18 0', 'M3 5v14a9 3 0 0 0 18 0V5', 'M12 2a9 3 0 1 0 0 6 9 3 0 0 0 0-6'],
    // Monitor com seta para cima (enviar para o PC) e para baixo (baixar do PC): monitor-up / monitor-down do lucide
    pcEnviar: ['m9 10 3-3 3 3', 'M12 13V7', 'M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2', 'M12 17v4', 'M8 21h8'],
    pcBaixar: ['M12 13V7', 'm15 10-3 3-3-3', 'M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2', 'M12 17v4', 'M8 21h8'],
    // Ícones das informações do audiobook (os mesmos do Player: lucide)
    fone: ['M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3'],
    tipo: ['M4 7V4h16v3', 'M9 20h6', 'M12 4v16'],
    globo: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20', 'M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20', 'M2 12h20'],
    listaMusica: ['M21 15V6', 'M18.5 18a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z', 'M12 12H3', 'M16 6H3', 'M12 18H3'],
    arquivoAudio: ['M17.5 22h.5a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3', 'M14 2v4a2 2 0 0 0 2 2h4', 'M2 19a2 2 0 1 1 4 0v1a2 2 0 1 1-4 0v-4a6 6 0 0 1 12 0v4a2 2 0 1 1-4 0v-1a2 2 0 1 1 4 0'],
    calendarioMais: ['M8 2v4', 'M16 2v4', 'M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8', 'M3 10h18', 'M16 19h6', 'M19 16v6'],
    musica: ['M9 18V5l12-2v13', 'M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6', 'M18 13a3 3 0 1 0 0 6 3 3 0 0 0 0-6'],
  };
  var ESPELHA = { voltar: 1, seta: 1 };
  function icone(nome) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'icone' + (ESPELHA[nome] ? ' espelha' : ''));
    (ICONES[nome] || []).forEach(function (d) {
      var p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    });
    return svg;
  }
  function comIcone(elemento, nome, texto) {
    elemento.textContent = '';
    elemento.appendChild(icone(nome));
    if (texto) elemento.appendChild(criar('span', '', texto));
    return elemento;
  }
  function tamanho(bytes) {
    if (bytes >= 1024 * 1024 * 1024) return (bytes / 1024 / 1024 / 1024).toFixed(1) + ' GB';
    if (bytes >= 1024 * 1024) return Math.round(bytes / 1024 / 1024) + ' MB';
    return Math.max(1, Math.round(bytes / 1024)) + ' KB';
  }

  // Textos e ícones fixos
  Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (e) { e.textContent = t(e.getAttribute('data-t')); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-icone]'), function (e) { e.appendChild(icone(e.getAttribute('data-icone'))); });
  el('folha-fechar').setAttribute('aria-label', t('voltar'));
  [['filtrar', 'filtrar'], ['opcoes', 'opcoes'], ['enviar-todos', 'enviar_todos'], ['cancelar-todos', 'cancelar_todos'], ['sel-baixar', 'baixar_selecionados'], ['sel-cancelar', 'cancelar']].forEach(function (b) {
    el(b[0]).setAttribute('aria-label', t(b[1])); el(b[0]).title = t(b[1]);
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-aba]'), function (b) { b.setAttribute('aria-label', t('aba_' + b.getAttribute('data-aba'))); });
  el('limpar').setAttribute('aria-label', t('limpar_busca'));
  el('busca').placeholder = t('busca');
  comIcone(el('folha-limpar'), 'x', t('filtro_limpar'));
  comIcone(el('folha-aplicar'), 'check', t('filtro_aplicar'));
  var iPhone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  // Onde o arquivo baixado vai parar: o texto do iPhone/iPad, o do Android, ou um que vale para os dois
  var android = /Android/i.test(navigator.userAgent);
  el('dica').textContent = t(iPhone ? 'dica_ios' : android ? 'dica_android' : 'dica_geral');

  // O Safari não desfoca o que é desenhado no canvas (ctx.filter): lá o desfoque é feito de outro jeito
  var canvasDesfoca = (function () {
    try { var c = document.createElement('canvas').getContext('2d'); c.filter = 'blur(2px)'; return c.filter === 'blur(2px)'; } catch (e) { return false; }
  })();

  // ----- Luz do Enviar: a mesma "luz do Estúdio" do BookStudio (src/components/StudioGlow.tsx e lib/orbCanvas.ts) -----
  // As cores em movimento, com a borda sumindo no fundo num contorno que muda de forma o tempo todo. Sem envios ocupa a
  // tela (com 16 px de margem); com envios sobe e vira uma faixa no topo. Tudo numa tela pequena (1/5), ampliada.
  var luz = (function () {
    var S = 1 / 5, INSET = 88, SWING = 40, BLUR = 22, FRAMES = 6, DUR = 22, MOLA = { k: 320, c: 34 };
    var ORBS = [
      { cor: '--orb-claro', top: -0.3, left: -0.15, w: 0.7, x: [-0.06, 0.22, -0.1, -0.06], y: [-0.08, 0.18, -0.12, -0.08], scale: [1, 1.25, 0.95, 1], dur: 18 },
      { cor: '--orb-escuro', top: -0.2, right: -0.18, w: 0.62, x: [0.1, -0.2, 0.12, 0.1], y: [0.06, -0.14, 0.14, 0.06], scale: [1.1, 0.9, 1.2, 1.1], dur: 22 },
      { cor: '--orb-roxo', bottom: -0.35, left: 0.18, w: 0.66, x: [-0.08, 0.18, -0.16, -0.08], y: [0.1, -0.12, 0.06, 0.1], scale: [1, 1.18, 0.92, 1], dur: 26 },
      { cor: '--orb-medio', top: 0.1, left: 0.38, w: 0.48, x: [0, -0.18, 0.14, 0], y: [-0.06, 0.12, -0.1, -0.06], scale: [1, 0.9, 1.15, 1], dur: 24 },
      // A mancha neutra (preta no escuro, branca no claro) fica no meio das cores
      { cor: '--orb-preto', top: 0.27, left: 0.27, w: 0.46, x: [0.06, -0.12, 0.1, 0.06], y: [0.08, -0.1, 0.04, 0.08], scale: [1, 1.12, 0.94, 1], dur: 30 },
      { cor: '--orb-lilas', top: 0.45, left: -0.2, w: 0.5, x: [0.04, 0.16, -0.08, 0.04], y: [0, -0.14, 0.1, 0], scale: [1, 1.1, 0.9, 1], dur: 28 },
    ];
    var ALPHA = 0.38, ORB_BLUR = 90;
    var PARADAS = [-2.4, -1.6, -1.1, -0.7, -0.35, 0, 0.35, 0.7, 1.1, 1.6, 2.4];
    var QUEDA = [0.992, 0.945, 0.864, 0.758, 0.637, 0.5, 0.363, 0.242, 0.136, 0.055, 0];
    function suave(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(2 - 2 * t, 2) / 2; }
    var leitor = null;
    function rgba(cor) {
      if (!leitor) { var c0 = document.createElement('canvas'); c0.width = c0.height = 1; leitor = c0.getContext('2d', { willReadFrequently: true }); }
      leitor.clearRect(0, 0, 1, 1); leitor.fillStyle = cor; leitor.fillRect(0, 0, 1, 1);
      var d = leitor.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2], d[3] / 255];
    }
    var PONTOS = 16;
    var FORMAS = (function () {
      var seed = 20251214;
      function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
      var out = [];
      for (var f = 0; f < FRAMES; f++) {
        var d = [], k = [];
        for (var j = 0; j < PONTOS; j++) d.push(rnd() * 2 - 1);
        for (var j2 = 0; j2 < PONTOS; j2++) k.push(0.2 + rnd() * 0.08); // curvas mais cheias: sem bicos
        out.push({ d: d, k: k });
      }
      return out;
    })();
    function contorno(ctx, w, h, t) {
      var p = ((t / DUR) % 1) * FRAMES, i = Math.floor(p) % FRAMES, u = p - Math.floor(p), f = u * u * (3 - 2 * u);
      var A = FORMAS[i], B = FORMAS[(i + 1) % FRAMES];
      // No celular a área é estreita: o recuo e o balanço do contorno diminuem com a largura, para a luz ocupar a tela
      // O recuo e o balanço acompanham o tamanho do bloco: as bordas e os cantos se deformam bem (forma viva, quase redonda)
      var lado0 = Math.min(w, h), IN = Math.min(INSET, lado0 * 0.17), SW = Math.min(SWING * 1.2, lado0 * 0.1);
      var L = IN, R = w - IN, T = IN, G = h - IN, pts = [];
      function lado(x0, y0, x1, y1, nx, ny, n) {
        for (var j = 0; j < n; j++) {
          var x = x0 + ((x1 - x0) * j) / n, y = y0 + ((y1 - y0) * j) / n, canto = j === 0, q = pts.length;
          // Os cantos sempre se recolhem (nunca saem como uma ponta): as quinas ficam arredondadas e fluidas
          var desloca = function (v) { return canto ? -(Math.abs(v) * 0.6 + 1.1) * SW : v * SW; };
          var d = desloca(A.d[q]) * (1 - f) + desloca(B.d[q]) * f;
          pts.push([x + d * (canto ? (x < w / 2 ? -0.7071 : 0.7071) : nx), y + d * (canto ? (y < h / 2 ? -0.7071 : 0.7071) : ny)]);
        }
      }
      lado(L, T, R, T, 0, -1, 5); lado(R, T, R, G, 1, 0, 3); lado(R, G, L, G, 0, 1, 5); lado(L, G, L, T, -1, 0, 3);
      var n = pts.length;
      function em(j) { return pts[(j + n) % n]; }
      ctx.beginPath(); ctx.moveTo(pts[0][0] * S, pts[0][1] * S);
      for (var j = 0; j < n; j++) {
        var a = em(j - 1), b = em(j), c = em(j + 1), e = em(j + 2), k = A.k[j] * (1 - f) + B.k[j] * f;
        ctx.bezierCurveTo((b[0] + (c[0] - a[0]) * k) * S, (b[1] + (c[1] - a[1]) * k) * S, (c[0] - (e[0] - b[0]) * k) * S, (c[1] - (e[1] - b[1]) * k) * S, c[0] * S, c[1] * S);
      }
      ctx.closePath();
    }
    function desenharOrbs(ctx, cores, w, h, t) {
      ORBS.forEach(function (o, idx) {
        var n = o.x.length - 1, p = ((t / o.dur) % 1) * n, i = Math.min(n - 1, Math.floor(p)), f = suave(p - i);
        function em(v) { return v[i] + (v[i + 1] - v[i]) * f; }
        // Tamanho pelo lado maior: no celular (área estreita e alta) as manchas cobrem a altura, como no Estúdio
        var lado = o.w * Math.max(w, h), esc = em(o.scale);
        var x = (o.left !== undefined ? o.left * w : w - (o.right || 0) * w - lado) + lado / 2 + em(o.x) * lado;
        var y = (o.top !== undefined ? o.top * h : h - (o.bottom || 0) * h - lado) + lado / 2 + em(o.y) * lado;
        // O desfoque acompanha a largura (90 px numa área de ~1000 px no Estúdio): no celular as cores ficam tão vivas quanto lá
        var raio = (lado / 2) * esc, sigma = ORB_BLUR * Math.min(1, Math.max(0.35, w / 1000)) * esc, fora = raio + sigma * 2.4, c = cores[idx];
        var g = ctx.createRadialGradient(x * S, y * S, 0, x * S, y * S, fora * S);
        PARADAS.forEach(function (z, k) {
          var pos = (raio + z * sigma) / fora;
          if (pos >= 0) g.addColorStop(Math.min(1, pos), 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (c[3] * ALPHA * QUEDA[k]).toFixed(4) + ')');
        });
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w * S, h * S);
      });
    }
    var el = document.getElementById('luz'), ctx = el.getContext('2d');
    var reduz = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var ultimaMistura = 0;
    var cores = [], alvo = 0, cheia = 0, h = 0, v = 0, antes = 0, id = 0, ultimo = 0, transicao = true;
    function lerCores() { var cs = getComputedStyle(el); base = ORBS.map(function (o) { return rgba(cs.getPropertyValue(o.cor).trim() || '#000'); }); misturar(); }
    // Tinta: a luz toma a cor da capa de um item que está entrando (e depois volta aos azuis)
    var base = [], tinta = null, mistura = 0, misturaAlvo = 0;
    function misturar() {
      cores = base.map(function (c, i) {
        if (!tinta || mistura <= 0) return c;
        // A mancha "preta" continua escura; as outras viram tons da capa (um pouco mais clara ou mais funda)
        var alvoC = i === 4 ? [0, 0, 0, c[3]] : tinta.map(function (v, k) { return k < 3 ? Math.min(255, v * [1.15, 0.7, 1, 0.85, 1, 1.35][i]) : c[3]; });
        return c.map(function (v, k) { return v + (alvoC[k] - v) * mistura; });
      });
    }
    function tingir(cor) {
      if (cor) { tinta = rgba(cor); tinta[3] = 1; misturaAlvo = 1; } else misturaAlvo = 0;
      transicao = true; antes = performance.now();
      if (!id) id = requestAnimationFrame(passo);
    }
    function quadro(t) {
      var w = el.offsetWidth, H = el.offsetHeight;
      var cw = Math.max(1, Math.round(w * S)), ch = Math.max(1, Math.round(H * S));
      if (el.width !== cw) el.width = cw;
      if (el.height !== ch) el.height = ch;
      var agora = performance.now(), dt = Math.min(0.064, (agora - antes) / 1000); antes = agora;
      if (reduz) { h = alvo; v = 0; }
      for (; dt > 0; dt -= 0.004) { var p = Math.min(dt, 0.004); v += (-MOLA.k * (h - alvo) - MOLA.c * v) * p; h += v * p; }
      if (mistura !== misturaAlvo) {
        var passoM = (agora - (ultimaMistura || agora)) / 200;
        mistura = misturaAlvo > mistura ? Math.min(misturaAlvo, mistura + passoM) : Math.max(misturaAlvo, mistura - passoM);
        misturar();
      }
      ultimaMistura = agora;
      var mexendo = Math.abs(h - alvo) > 0.4 || Math.abs(v) > 4 || mistura !== misturaAlvo;
      if (!mexendo) { h = alvo; v = 0; }
      ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
      ctx.clearRect(0, 0, cw, ch);
      desenharOrbs(ctx, cores, w, h, t);
      var borda = Math.max(BLUR, w * 0.06);
      ctx.globalCompositeOperation = 'destination-in'; ctx.fillStyle = '#fff';
      if (canvasDesfoca) ctx.filter = 'blur(' + borda * S + 'px)';
      // Sem desfoque no canvas (Safari): a borda do contorno é suavizada pelo CSS na tela inteira (fica tão macia quanto)
      else if (!el._cssBlur || el._cssBlur !== Math.round(borda * 0.5)) { el._cssBlur = Math.round(borda * 0.5); el.style.filter = 'blur(' + el._cssBlur + 'px)'; }
      contorno(ctx, w, h, t); ctx.fill();
      return mexendo;
    }
    // Laço: 60 fps durante a subida/descida, 30 fps parado; some quando a tela Enviar não está à vista
    function passo(agora) {
      id = 0;
      var emTransicao = true;
      if (agora - ultimo >= 30 || transicao) { ultimo = agora; emTransicao = quadro(Date.now() / 1000); transicao = emTransicao; }
      var vivo = !reduz && !document.hidden && !el.closest('[hidden]');
      if (emTransicao || vivo) id = requestAnimationFrame(passo);
    }
    // Sem envios: a luz fica em volta do ícone e dos textos de carregar arquivo; com envios, sobe e vira a faixa do topo
    function medir() {
      var caixa = el.parentNode, tela = document.getElementById('tela-enviar');
      var telaTopo = tela.getBoundingClientRect().top;
      var telaCaixa = tela.getBoundingClientRect();
      var conteudo = document.querySelector('#zona > span').getBoundingClientRect();
      // Um bloco quase quadrado, centralizado no "Escolher audiobooks", com as bordas e os cantos se deformando
      var cx = conteudo.left + conteudo.width / 2 - telaCaixa.left, cy = conteudo.top + conteudo.height / 2 - telaTopo;
      var largMax = telaCaixa.width - 16, larg, alt;
      if (tela.classList.contains('com-envios')) {
        // Com itens na lista: menor, em volta da faixa de escolher arquivos
        larg = Math.min(largMax, conteudo.width + 170);
        alt = Math.round(conteudo.height + 150);
      } else {
        larg = alt = Math.round(Math.min(largMax, Math.max(conteudo.width, conteudo.height) + 190));
      }
      larg = Math.round(larg);
      caixa.style.left = Math.round(Math.max(8, Math.min(telaCaixa.width - 8 - larg, cx - larg / 2))) + 'px';
      caixa.style.width = larg + 'px';
      caixa.style.top = Math.round(Math.max(8, cy - alt / 2)) + 'px';
      cheia = alvo = alt;
      el.style.height = cheia + 'px';
      if (!h) h = alvo;
    }
    function acordar() {
      medir();
      lerCores();
      transicao = true;
      antes = performance.now();
      if (!id) id = requestAnimationFrame(passo);
    }
    window.addEventListener('resize', acordar);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) acordar(); });
    if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', acordar);
    return { acordar: acordar, tingir: tingir };
  })();

  // ----- Toque nos botões (tapBounce do app): encolhe em 80 ms ao encostar e volta com a mola "release" -----
  (function () {
    var SELETOR = 'button, [role="button"], a.baixar-capa, label.escolher, .livro';
    var EXCLUI = '.opcao-menu, [role="tab"], [role="tablist"], input';
    var EASE = 'cubic-bezier(0.2, 0, 0, 1)';
    var SOLTA = 'scale 750ms linear(0, 0.067, 0.235, 0.46, 0.698, 0.917, 1.092, 1.213, 1.277, 1.29, 1.263, 1.209, 1.142, 1.073, 1.012, 0.964, 0.933, 0.918, 0.917, 0.926, 0.943, 0.963, 0.983, 1, 1.013, 1.021, 1.024, 1.024, 1.02, 1.015, 1.009, 1.004, 0.999, 0.996, 0.994, 0.993, 0.993, 0.994, 0.996, 0.998, 1), opacity 200ms ' + EASE;
    var APERTA = 'scale 80ms ' + EASE + ', opacity 80ms ' + EASE;
    var atual = null, quando = 0;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    function escala(e) {
      var r = e.getBoundingClientRect();
      if (!r.width || !r.height) return 1;
      if (e.matches('.livro')) return 0.97;
      if (r.width > 520 || r.height > 220) return 1;
      if (r.width <= 60 && r.height <= 60) return 0.88;
      return r.width > 260 || r.height > 96 ? 0.97 : 0.96;
    }
    function solta() {
      var e = atual; atual = null;
      if (!e) return;
      var espera = 80 - (performance.now() - quando);
      setTimeout(function () {
        e.style.transition = SOLTA; e.style.scale = ''; e.style.opacity = '';
        setTimeout(function () { if (atual !== e) e.style.transition = ''; }, 770);
      }, Math.max(0, espera));
    }
    document.addEventListener('pointerdown', function (ev) {
      if (ev.button !== 0) return;
      var e = ev.target.closest && ev.target.closest(SELETOR);
      if (!e || e.closest(EXCLUI) || e.disabled) return;
      if (e.matches('.livro') && !document.body.classList.contains('selecionando')) return;
      var k = escala(e);
      if (k === 1) return;
      solta();
      atual = e; quando = performance.now();
      e.style.transition = APERTA; e.style.scale = String(k);
      var c = getComputedStyle(e);
      if (c.backgroundImage === 'none' && /(rgba\(.*, 0\)|transparent)/.test(c.backgroundColor)) e.style.opacity = e.closest('.cab') ? '0.6' : '0.7';
    }, { capture: true, passive: true });
    document.addEventListener('pointermove', function (ev) {
      if (!atual) return;
      var r = atual.getBoundingClientRect();
      if (ev.clientX < r.left - 24 || ev.clientX > r.right + 24 || ev.clientY < r.top - 24 || ev.clientY > r.bottom + 24) solta();
    }, { capture: true, passive: true });
    ['pointerup', 'pointercancel'].forEach(function (n) { document.addEventListener(n, solta, { capture: true, passive: true }); });
  })();

  // ----- Abas (Enviar e Baixar), como as telas de Início e Biblioteca do app -----
  var TELAS = { enviar: el('tela-enviar'), baixar: el('tela-baixar') };
  var atual = '';
  var abas = el('abas');
  var rolagens = { enviar: 0, baixar: 0 };
  function mostrar(nome) {
    if (!TELAS[nome]) nome = 'enviar';
    if (nome === atual) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (atual) rolagens[atual] = window.scrollY;
    fecharMenu(true);
    Object.keys(TELAS).forEach(function (k) { TELAS[k].hidden = k !== nome; });
    var tela = TELAS[nome];
    tela.style.animation = 'none'; void tela.offsetWidth; tela.style.animation = '';
    // Botões do cabeçalho surgem crescendo com mola (HEADER_SWAP)
    Array.prototype.forEach.call(tela.querySelectorAll('.cab-acoes:not([hidden]) > *:not(.menu-fundo):not(.menu-pop)'), function (b) {
      b.classList.remove('surge'); void b.offsetWidth; b.classList.add('surge');
    });
    abas.setAttribute('data-ativa', nome);
    Array.prototype.forEach.call(abas.querySelectorAll('[data-aba]'), function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-aba') === nome)); });
    if (nome === 'enviar') { luz.acordar(); if (typeof fundos !== 'undefined') fundos.acordar(); }
    atual = nome;
    if (typeof barraGrupos !== 'undefined' && barraGrupos) barraGrupos.mostrar();
    history.replaceState(null, '', '#' + nome);
    congelaAte = Date.now() + 400;
    window.scrollTo(0, rolagens[nome] || 0);
    ultimoY = window.scrollY;
    aoRolar();
  }
  // Tocar ou arrastar pela barra (como no app): o destaque segue o dedo; além da primeira ou da última aba ele estica um
  // pouco e resiste; ao soltar, abre a aba sob o dedo e o ícone dá um pulinho
  (function () {
    var apertando = false;
    var pilula = el('abas-pilula').firstElementChild;
    var NOMES = ['enviar', 'baixar'];
    var rtl = document.documentElement.dir === 'rtl';
    function indice(x) {
      var r = abas.getBoundingClientRect();
      var rel = (x - r.left - 4) / Math.max(1, r.width - 8);
      var i = Math.max(0, Math.min(1, Math.floor(rel * 2)));
      return rtl ? 1 - i : i;
    }
    function seguir(x) {
      var i = indice(x);
      abas.setAttribute('data-ativa', NOMES[i]);
      Array.prototype.forEach.call(abas.querySelectorAll('[data-aba]'), function (b) { b.classList.toggle('sob', b.getAttribute('data-aba') === NOMES[i]); });
      var r = abas.getBoundingClientRect();
      var meio = (r.width - 8) / 2 / 2;
      var primeiro = r.left + 4 + meio, ultimo = r.right - 4 - meio;
      var alem = x < primeiro ? x - primeiro : x > ultimo ? x - ultimo : 0;
      var estica = Math.sign(alem) * 14 * (1 - Math.exp(-Math.abs(alem) / 60));
      pilula.style.setProperty('--estica', estica.toFixed(2) + 'px');
      pilula.style.setProperty('--sx', (1.16 + Math.abs(estica) / 70).toFixed(3));
      pilula.style.setProperty('--sy', (1.3 - Math.abs(estica) / 100).toFixed(3));
    }
    function soltar() {
      apertando = false;
      abas.classList.remove('apertada');
      pilula.style.setProperty('--estica', '0px');
      pilula.style.setProperty('--sx', '1');
      pilula.style.setProperty('--sy', '1');
    }
    abas.addEventListener('pointerdown', function (e) {
      abas.classList.remove('encolhida');
      apertando = true;
      if (abas.setPointerCapture) abas.setPointerCapture(e.pointerId);
      abas.classList.add('apertada');
      seguir(e.clientX);
    });
    abas.addEventListener('pointermove', function (e) { if (apertando) seguir(e.clientX); });
    abas.addEventListener('pointerup', function (e) {
      if (!apertando) return;
      var nome = NOMES[indice(e.clientX)];
      soltar();
      var b = abas.querySelector('[data-aba="' + nome + '"]');
      b.classList.remove('pula'); void b.offsetWidth; b.classList.add('pula');
      mostrar(nome);
      abas.setAttribute('data-ativa', nome);
    });
    abas.addEventListener('pointercancel', function () { if (!apertando) return; soltar(); abas.setAttribute('data-ativa', atual); });
    abas.addEventListener('click', function (e) { if (e.detail === 0 && e.target.closest('[data-aba]')) mostrar(e.target.closest('[data-aba]').getAttribute('data-aba')); });
  })();

  // ----- Rolagem: título grande que sai da tela vai para o cabeçalho, desfoque do topo e barra encolhendo -----
  var ultimoY = 0, congelaAte = 0;
  function aoRolar() {
    var y = window.scrollY;
    el('topo-desfoque').style.setProperty('--desfoque', String(Math.min(1, Math.max(0, y / 28))));
    var tela = TELAS[atual];
    if (tela) {
      var h1 = tela.querySelector('.titulo-tela');
      var topo = parseFloat(getComputedStyle(tela.querySelector('.cab-linha')).paddingTop) || 20;
      var passou = h1.getBoundingClientRect().bottom < topo + 44;
      var cab = tela.querySelector('.cab');
      var tituloCab = cab.querySelector('.cab-titulo');
      if (cab.classList.contains('recolhido') && !passou) {
        tituloCab.classList.add('saindo');
        setTimeout(function () { if (!cab.classList.contains('recolhido')) tituloCab.classList.remove('saindo'); }, 200);
      } else if (passou) tituloCab.classList.remove('saindo');
      cab.classList.toggle('recolhido', passou);
    }
    // Como no app: rolar para baixo encolhe a barra; ela só volta sozinha ao chegar ao topo (ou ao ser tocada).
    // Só a rolagem do usuário mexe nela: não a da troca de abas, nem saltos
    var congelada = Date.now() < congelaAte || Math.abs(y - ultimoY) > 240;
    if (!congelada) {
      if (y < 8) abas.classList.remove('encolhida');
      else if (y > ultimoY) abas.classList.add('encolhida');
    }
    ultimoY = y;
  }
  window.addEventListener('scroll', aoRolar, { passive: true });

  // ----- Opções: a pílula encolhe numa bola só com os três pontinhos e o menu nasce dela (MobileHeaderActions) -----
  var menuAberto = false, timerBola = 0;
  var pilula = el('pilula'), menu = el('menu'), menuFundo = el('menu-fundo');
  function opcaoMenu(nomeIcone, texto, acao) {
    var b = criar('button', 'opcao-menu');
    b.type = 'button';
    b.setAttribute('role', 'menuitem');
    b.appendChild(icone(nomeIcone));
    b.appendChild(criar('span', '', texto));
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      // Sem ação: abre o painel de ordenar dentro do mesmo menu (como o pop-up Ordenar do app)
      if (!acao) { painelOrdenar(); return; }
      b.classList.add('tocada');
      fecharMenu();
      acao();
    });
    return b;
  }
  // Ordenar por: título, opções com ícone; a escolhida tem a pílula azul e o ✓ (SortOptions do app)
  var ORDENS = [['az', 'az'], ['za', 'za'], ['autor', 'pessoa'], ['recentes', 'calendario'], ['longos', 'relogio'], ['curtos', 'cronometro'], ['tamanho', 'disco'], ['menor', 'disco']];
  function painelOrdenar() {
    var c = el('menu-conteudo');
    var novo = criar('div', 'menu-painel entra');
    novo.appendChild(criar('h3', 'menu-titulo', t('ordenar_por')));
    ORDENS.forEach(function (o) {
      var b = criar('button', 'opcao-ordem' + (ordem === o[0] ? ' escolhida' : ''));
      b.type = 'button';
      b.setAttribute('role', 'menuitemradio');
      b.setAttribute('aria-checked', String(ordem === o[0]));
      var esq = criar('span', 'ordem-esq');
      esq.appendChild(icone(o[1]));
      esq.appendChild(criar('span', '', t('ord_' + o[0])));
      b.appendChild(esq);
      var ok = icone('check'); ok.classList.add('ordem-ok');
      b.appendChild(ok);
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        Array.prototype.forEach.call(novo.querySelectorAll('.opcao-ordem'), function (x) { x.classList.toggle('escolhida', x === b); x.setAttribute('aria-checked', String(x === b)); });
        ordem = o[0];
        desenhar();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(function () { fecharMenu(); }, 250);
      });
      novo.appendChild(b);
    });
    // O conteúdo anterior sai (cresce e desfoca) enquanto o novo entra
    Array.prototype.forEach.call(c.children, function (x) { x.classList.add('sai'); setTimeout(function () { x.remove(); }, 220); });
    c.appendChild(novo);
  }
  function abrirMenu() {
    if (menuAberto) return;
    menuAberto = true;
    clearTimeout(timerBola);
    var c = el('menu-conteudo');
    c.textContent = '';
    var pag = criar('div', 'menu-painel');
    c.appendChild(pag);
    c = pag;
    c.appendChild(opcaoMenu('filtro', t('filtrar'), abrirFolha));
    c.appendChild(opcaoMenu('marcar', t('selecionar'), function () { selecionar(true); }));
    c.appendChild(opcaoMenu('tentar', t('atualizar'), function () { carregar(true, true); }));
    if (visiveis.length > 1) c.appendChild(opcaoMenu('baixar', visiveis.length === todos.length ? t('baixar_todos') : t('baixar_todos_n', { n: visiveis.length }), function () { baixarLista(visiveis.slice()); }));
    pilula.classList.remove('voltando');
    pilula.classList.add('bola');
    timerBola = setTimeout(function () {
      pilula.classList.add('aberta');
      menu.hidden = false; menuFundo.hidden = false;
      menu.classList.remove('fecha');
      void menu.offsetWidth;
      menu.classList.add('abre');
    }, 170);
  }
  function fecharMenu(agora) {
    if (!menuAberto) return;
    menuAberto = false;
    clearTimeout(timerBola);
    menuFundo.hidden = true;
    if (agora) {
      menu.classList.remove('abre', 'fecha'); menu.hidden = true;
      pilula.classList.remove('aberta', 'bola', 'voltando');
      return;
    }
    menu.classList.remove('abre');
    menu.classList.add('fecha');
    // O botão reaparece no instante em que o menu termina de entrar nele (0,17 s) e volta ao lugar com mola
    pilula.classList.add('voltando');
    pilula.classList.remove('aberta');
    timerBola = setTimeout(function () {
      menu.hidden = true; menu.classList.remove('fecha');
      pilula.classList.remove('bola');
    }, (0.17 + 0.1) * 1000 + 60);
  }
  el('opcoes').addEventListener('click', function (e) { e.stopPropagation(); abrirMenu(); });
  menuFundo.addEventListener('click', function () { fecharMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fecharMenu(); });

  // ----- Pop-ups no toque (touchMenu do app): encostar numa opção a destaca; mantendo o dedo, dá para arrastar entre
  // as opções (o destaque acompanha) e só escolhe ao soltar. Soltar fora não escolhe nada. Arrastar além da borda
  // estica o pop-up um pouco na direção do dedo, e ele volta com mola -----
  (function () {
    var OPCAO = '.menu-pop .opcao-menu, .menu-pop .opcao-ordem';
    var ATIVA = 'data-toque';
    var caixa = null, ativa = null, inicio = null, arrastando = false, medida = null, timer = 0;
    // Segurar o botão de opções (como pressionar um audiobook no Player): o menu abre com o dedo ainda na tela e
    // dá para deslizar até a opção e soltar nela
    var gatilho = null, timerSegurar = 0, engolirClique = false;
    function abrirPeloGatilho() {
      if (!gatilho || gatilho.abriu) return;
      gatilho.abriu = true;
      engolirClique = true;
      try { navigator.vibrate && navigator.vibrate(8); } catch (x) {}
      abrirMenu();
    }
    function limpar(exceto) {
      Array.prototype.forEach.call(document.querySelectorAll('[' + ATIVA + ']'), function (x) { if (x !== exceto) x.removeAttribute(ATIVA); });
    }
    function marcar(o) {
      if (ativa === o) return;
      if (ativa) ativa.removeAttribute(ATIVA);
      ativa = o;
      limpar(o);
      if (o) {
        o.setAttribute(ATIVA, 'true');
        if (arrastando) { try { navigator.vibrate && navigator.vibrate(4); } catch (x) {} }
      }
    }
    function opcaoEm(x, y) {
      var e = document.elementFromPoint(x, y);
      var o = e && e.closest && e.closest(OPCAO);
      return o && caixa && caixa.contains(o) && !o.disabled ? o : null;
    }
    function elastico(v) { return Math.sign(v) * 10 * (1 - Math.exp(-Math.abs(v) / 70)); }
    function esticar(x, y) {
      if (!caixa || !medida) return;
      var ox = x < medida.left ? x - medida.left : x > medida.right ? x - medida.right : 0;
      var oy = y < medida.top ? y - medida.top : y > medida.bottom ? y - medida.bottom : 0;
      var sx = elastico(ox), sy = elastico(oy);
      caixa.style.transition = 'none';
      caixa.style.translate = sx / 2 + 'px ' + sy / 2 + 'px';
      caixa.style.scale = (1 + Math.abs(sx) / medida.width) + ' ' + (1 + Math.abs(sy) / medida.height);
    }
    function soltarCaixa(b) {
      medida = null;
      if (!b || !b.style.scale) return;
      b.style.transition = 'translate 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), scale 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
      b.style.translate = ''; b.style.scale = '';
      setTimeout(function () { b.style.transition = ''; }, 420);
    }
    function zerar() { marcar(null); limpar(); soltarCaixa(caixa); caixa = null; inicio = null; arrastando = false; }
    document.addEventListener('touchstart', function (e) {
      clearTimeout(timer);
      limpar();
      var g = e.touches.length === 1 && e.target && e.target.closest && e.target.closest('#opcoes');
      if (g && !menuAberto) {
        gatilho = { x: e.touches[0].clientX, y: e.touches[0].clientY, abriu: false };
        clearTimeout(timerSegurar);
        timerSegurar = setTimeout(abrirPeloGatilho, 320);
        return;
      }
      if (e.touches.length !== 1) { zerar(); return; }
      var o = e.target && e.target.closest && e.target.closest(OPCAO);
      if (!o) { zerar(); return; }
      caixa = o.closest('.menu-pop');
      inicio = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      arrastando = false;
      marcar(o);
    }, { passive: true, capture: true });
    document.addEventListener('touchmove', function (e) {
      if (gatilho) {
        var tg = e.touches[0];
        if (!gatilho.abriu && Math.hypot(tg.clientX - gatilho.x, tg.clientY - gatilho.y) > 10) { clearTimeout(timerSegurar); abrirPeloGatilho(); }
        if (!gatilho.abriu) return;
        if (e.cancelable) e.preventDefault();
        caixa = menu;
        arrastando = true;
        if (!menu.hidden) {
          if (!medida) medida = menu.getBoundingClientRect();
          marcar(opcaoEm(tg.clientX, tg.clientY));
        }
        return;
      }
      if (!inicio || !caixa) return;
      var t = e.touches[0];
      if (!arrastando) {
        if (Math.hypot(t.clientX - inicio.x, t.clientY - inicio.y) < 6) return;
        arrastando = true;
        medida = caixa.getBoundingClientRect();
      }
      if (e.cancelable) e.preventDefault();
      marcar(opcaoEm(t.clientX, t.clientY));
      esticar(t.clientX, t.clientY);
    }, { passive: false, capture: true });
    document.addEventListener('touchend', function (e) {
      if (gatilho) {
        clearTimeout(timerSegurar);
        var abriu = gatilho.abriu, escolha = ativa;
        gatilho = null; ativa = null; caixa = null; arrastando = false; medida = null;
        limpar();
        if (!abriu) return; // toque rápido: o clique normal abre o menu
        if (e.cancelable) e.preventDefault();
        setTimeout(function () { engolirClique = false; }, 400);
        if (escolha) escolha.click(); // soltou numa opção: escolhe; soltou fora: o menu fica aberto
        return;
      }
      if (!inicio) return;
      var escolhida = ativa, arrastou = arrastando, tinha = ativa;
      ativa = null;
      soltarCaixa(caixa);
      caixa = null; inicio = null; arrastando = false;
      timer = setTimeout(function () { if (!inicio) limpar(); }, tinha ? 160 : 0);
      if (!arrastou) return; // toque simples: o clique normal escolhe
      if (e.cancelable) e.preventDefault();
      if (escolhida) escolhida.click();
    }, { passive: false, capture: true });
    document.addEventListener('touchcancel', function () { clearTimeout(timerSegurar); gatilho = null; zerar(); }, { passive: true, capture: true });
    // O clique que o navegador gera depois de segurar não pode fechar/reabrir o menu
    document.addEventListener('click', function (e) {
      if (engolirClique && e.target.closest && e.target.closest('#opcoes')) { e.stopPropagation(); e.preventDefault(); engolirClique = false; }
    }, true);
  })();

  // ----- Baixar: lista, busca, filtros e baixar todos -----
  var todos = [];
  var filtros = { generos: [], idiomas: [], formatos: [] };
  // Ordem (como o pop-up Ordenar do app): az, za, autor, recentes, tamanho
  var ordem = 'az';
  var rascunho = null;
  var termo = '';
  var baixandoTodos = false;
  var baixados = {};
  var visiveis = [];
  var selecionando = false;
  var escolhidos = {};

  function semAcento(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function aplicar(lista, f) {
    var q = semAcento(termo.trim());
    var out = lista.filter(function (l) {
      if (q && semAcento(l.titulo + ' ' + l.autor).indexOf(q) === -1) return false;
      if (f.generos.length && f.generos.indexOf(l.genero || '') === -1) return false;
      if (f.idiomas.length && f.idiomas.indexOf(l.idioma || '') === -1) return false;
      if (f.formatos.length && f.formatos.indexOf(l.formato || '') === -1) return false;
      return true;
    });
    var cmp = {
      az: function (a, b) { return a.titulo.localeCompare(b.titulo, idioma); },
      za: function (a, b) { return b.titulo.localeCompare(a.titulo, idioma); },
      autor: function (a, b) { return (a.autor || '').localeCompare(b.autor || '', idioma) || a.titulo.localeCompare(b.titulo, idioma); },
      recentes: function (a, b) { return (b.adicionado || 0) - (a.adicionado || 0); },
      tamanho: function (a, b) { return (b.tamanho || 0) - (a.tamanho || 0); },
      menor: function (a, b) { return (a.tamanho || 0) - (b.tamanho || 0); },
      longos: function (a, b) { return (b.duracao || 0) - (a.duracao || 0); },
      curtos: function (a, b) { return (a.duracao || Infinity) - (b.duracao || Infinity); },
    }[ordem];
    return cmp ? out.sort(cmp) : out;
  }
  function filtrosAtivos(f) { return f.generos.length + f.idiomas.length + f.formatos.length > 0; }
  function valores(campo) {
    var vistos = {};
    todos.forEach(function (l) { if (l[campo]) vistos[l[campo]] = 1; });
    return Object.keys(vistos).sort(function (a, b) { return a.localeCompare(b, idioma); });
  }

  // Estado de cada download ('baixando', 'ok' ou 'cancelado'), vindo do computador: ele sabe se o arquivo chegou
  // inteiro. Cancelado (ou a rede caiu) volta a mostrar o botão de baixar
  function pintarBaixar(a, id) {
    var e = baixados[id];
    a.classList.toggle('feito', e === 'ok');
    a.classList.toggle('andando', e === 'baixando');
    a.textContent = '';
    a.appendChild(icone(e === 'ok' ? 'feito' : 'baixar'));
  }
  function repintarBaixados() {
    Array.prototype.forEach.call(document.querySelectorAll('a.baixar-capa[data-id]'), function (a) { pintarBaixar(a, a.getAttribute('data-id')); });
  }
  var timerDownloads = 0;
  function acompanharDownloads() {
    clearTimeout(timerDownloads);
    fetch('/api/downloads', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (estados) {
      var mudou = false, pendente = false;
      Object.keys(baixados).forEach(function (id) {
        var e = estados[id], novo = e ? e.estado : null;
        if (baixados[id] === 'baixando') {
          // Só vale o que for deste download (número maior que o de antes do toque); se o computador nem o
          // recebeu em 15 s, o celular desistiu
          if (!e || e.vez <= (vezAntes[id] || 0)) novo = Date.now() - (pedidos[id] || 0) > 15000 ? 'cancelado' : null;
        }
        if (e) vezes[id] = e.vez;
        if (novo && novo !== baixados[id]) { baixados[id] = novo; mudou = true; }
        if (baixados[id] === 'baixando') pendente = true;
      });
      if (mudou) { repintarBaixados(); if (paginaLivro && paginaLivro._pintar) paginaLivro._pintar(); }
      if (pendente) timerDownloads = setTimeout(acompanharDownloads, 1500);
    }).catch(function () { timerDownloads = setTimeout(acompanharDownloads, 4000); });
  }
  var pedidos = {}, vezes = {}, vezAntes = {};
  function marcarBaixado(id, a) {
    baixados[id] = 'baixando';
    vezAntes[id] = vezes[id] || 0;
    pedidos[id] = Date.now();
    if (a) pintarBaixar(a, id);
    timerDownloads = setTimeout(acompanharDownloads, 1500);
  }
  fetch('/api/downloads', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (estados) {
    Object.keys(estados).forEach(function (id) { vezes[id] = estados[id].vez; if (estados[id].estado === 'ok') baixados[id] = 'ok'; });
    repintarBaixados();
  }).catch(function () {});
  function duracaoTxt(seg) {
    if (!seg) return '';
    var h = Math.floor(seg / 3600), m = Math.round((seg % 3600) / 60);
    return h ? h + 'h' + (m ? ' ' + m + 'min' : '') : m + 'min';
  }
  function cardLivro(l) {
    var card = criar('div', 'livro');
    var capaBox = criar('div', 'livro-capa');
    if (l.capa) {
      var img = criar('img', 'capa');
      img.alt = '';
      img.loading = 'lazy';
      img.src = '/api/capa/' + encodeURIComponent(l.id);
      capaBox.appendChild(img);
    } else {
      capaBox.appendChild(criar('div', 'capa letra', (l.titulo || '?').trim().charAt(0).toUpperCase()));
    }
    var a = criar('a', 'baixar-capa');
    a.setAttribute('data-id', l.id);
    a.href = '/api/arquivo/' + encodeURIComponent(l.id);
    a.setAttribute('download', '');
    a.setAttribute('aria-label', t('baixar', { titulo: l.titulo }));
    pintarBaixar(a, l.id);
    a.addEventListener('click', function () { marcarBaixado(l.id, a); });
    capaBox.appendChild(a);
    var marca = criar('span', 'marcar');
    var circulo = criar('i');
    circulo.appendChild(icone('marcar'));
    marca.appendChild(circulo);
    capaBox.appendChild(marca);
    if (escolhidos[l.id]) card.classList.add('escolhido');
    card.addEventListener('click', function (e) {
      if (!selecionando) {
        // Fora do modo de seleção: abre a página do audiobook (menos no botão de baixar da capa)
        if (e.target.closest && e.target.closest('a.baixar-capa')) return;
        abrirLivro(l);
        return;
      }
      if (escolhidos[l.id]) delete escolhidos[l.id]; else escolhidos[l.id] = true;
      card.classList.toggle('escolhido', Boolean(escolhidos[l.id]));
      contar();
    });
    card.appendChild(capaBox);
    card.appendChild(criar('p', 'livro-titulo', l.titulo));
    if (l.autor) card.appendChild(criar('p', 'livro-autor', l.autor));
    card.appendChild(criar('p', 'livro-info', [l.formato, duracaoTxt(l.duracao), tamanho(l.tamanho)].filter(Boolean).join(' · ')));
    return card;
  }

  var grupos = [];
  // Barra lateral dos grupos (o índice do Ver todos da biblioteca): pequena no canto direito, só com a letra atual
  // em azul; ao encostar o dedo cresce, e arrastar pula para o grupo sob o dedo
  var barraGrupos = (function () {
    var aside = criar('aside', 'barra-grupos');
    aside.setAttribute('aria-label', t('barra_grupos'));
    var nav = criar('nav', '');
    aside.appendChild(nav);
    var fundo = criar('div', 'barra-grupos-fundo');
    fundo.hidden = true;
    document.body.appendChild(fundo);
    document.body.appendChild(aside);
    var atualId = null, toque = null;
    function ir(id, suave) {
      var sec = document.getElementById('grupo-' + id);
      if (!sec) return;
      var topo = sec.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cab-topo')) || 20) - 70;
      window.scrollTo({ top: Math.max(0, topo), behavior: suave ? 'auto' : 'smooth' });
      marcar(id);
    }
    function marcar(id) {
      if (id === atualId) return;
      atualId = id;
      Array.prototype.forEach.call(nav.children, function (b) { b.classList.toggle('atual', b.getAttribute('data-id') === id); });
    }
    function abrir(sim) { aside.classList.toggle('aberta', sim); fundo.hidden = !sim; }
    function itemEm(y) {
      var r = nav.getBoundingClientRect();
      var hit = document.elementFromPoint(r.left + r.width / 2, Math.max(r.top + 2, Math.min(r.bottom - 2, y)));
      var b = hit && hit.closest && hit.closest('[data-id]');
      return b ? b.getAttribute('data-id') : null;
    }
    nav.addEventListener('pointerdown', function (e) {
      toque = { y: e.clientY, movido: false, ultimo: null, abriu: !aside.classList.contains('aberta') };
      abrir(true);
      try { nav.setPointerCapture(e.pointerId); } catch (x) {}
    });
    nav.addEventListener('pointermove', function (e) {
      if (!toque) return;
      if (Math.abs(e.clientY - toque.y) > 6) toque.movido = true;
      if (!toque.movido) return;
      aside.classList.add('arrastando');
      var id = itemEm(e.clientY);
      if (id && id !== toque.ultimo) { toque.ultimo = id; ir(id, true); try { navigator.vibrate && navigator.vibrate(5); } catch (x) {} }
    });
    nav.addEventListener('pointerup', function (e) {
      var tq = toque; toque = null;
      aside.classList.remove('arrastando');
      if (!tq) return;
      if (tq.movido) { abrir(false); return; }
      if (tq.abriu) return; // só encostou na barra pequena: ela fica aberta para escolher
      var id = itemEm(e.clientY);
      if (id) ir(id);
      abrir(false);
    });
    nav.addEventListener('pointercancel', function () { toque = null; aside.classList.remove('arrastando'); });
    fundo.addEventListener('click', function () { abrir(false); });
    // Grupo atual pela rolagem
    window.addEventListener('scroll', function () {
      if (aside.hidden || toque) return;
      var limite = 140, achado = grupos[0] && grupos[0].id;
      grupos.forEach(function (g) { var sec = document.getElementById('grupo-' + g.id); if (sec && sec.getBoundingClientRect().top < limite) achado = g.id; });
      if (achado) marcar(achado);
    }, { passive: true });
    return {
      desenhar: function () {
        nav.textContent = '';
        atualId = null;
        // Todas as ordens com a mesma barra da alfabética (rótulos curtos)
        grupos.forEach(function (g) {
          var b = criar('button', '');
          b.type = 'button';
          b.setAttribute('data-id', g.id);
          b.title = g.titulo;
          b.appendChild(criar('span', '', g.rotulo));
          b.addEventListener('click', function (e) { if (e.detail === 0) ir(g.id); });
          nav.appendChild(b);
        });
        aside.style.setProperty('--n', String(grupos.length));
        this.mostrar();
        if (grupos[0]) marcar(grupos[0].id);
      },
      mostrar: function () {
        var sim = atual === 'baixar' && grupos.length > 1;
        aside.hidden = !sim;
        document.body.classList.toggle('com-barra-grupos', sim);
        if (!sim) abrir(false);
      },
    };
  })();
  function letra(txt) {
    var c = semAcento(String(txt || '').trim()).charAt(0).toUpperCase();
    return /[A-Z]/.test(c) ? c : (/[0-9]/.test(c) ? '#' : (c || '#'));
  }
  function agrupar(lista) {
    var out = [], por = {};
    function em(id, titulo, rotulo) {
      if (!por[id]) { por[id] = { id: id, titulo: titulo, rotulo: rotulo, livros: [] }; out.push(por[id]); }
      return por[id];
    }
    var mes = new Intl.DateTimeFormat(idioma, { month: 'long', year: 'numeric' });
    var mesCurto = new Intl.DateTimeFormat(idioma, { month: 'short' });
    lista.forEach(function (l) {
      var g;
      if (ordem === 'autor') { var a = letra(l.autor); g = em('a' + a, a, a); }
      else if (ordem === 'recentes') {
        if (!l.adicionado) g = em('sem', t('grupo_sem_data'), '—');
        else {
          var d = new Date(l.adicionado);
          var nome = mes.format(d);
          g = em('m' + d.getFullYear() + '-' + d.getMonth(), nome.charAt(0).toUpperCase() + nome.slice(1), mesCurto.format(d).replace('.', '').slice(0, 3));
        }
      } else if (ordem === 'longos' || ordem === 'curtos') {
        var h = (l.duracao || 0) / 3600;
        g = !l.duracao ? em('d0', t('dur_sem'), '—') : h >= 20 ? em('d1', t('dur_20'), '20h') : h >= 10 ? em('d2', t('dur_10'), '10h') : h >= 5 ? em('d3', t('dur_5'), '5h') : em('d4', t('dur_menos'), '<5h');
      } else if (ordem === 'tamanho' || ordem === 'menor') {
        var mb = (l.tamanho || 0) / 1024 / 1024;
        g = mb >= 1024 ? em('t1', t('tam_1g'), '1G') : mb >= 500 ? em('t2', t('tam_500'), '500') : mb >= 100 ? em('t3', t('tam_100'), '100') : em('t4', t('tam_menos'), '<100');
      } else { var c = letra(l.titulo); g = em('l' + c, c, c); }
      g.livros.push(l);
    });
    return out;
  }

  function desenhar() {
    visiveis = aplicar(todos, filtros);
    var grade = el('livros');
    grade.textContent = '';
    // Seções pela ordem escolhida (letra, mês em que entrou ou faixa de tamanho), como no Ver todos da biblioteca
    grupos = agrupar(visiveis);
    grupos.forEach(function (g) {
      var sec = criar('section', 'grupo-livros');
      sec.id = 'grupo-' + g.id;
      sec.appendChild(criar('h2', '', g.titulo));
      var gr = criar('div', 'grade');
      g.livros.forEach(function (l) { gr.appendChild(cardLivro(l)); });
      sec.appendChild(gr);
      grade.appendChild(sec);
    });
    barraGrupos.desenhar();
    var vazio = el('vazio');
    vazio.hidden = visiveis.length > 0;
    vazio.textContent = todos.length ? t('nada_achado') : t('vazio');
    contar();
    el('filtrar').classList.toggle('ativo', filtrosAtivos(filtros));
    el('limpar').parentNode.hidden = todos.length < 2;
  }
  // Legenda sob o título: quantos há (ou quantos escolhidos, ou o andamento de baixar vários)
  function contar() {
    var total = todos.length, n = Object.keys(escolhidos).length;
    el('sel-baixar').disabled = n === 0;
    if (baixandoTodos) return;
    el('contagem').textContent = selecionando
      ? (n ? t('selecionados_n', { n: n }) : t('toque_escolher'))
      : visiveis.length !== total
        ? t('contagem_filtro', { n: visiveis.length, total: total })
        : total === 1 ? t('contagem_um') : t('contagem_muitos', { n: total });
  }
  // Modo de seleção: os cards ganham o círculo de marcar; o cabeçalho troca para Baixar e Cancelar
  function selecionar(sim) {
    selecionando = sim;
    escolhidos = {};
    document.body.classList.toggle('selecionando', sim);
    el('acoes-normal').hidden = sim;
    el('acoes-selecao').hidden = !sim;
    Array.prototype.forEach.call(el(sim ? 'acoes-selecao' : 'acoes-normal').children, function (b) {
      if (b.classList.contains('menu-fundo') || b.classList.contains('menu-pop')) return;
      b.classList.remove('surge'); void b.offsetWidth; b.classList.add('surge');
    });
    Array.prototype.forEach.call(document.querySelectorAll('.livro.escolhido'), function (c) { c.classList.remove('escolhido'); });
    contar();
  }
  el('sel-cancelar').addEventListener('click', function () { selecionar(false); });
  el('sel-baixar').addEventListener('click', function () {
    var lista = visiveis.filter(function (l) { return escolhidos[l.id]; });
    if (!lista.length) { el('contagem').textContent = t('nada_selecionado'); return; }
    selecionar(false);
    baixarLista(lista);
  });
  // `quieto`: atualização em segundo plano (os cards não refazem a entrada); `avisar`: mostra "Lista atualizada"
  function carregar(quieto, avisar) {
    var vazio = el('vazio');
    fetch('/api/livros', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) {
        if (r.status === 401) throw new Error('acesso');
        if (!r.ok) throw new Error('lista');
        return r.json();
      })
      .then(function (dados) {
        Array.prototype.forEach.call(document.querySelectorAll('.pc'), function (p) { p.textContent = t('pc', { pc: dados.pc || '' }); });
        todos = (dados.livros || []).map(function (l) { l.titulo = l.titulo || ''; return l; });
        if (quieto === true) document.body.classList.add('sem-entrada');
        desenhar();
        if (quieto === true) requestAnimationFrame(function () { document.body.classList.remove('sem-entrada'); });
        if (avisar === true && !baixandoTodos && !selecionando) {
          el('contagem').textContent = t('atualizada');
          setTimeout(contar, 1600);
        }
      })
      .catch(function (e) {
        el('livros').textContent = '';
        vazio.hidden = false;
        vazio.textContent = t(e.message === 'acesso' ? 'erro_acesso' : 'erro_lista');
        if (e.message !== 'acesso') {
          var b = comIcone(criar('button', 'pilula'), 'tentar', t('tentar'));
          b.type = 'button';
          b.onclick = carregar;
          vazio.appendChild(document.createElement('br'));
          vazio.appendChild(b);
        }
      });
  }

  // Busca: a barra encolhe e o X aparece ao lado (como no app)
  var busca = el('busca');
  function aoBuscar() {
    termo = busca.value;
    busca.parentNode.parentNode.classList.toggle('com-texto', termo.length > 0);
    desenhar();
  }
  busca.addEventListener('input', aoBuscar);
  busca.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { busca.value = ''; aoBuscar(); }
    if (e.key === 'Enter') busca.blur();
  });
  el('limpar').addEventListener('click', function () { busca.value = ''; aoBuscar(); busca.focus(); });

  // Baixar vários (todos os da lista, ou os escolhidos): um por vez, com um intervalo para o navegador aceitar
  function baixarLista(lista) {
    if (baixandoTodos || !lista.length) return;
    baixandoTodos = true;
    var i = 0;
    (function proximo() {
      if (i >= lista.length) { baixandoTodos = false; desenhar(); return; }
      var l = lista[i];
      el('contagem').textContent = t('baixando_todos', { i: i + 1, n: lista.length });
      var a = document.createElement('a');
      a.href = '/api/arquivo/' + encodeURIComponent(l.id);
      a.setAttribute('download', '');
      document.body.appendChild(a);
      a.click();
      a.remove();
      marcarBaixado(l.id, null);
      i++;
      setTimeout(proximo, 1500);
    })();
  }

  // ----- Folha de filtros -----
  function chip(texto, ativo, aoTocar) {
    var b = criar('button', 'chip' + (ativo ? ' ativo' : ''), texto);
    b.type = 'button';
    b.addEventListener('click', aoTocar);
    return b;
  }
  function grupo(titulo, itens) {
    var g = criar('div', 'grupo');
    g.appendChild(criar('span', '', titulo));
    var box = criar('div');
    itens.forEach(function (i) { box.appendChild(i); });
    g.appendChild(box);
    return g;
  }
  function alternar(lista, v) { var i = lista.indexOf(v); if (i === -1) lista.push(v); else lista.splice(i, 1); }
  function desenharFolha() {
    var corpo = el('folha-corpo');
    corpo.textContent = '';
    var r = rascunho;
    [['genero', 'generos', 'filtro_genero'], ['idioma', 'idiomas', 'filtro_idioma'], ['formato', 'formatos', 'filtro_formato']].forEach(function (c) {
      var vals = valores(c[0]);
      if (vals.length < 2) return;
      corpo.appendChild(grupo(t(c[2]), vals.map(function (v) {
        return chip(v, r[c[1]].indexOf(v) !== -1, function () { alternar(r[c[1]], v); desenharFolha(); });
      })));
    });
    // Ordenar por: chips como os dos outros filtros (só um escolhido)
    var g = grupo(t('ordenar_por'), ORDENS.map(function (o) {
      return chip(t('ord_' + o[0]), r.ordem === o[0], function () { r.ordem = o[0]; desenharFolha(); });
    }));
    corpo.insertBefore(g, corpo.firstChild);
    el('folha-conta').textContent = t('filtro_resultado', { n: aplicar(todos, r).length });
  }
  function copia(f) { return { generos: f.generos.slice(), idiomas: f.idiomas.slice(), formatos: f.formatos.slice(), ordem: f.ordem || ordem }; }
  function abrirFolha() {
    rascunho = copia(filtros);
    desenharFolha();
    el('folha').hidden = false;
    el('folha-fundo').hidden = false;
    el('folha').style.translate = '';
    document.documentElement.classList.add('folha-aberta');
    el('folha').classList.remove('saindo');
    el('folha-fundo').classList.remove('saindo');
    history.pushState({ folha: true }, '', location.hash || '#baixar');
  }
  function fecharFolha(peloVoltar) {
    var folha = el('folha');
    var fundo = el('folha-fundo');
    if (folha.hidden) return;
    folha.classList.add('saindo');
    fundo.classList.add('saindo');
    document.documentElement.classList.remove('folha-aberta');
    setTimeout(function () { folha.hidden = true; fundo.hidden = true; }, 250);
    if (!peloVoltar && history.state && history.state.folha) history.back();
  }
  el('filtrar').addEventListener('click', abrirFolha);
  // Arrastar para baixo (pelo topo, ou pela lista já no começo) fecha, como na folha do app: acompanha o dedo e volta
  // ao lugar se não passar do limite
  (function () {
    var folha = el('folha'), corpo = el('folha-corpo'), ini = null, puxando = false, dy = 0;
    function puxar(px, animado) {
      folha.style.transition = animado ? 'translate 0.32s cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
      folha.style.translate = px ? '0 ' + px + 'px' : '';
    }
    folha.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { ini = null; return; }
      var noTopo = !!e.target.closest('.folha-topo');
      ini = { y: e.touches[0].clientY, x: e.touches[0].clientX, t: performance.now(), topo: noTopo };
      puxando = false; dy = 0;
    }, { passive: true });
    folha.addEventListener('touchmove', function (e) {
      if (!ini) return;
      dy = e.touches[0].clientY - ini.y;
      var dx = e.touches[0].clientX - ini.x;
      if (!puxando) {
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8) { ini = null; return; }
        if ((!ini.topo && corpo.scrollTop > 0) || dy < 8) { if (dy < -8) ini = null; return; }
        puxando = true; ini.y = e.touches[0].clientY; ini.t = performance.now(); dy = 0;
      }
      if (e.cancelable) e.preventDefault();
      puxar(Math.max(0, dy), false);
    }, { passive: false });
    function fim() {
      if (!ini || !puxando) { ini = null; return; }
      var vel = dy / Math.max(1, performance.now() - ini.t);
      ini = null; puxando = false;
      if (dy > 120 || (dy > 30 && vel > 0.6)) { folha.style.transition = 'none'; fecharFolha(false); }
      else puxar(0, true);
    }
    folha.addEventListener('touchend', fim, { passive: true });
    folha.addEventListener('touchcancel', fim, { passive: true });
  })();
  window.addEventListener('popstate', function () {
    if (!el('folha').hidden) { fecharFolha(true); return; }
    if (paginaSinopse) { fecharSinopse(); return; }
    if (paginaLivro) fecharLivro(true);
  });

  // ----- Página do audiobook (como a do Player, só para ver): capa de ponta a ponta com título, autor e dados; o
  // botão Baixar no lugar de Ouvir; sinopse; informações; capítulos sem tocar -----
  var paginaLivro = null;
  function paraHsl(hex) {
    var r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, h = 0, sat = 0;
    if (max !== min) {
      var d = max - min;
      sat = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h *= 60;
    }
    return [Math.round(h), Math.round(sat * 100), Math.round(l * 100)];
  }
  function duracaoCap(seg) {
    seg = Math.round(seg || 0);
    var h = Math.floor(seg / 3600), m = Math.floor((seg % 3600) / 60), x = seg % 60;
    function d2(n) { return (n < 10 ? '0' : '') + n; }
    return h ? h + ':' + d2(m) + ':' + d2(x) : m + ':' + d2(x);
  }
  function abrirLivro(l) {
    fecharMenu(true);
    var pg = criar('div', 'pagina-livro');
    pg.setAttribute('role', 'dialog');
    pg.setAttribute('aria-label', l.titulo);
    paginaLivro = pg;
    // Voltar: pílula com a seta e o nome da tela; ao rolar, vira só a seta
    var cab = criar('div', 'livro-cab');
    var volta = criar('button', 'voltar');
    volta.type = 'button';
    volta.appendChild(icone('voltar'));
    volta.appendChild(criar('span', 'voltar-txt', t('d_voltar')));
    volta.setAttribute('aria-label', t('d_voltar'));
    volta.addEventListener('click', function () { history.back(); });
    cab.appendChild(volta);
    // Título que surge no centro do cabeçalho quando o título grande sai da tela (como no Player)
    var tituloCab = criar('div', 'cab-titulo');
    tituloCab.setAttribute('aria-hidden', 'true');
    tituloCab.appendChild(criar('h2', '', l.titulo));
    cab.appendChild(tituloCab);
    // À direita: baixar
    var btCab = criar('a', 'redondo azul livro-cab-baixar');
    btCab.href = '/api/arquivo/' + encodeURIComponent(l.id);
    btCab.setAttribute('download', '');
    btCab.setAttribute('aria-label', t('d_baixar'));
    btCab.title = t('d_baixar');
    cab.appendChild(btCab);
    // O cabeçalho fica fora da página (por cima do desfoque do topo, que fica por cima do conteúdo)
    document.body.appendChild(cab);
    pg._cab = cab;
    // Capa de ponta a ponta
    var heroi = criar('div', 'livro-heroi');
    var camadas = criar('div', 'livro-heroi-capa');
    var srcPequena = l.capa ? '/api/capa/' + encodeURIComponent(l.id) : '';
    ['capa-base', 'capa-topo', 'capa-fundo'].forEach(function (c) {
      var im = criar('img', c);
      im.alt = '';
      if (srcPequena) im.src = srcPequena;
      camadas.appendChild(im);
    });
    if (!srcPequena) camadas.appendChild(criar('div', 'capa-letra', (l.titulo || '?').trim().charAt(0).toUpperCase()));
    camadas.appendChild(criar('div', 'capa-sombra'));
    heroi.appendChild(camadas);
    var info = criar('div', 'livro-heroi-info');
    info.appendChild(criar('h2', '', l.titulo));
    if (l.autor) info.appendChild(criar('p', 'heroi-autor', l.autor));
    var meta = criar('p', 'heroi-meta', [l.genero, duracaoTxt(l.duracao)].filter(Boolean).join(' • '));
    info.appendChild(meta);
    // Baixar (no lugar de Ouvir): pílula de vidro tingida de azul
    var bt = criar('a', 'heroi-baixar');
    bt.href = '/api/arquivo/' + encodeURIComponent(l.id);
    bt.setAttribute('download', '');
    function pintarBt() {
      var e = baixados[l.id];
      btCab.textContent = '';
      btCab.appendChild(icone(e === 'ok' ? 'feito' : 'baixar'));
      btCab.classList.toggle('andando', e === 'baixando');
      bt.textContent = '';
      bt.appendChild(icone(e === 'ok' ? 'feito' : 'baixar'));
      bt.appendChild(criar('span', '', e === 'ok' ? t('d_baixado') : t('d_baixar')));
      bt.classList.toggle('andando', e === 'baixando');
    }
    pintarBt();
    bt.addEventListener('click', function () { marcarBaixado(l.id, null); pintarBt(); });
    btCab.addEventListener('click', function () { marcarBaixado(l.id, null); pintarBt(); });
    pg._pintar = pintarBt;
    var botoes = criar('div', 'heroi-botoes');
    botoes.appendChild(bt);
    info.appendChild(botoes);
    heroi.appendChild(info);
    pg.appendChild(heroi);
    var corpo = criar('div', 'livro-corpo');
    var aviso = criar('p', 'livro-aviso', t('d_carregando'));
    corpo.appendChild(aviso);
    pg.appendChild(corpo);
    document.body.appendChild(pg);
    document.body.classList.add('com-pagina-livro');
    history.pushState({ livro: l.id }, '', '#livro');
    // Rolando: o desfoque do topo aparece, o voltar vira só a seta e o título surge no centro (como no Player)
    var tituloGrande = info.querySelector('h2');
    pg.addEventListener('scroll', function () {
      var y = pg.scrollTop;
      el('topo-desfoque').style.setProperty('--desfoque', String(Math.min(1, Math.max(0, y / 28))));
      var topoCab = parseFloat(getComputedStyle(cab).paddingTop) || 20;
      var passou = tituloGrande.getBoundingClientRect().bottom < topoCab + 44;
      if (cab.classList.contains('recolhido') && !passou) {
        tituloCab.classList.add('saindo');
        setTimeout(function () { if (!cab.classList.contains('recolhido')) tituloCab.classList.remove('saindo'); }, 200);
      } else if (passou) tituloCab.classList.remove('saindo');
      cab.classList.toggle('recolhido', passou);
      cab.classList.toggle('rolou', y > 40);
      // O baixar do cabeçalho só aparece quando o "Baixar" da capa já passou por baixo do cabeçalho
      var sumiu = bt.getBoundingClientRect().bottom < topoCab + 44;
      if (sumiu !== cab.classList.contains('com-baixar')) cab.classList.toggle('com-baixar', sumiu);
    }, { passive: true });
    // Cor de destaque da capa, como no Player (botões, ícones e a barra de abas)
    if (window.PlayerMetadados && window.PlayerMetadados.destaqueDoLivro) {
      var escuro = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      window.PlayerMetadados.destaqueDoLivro(srcPequena || null, l.titulo, l.autor, escuro).then(function (d) {
        if (paginaLivro !== pg || !d) return;
        document.documentElement.style.setProperty('--azul', d.hex);
        document.documentElement.style.setProperty('--azul-rgb', d.rgb);
        // Fundo da página: a cor da capa em tom escuro (ou claro), como no Player; o desfoque do topo usa o mesmo tom
        var hsl = paraHsl(d.hex);
        var tinta = escuro ? 'hsl(' + hsl[0] + ', ' + Math.min(55, hsl[1] * 0.7) + '%, 13%)' : 'hsl(' + hsl[0] + ', ' + Math.min(60, hsl[1] * 0.6) + '%, 90%)';
        pg.style.backgroundColor = tinta;
        document.documentElement.style.setProperty('--bg-mica', tinta);
      }).catch(function () {});
    }
    fetch('/api/livro/' + encodeURIComponent(l.id), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(); return r.json(); }).then(function (d) {
      if (paginaLivro !== pg) return;
      aviso.remove();
      if (d.capa) Array.prototype.forEach.call(camadas.querySelectorAll('img'), function (im) { im.src = d.capa; });
      meta.textContent = [d.genero || l.genero, d.duracao || duracaoTxt(l.duracao), d.ano].filter(Boolean).join(' • ');
      if (d.explicito) { var ex = criar('span', 'explicito', 'E'); meta.insertBefore(ex, meta.firstChild); }
      if (d.sinopse && d.sinopse.trim()) {
        var sec = criar('section', 'livro-secao');
        var topo = criar('div', 'secao-topo');
        topo.appendChild(criar('h2', '', t('d_sinopse')));
        sec.appendChild(topo);
        var txt = criar('p', 'sinopse', d.sinopse.trim());
        sec.appendChild(txt);
        corpo.appendChild(sec);
        requestAnimationFrame(function () {
          if (txt.scrollHeight <= txt.clientHeight + 2) return;
          // Como no Player: abre a tela "Sinopse de …" com o texto inteiro
          var mais = criar('button', 'ler-mais');
          mais.type = 'button';
          mais.appendChild(criar('span', '', t('d_ler_sinopse')));
          mais.appendChild(icone('seta'));
          mais.addEventListener('click', function () { abrirSinopse(l.titulo, d.sinopse.trim(), pg); });
          topo.appendChild(mais);
        });
      }
      // Informações
      // Como o pop-up de informações do Player: ícone em círculo na cor de destaque, rótulo e valor
      var linhas = [['tipo', t('d_genero'), d.genero || l.genero], ['fone', t('d_narrado'), d.narrador], ['globo', t('d_idioma'), l.idioma],
        ['calendario', t('d_ano'), d.ano], ['relogio', t('d_duracao'), d.duracao || duracaoTxt(l.duracao)],
        ['listaMusica', t('d_capitulos'), d.capitulos && d.capitulos.length ? String(d.capitulos.length) : ''],
        ['disco', t('d_tamanho'), tamanho(l.tamanho)], ['arquivoAudio', t('d_formato'), l.formato],
        ['calendarioMais', t('d_adicionado'), l.adicionado ? new Date(l.adicionado).toLocaleDateString(idioma, { day: 'numeric', month: 'long', year: 'numeric' }) : '']].filter(function (x) { return x[2]; });
      if (linhas.length) {
        var si = criar('section', 'livro-secao');
        si.appendChild(criar('h2', '', t('d_info')));
        var dl = criar('dl', 'livro-info-lista');
        linhas.forEach(function (x) {
          var li = criar('div', 'info-linha');
          var ic = criar('span', 'info-icone');
          ic.appendChild(icone(x[0]));
          li.appendChild(ic);
          var txt = criar('span', 'info-texto');
          txt.appendChild(criar('dt', '', x[1]));
          txt.appendChild(criar('dd', '', x[2]));
          li.appendChild(txt);
          dl.appendChild(li);
        });
        si.appendChild(dl);
        corpo.appendChild(si);
      }
      // Capítulos: número, título e duração (não tocam)
      if (d.capitulos && d.capitulos.length) {
        var sc = criar('section', 'livro-secao');
        sc.appendChild(criar('h2', '', t('d_capitulos')));
        var ol = criar('ol', 'capitulos');
        d.capitulos.forEach(function (c, i) {
          var li = criar('li');
          li.appendChild(criar('span', 'cap-num', String(i + 1)));
          li.appendChild(criar('span', 'cap-titulo', c.t));
          if (c.d) li.appendChild(criar('span', 'cap-dur', duracaoCap(c.d)));
          ol.appendChild(li);
        });
        sc.appendChild(ol);
        corpo.appendChild(sc);
      }
    }).catch(function () { if (paginaLivro === pg) aviso.textContent = t('d_erro'); });
  }
  // ----- Sinopse completa (tela própria, como no Player): título grande "Sinopse de …" e o texto inteiro; o voltar
  // leva o nome do livro; mesma cor de fundo da página do livro -----
  var paginaSinopse = null;
  function abrirSinopse(titulo, texto, pgLivro) {
    var pg = criar('div', 'pagina-livro pagina-sinopse');
    pg.setAttribute('role', 'dialog');
    pg.style.backgroundColor = pgLivro.style.backgroundColor;
    var cab = criar('div', 'livro-cab');
    var volta = criar('button', 'voltar');
    volta.type = 'button';
    volta.appendChild(icone('voltar'));
    volta.appendChild(criar('span', 'voltar-txt', titulo));
    volta.setAttribute('aria-label', titulo);
    volta.addEventListener('click', function () { history.back(); });
    cab.appendChild(volta);
    var nome = t('d_sinopse_de').replace('{t}', titulo);
    var tituloCab = criar('div', 'cab-titulo');
    tituloCab.setAttribute('aria-hidden', 'true');
    tituloCab.appendChild(criar('h2', '', nome));
    cab.appendChild(tituloCab);
    cab.appendChild(criar('span', 'cab-vazio'));
    var corpo = criar('div', 'sinopse-corpo');
    var h1 = criar('h1', 'titulo-tela', nome);
    corpo.appendChild(h1);
    corpo.appendChild(criar('p', 'sinopse-inteira', texto));
    pg.appendChild(corpo);
    cab.classList.add('cab-sinopse');
    document.body.appendChild(pg);
    document.body.appendChild(cab);
    document.body.classList.add('com-sinopse');
    if (pgLivro._cab) pgLivro._cab.classList.add('por-tras');
    pg._cab = cab;
    paginaSinopse = pg;
    history.pushState({ sinopse: 1 }, '', '#sinopse');
    el('topo-desfoque').style.setProperty('--desfoque', '0');
    pg.addEventListener('scroll', function () {
      el('topo-desfoque').style.setProperty('--desfoque', String(Math.min(1, Math.max(0, pg.scrollTop / 28))));
      var topoCab = parseFloat(getComputedStyle(cab).paddingTop) || 20;
      var passou = h1.getBoundingClientRect().bottom < topoCab + 44;
      if (cab.classList.contains('recolhido') && !passou) {
        tituloCab.classList.add('saindo');
        setTimeout(function () { if (!cab.classList.contains('recolhido')) tituloCab.classList.remove('saindo'); }, 200);
      } else if (passou) tituloCab.classList.remove('saindo');
      cab.classList.toggle('recolhido', passou);
    }, { passive: true });
  }
  function fecharSinopse() {
    var pg = paginaSinopse;
    if (!pg) return;
    paginaSinopse = null;
    document.body.classList.remove('com-sinopse');
    pg.classList.add('saindo');
    pg._cab.classList.add('saindo');
    setTimeout(function () { pg.remove(); pg._cab.remove(); }, 260);
    if (paginaLivro) {
      if (paginaLivro._cab) paginaLivro._cab.classList.remove('por-tras');
      paginaLivro.dispatchEvent(new Event('scroll'));
    }
  }
  function fecharLivro(peloHistorico) {
    var pg = paginaLivro;
    if (!pg) return;
    paginaLivro = null;
    document.body.classList.remove('com-pagina-livro');
    document.documentElement.style.removeProperty('--azul');
    document.documentElement.style.removeProperty('--azul-rgb');
    document.documentElement.style.removeProperty('--bg-mica');
    if (pg._cab) { var cabSai = pg._cab; cabSai.classList.add('saindo'); setTimeout(function () { cabSai.remove(); }, 260); }
    aoRolar();
    pg.classList.add('saindo');
    setTimeout(function () { pg.remove(); }, 260);
    if (!peloHistorico) history.back();
  }
  el('folha-fechar').addEventListener('click', function () { fecharFolha(false); });
  el('folha-fundo').addEventListener('click', function () { fecharFolha(false); });
  el('folha-limpar').addEventListener('click', function () {
    filtros = { generos: [], idiomas: [], formatos: [] };
    ordem = 'az';
    desenhar();
    fecharFolha(false);
  });
  el('folha-aplicar').addEventListener('click', function () {
    filtros = copia(rascunho);
    if (filtros.ordem !== ordem) { ordem = filtros.ordem; window.scrollTo({ top: 0 }); }
    desenhar();
    fecharFolha(false);
  });

  // A biblioteca do computador mudou: o computador avisa na hora e a lista se atualiza sozinha
  if (window.EventSource) {
    var timerEvento = 0;
    var eventos = new EventSource('/api/eventos');
    eventos.onmessage = function () { clearTimeout(timerEvento); timerEvento = setTimeout(function () { carregar(true); }, 400); };
  }
  // Ao voltar para a página (o celular congela abas em segundo plano), atualiza a lista
  document.addEventListener('visibilitychange', function () { if (!document.hidden) carregar(true); });
  carregar();

  // ----- Fundo dos cards de envio: o CoverAmbientBackground dos Estúdios (cinco manchas com os tons da capa, a capa
  // desfocada por cima e uma camada de vidro), numa tela pequena; um laço só para todos os cards -----
  var fundos = (function () {
    var S = 1 / 8;
    var PARADAS = [-2.4, -1.6, -1.1, -0.7, -0.35, 0, 0.35, 0.7, 1.1, 1.6, 2.4];
    var QUEDA = [0.992, 0.945, 0.864, 0.758, 0.637, 0.5, 0.363, 0.242, 0.136, 0.055, 0];
    function suave(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(2 - 2 * x, 2) / 2; }
    var leitor = null, cache = {};
    function rgba(cor) {
      if (cache[cor]) return cache[cor];
      if (!leitor) { var c0 = document.createElement('canvas'); c0.width = c0.height = 1; leitor = c0.getContext('2d', { willReadFrequently: true }); }
      leitor.clearRect(0, 0, 1, 1); leitor.fillStyle = cor; leitor.fillRect(0, 0, 1, 1);
      var d = leitor.getImageData(0, 0, 1, 1).data;
      return (cache[cor] = [d[0], d[1], d[2], d[3] / 255]);
    }
    function orbs(t, escuro) {
      return [
        { top: -0.6, left: -0.1, w: 0.55, alpha: 0.75, blur: 70, x: [-0.14, 0.24, -0.1, -0.14], y: [-0.12, 0.2, -0.16, -0.12], scale: [1, 1.3, 0.94, 1], dur: 20,
          colors: escuro ? [t.tonePrimary, t.toneLight, t.toneDeep, t.tonePrimary] : [t.tonePrimary, t.toneMedium, t.toneLight, t.tonePrimary] },
        { top: -0.4, right: -0.08, w: 0.48, alpha: escuro ? 0.25 : 0.75, blur: 80, x: [0.18, -0.22, 0.14, 0.18], y: [0.12, -0.18, 0.16, 0.12], scale: [1.12, 0.88, 1.24, 1.12], dur: 25,
          colors: escuro ? [t.toneVeryLight, '#ffffff', t.toneLight, t.toneVeryLight] : [t.toneLight, t.tonePastel, t.tonePrimary, t.toneLight] },
        { bottom: -0.7, left: 0.12, w: 0.52, alpha: escuro ? 0.85 : 0.8, blur: 70, x: [-0.1, 0.2, -0.18, -0.1], y: [0.18, -0.14, 0.12, 0.18], scale: [0.95, 1.25, 1.05, 0.95], dur: 22,
          colors: escuro ? ['#000000', t.toneVeryDark, t.toneDeep, '#000000'] : [t.toneMedium, t.tonePrimary, t.tonePastel, t.toneMedium] },
        { bottom: -0.5, right: -0.1, w: 0.5, alpha: 0.7, blur: 75, x: [0.14, -0.16, 0.1, 0.14], y: [-0.14, 0.18, -0.1, -0.14], scale: [1.06, 0.92, 1.2, 1.06], dur: 27,
          colors: escuro ? [t.toneDeep, t.tonePrimary, t.toneVeryDark, t.toneDeep] : [t.toneLight, t.tonePrimary, t.toneMedium, t.toneLight] },
        { top: 0.1, left: 0.28, w: 0.38, alpha: escuro ? 0.2 : 0.65, blur: 85, x: [-0.18, 0.16, -0.08, -0.18], y: [0.14, -0.18, 0.12, 0.14], scale: [0.92, 1.18, 0.88, 0.92], dur: 30,
          colors: escuro ? ['rgba(255,255,255,0.75)', t.toneVeryLight, 'rgba(0,0,0,0.65)', 'rgba(255,255,255,0.75)'] : [t.tonePastel, t.toneVeryLight, t.toneWhiteTint, t.tonePastel] },
      ];
    }
    function desenharOrbs(ctx, lista, w, h, tempo) {
      lista.forEach(function (o) {
        var n = o.x.length - 1, p = ((tempo / o.dur) % 1) * n, i = Math.min(n - 1, Math.floor(p)), f = suave(p - i);
        function em(v) { return v[i] + (v[i + 1] - v[i]) * f; }
        var lado = o.w * w, esc = em(o.scale);
        var x = (o.left !== undefined ? o.left * w : w - (o.right || 0) * w - lado) + lado / 2 + em(o.x) * lado;
        var y = (o.top !== undefined ? o.top * h : h - (o.bottom || 0) * h - lado) + lado / 2 + em(o.y) * lado;
        var raio = (lado / 2) * esc, sigma = o.blur * esc, fora = raio + sigma * 2.4;
        var a = rgba(o.colors[i % o.colors.length]), b = rgba(o.colors[(i + 1) % o.colors.length]);
        var c = a.map(function (v, k) { return v + (b[k] - v) * f; });
        var g = ctx.createRadialGradient(x * S, y * S, 0, x * S, y * S, fora * S);
        PARADAS.forEach(function (z, k) {
          var pos = (raio + z * sigma) / fora;
          if (pos >= 0) g.addColorStop(Math.min(1, pos), 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (c[3] * o.alpha * QUEDA[k]).toFixed(4) + ')');
        });
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w * S, h * S);
      });
    }
    var lista = [], id = 0, ultimo = 0;
    var escuroMq = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
    var reduz = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function desenhar(f, tempo) {
      var el = f.el, ctx = f.ctx, escuro = escuroMq && escuroMq.matches;
      var w = el.offsetWidth, h = el.offsetHeight;
      if (!w || !h) return;
      var cw = Math.max(1, Math.round(w * S)), ch = Math.max(1, Math.round(h * S));
      if (el.width !== cw || el.height !== ch) { el.width = cw; el.height = ch; f.capaTela = null; }
      if (f.escuro !== escuro) { f.escuro = escuro; f.orbs = orbs(f.tons, escuro); }
      if (!f.capaTela && f.img && f.img.complete && f.img.naturalWidth) {
        var cc = document.createElement('canvas'); cc.width = cw; cc.height = ch;
        var c2 = cc.getContext('2d');
        var e = Math.max(cw / f.img.naturalWidth, ch / f.img.naturalHeight) * 1.1, iw = f.img.naturalWidth * e, ih = f.img.naturalHeight * e;
        if (canvasDesfoca) { c2.filter = 'blur(' + 60 * S + 'px)'; c2.drawImage(f.img, (cw - iw) / 2, (ch - ih) / 2, iw, ih); }
        else {
          // Sem ctx.filter (Safari): reduzir a capa a poucos pixels e ampliar de volta dá o mesmo desfoque
          var mini = document.createElement('canvas'); mini.width = 6; mini.height = Math.max(2, Math.round(6 * ch / cw));
          var cm = mini.getContext('2d'); cm.imageSmoothingQuality = 'high';
          cm.drawImage(f.img, (mini.width - iw * mini.width / cw) / 2, (mini.height - ih * mini.height / ch) / 2, iw * mini.width / cw, ih * mini.height / ch);
          c2.imageSmoothingEnabled = true; c2.imageSmoothingQuality = 'high';
          c2.drawImage(mini, 0, 0, cw, ch);
        }
        f.capaTela = cc;
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      ctx.fillStyle = escuro ? '#03060c' : '#ffffff'; ctx.fillRect(0, 0, cw, ch);
      desenharOrbs(ctx, f.orbs, w, h, tempo);
      if (f.capaTela) {
        ctx.globalCompositeOperation = escuro ? 'overlay' : 'source-over'; ctx.globalAlpha = escuro ? 0.15 : 0.2;
        ctx.drawImage(f.capaTela, 0, 0);
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      }
      ctx.fillStyle = escuro ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.4)'; ctx.fillRect(0, 0, cw, ch);
    }
    function passo(agora) {
      id = 0;
      lista = lista.filter(function (f) { return f.el.isConnected; });
      if (!lista.length) return;
      if (agora - ultimo >= 33) {
        ultimo = agora;
        var tempo = Date.now() / 1000, alto = window.innerHeight;
        lista.forEach(function (f) { var r = f.el.getBoundingClientRect(); if (r.bottom > -120 && r.top < alto + 120) desenhar(f, tempo); });
      }
      if (!reduz && !document.hidden && atual === 'enviar') id = requestAnimationFrame(passo);
    }
    function acordar() { if (!id) id = requestAnimationFrame(passo); }
    document.addEventListener('visibilitychange', acordar);
    return {
      acordar: acordar,
      // Cor da capa (ou o azul do app, sem capa) e a imagem da capa
      pintar: function (el, cor, capa) {
        var f = null;
        lista.forEach(function (x) { if (x.el === el) f = x; });
        if (!f) { f = { el: el, ctx: el.getContext('2d') }; lista.push(f); }
        f.tons = window.PlayerMetadados ? window.PlayerMetadados.getCoverAmbientTones(cor) : null;
        if (!f.tons) return;
        f.escuro = null; f.capaTela = null;
        if (capa) { f.img = new Image(); f.img.onload = function () { f.capaTela = null; desenhar(f, Date.now() / 1000); }; f.img.src = capa; }
        desenhar(f, Date.now() / 1000);
        acordar();
      },
    };
  })();

  // ----- Enviar: os escolhidos entram numa lista (como a fila dos Estúdios) com capa, título, autor, formato e tamanho
  // (lidos do próprio arquivo, no celular); cada um tem enviar e cancelar, e o cabeçalho tem enviar todos e cancelar
  // todos. A barra de progresso só aparece ao mandar enviar. Envia um por vez -----
  var itens = [];
  var timerEsvaziar = 0;
  var enviando = null;
  var escuroMq2 = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
  function botaoMini(classe, nomeIcone, rotulo, acao) {
    var b = criar('button', 'mini ' + classe);
    b.type = 'button';
    b.setAttribute('aria-label', rotulo); b.title = rotulo;
    b.appendChild(icone(nomeIcone));
    b.addEventListener('click', acao);
    return b;
  }
  // Barra na cor da capa (getCoverProgressStyle dos Estúdios)
  function corDaBarra(item) {
    var M = window.PlayerMetadados;
    if (!M) return;
    var p = M.getCoverProgressStyle(item.cor || '#0066CC', Boolean(escuroMq2 && escuroMq2.matches));
    item.li.style.setProperty('--trilho', p.trackBg);
    item.li.style.setProperty('--preenche', p.barFill);
    item.li.style.setProperty('--brilho', p.barShadow);
  }
  function estadoItem(item, texto, pct) {
    var andando = item.status === 'fila' || item.status === 'enviando';
    if (andando && !item.progresso.parentNode) item.corpo.appendChild(item.progresso);
    if (!andando && item.progresso.parentNode) item.progresso.remove();
    item.estado.textContent = texto;
    item.pct.textContent = item.status === 'enviando' ? (pct || 0) + '%' : '';
    item.barra.style.width = Math.max(2, Math.min(100, pct || 0)) + '%';
    item.resultado.hidden = !(item.status === 'ok' || item.status === 'erro');
    item.resultado.textContent = item.status === 'ok' || item.status === 'erro' ? texto : '';
    item.resultado.className = 'resultado ' + (item.status === 'ok' ? 'ok' : 'falhou');
    item.btEnviar.hidden = !(item.status === 'pronto' || item.status === 'erro');
    atualizarCabecalho();
  }
  function atualizarCabecalho() {
    var pendentes = itens.some(function (i) { return i.status !== 'ok'; });
    var acoes = el('acoes-envio');
    if (acoes.hidden === pendentes) {
      acoes.hidden = !pendentes;
      if (pendentes) { var p = acoes.firstElementChild; p.classList.remove('surge'); void p.offsetWidth; p.classList.add('surge'); }
    }
    el('enviar-todos').disabled = !itens.some(function (i) { return i.status === 'pronto' || i.status === 'erro'; });
    var tela = el('tela-enviar');
    var com = itens.length > 0;
    clearTimeout(timerEsvaziar);
    if (com && !tela.classList.contains('com-envios')) { tela.classList.add('com-envios'); requestAnimationFrame(luz.acordar); }
    // Saiu o último: primeiro o card encolhe até sumir; só depois a luz volta a ocupar a área toda
    else if (!com && tela.classList.contains('com-envios')) timerEsvaziar = setTimeout(function () {
      if (itens.length) return;
      tela.classList.remove('com-envios'); requestAnimationFrame(luz.acordar);
    }, 260);
  }
  function tirar(item) {
    if (item.xhr) { try { item.xhr.abort(); } catch (e) {} }
    itens = itens.filter(function (i) { return i !== item; });
    // Sai encolhendo até sumir, rápido; ao mesmo tempo o espaço fecha e os de baixo sobem suavemente
    var li = item.li, ocupa = li.offsetHeight + 16;
    li.style.pointerEvents = 'none';
    li.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(0.4)', opacity: 0 }], { duration: 200, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' });
    li.animate([{ marginBottom: '0px' }, { marginBottom: -ocupa + 'px' }], { duration: 260, easing: 'cubic-bezier(0.3, 0, 0.2, 1)', fill: 'forwards' })
      .onfinish = function () { li.remove(); };
    if (enviando === item) { enviando = null; proximoEnvio(); }
    atualizarCabecalho();
  }
  function enfileirar(item) {
    if (item.status !== 'pronto' && item.status !== 'erro') return;
    item.status = 'fila';
    estadoItem(item, t('na_fila'), 0);
    proximoEnvio();
  }
  function proximoEnvio() {
    if (enviando) return;
    var item = itens.filter(function (i) { return i.status === 'fila'; }).pop();
    if (!item) return;
    enviando = item;
    item.status = 'enviando';
    estadoItem(item, t('enviando', { p: 0 }).replace(/\s*0%$/, ''), 0);
    var xhr = new XMLHttpRequest();
    item.xhr = xhr;
    xhr.open('POST', '/api/enviar');
    xhr.setRequestHeader('X-Nome', encodeURIComponent(item.arquivo.name));
    xhr.upload.onprogress = function (e) {
      if (!e.lengthComputable) return;
      var p = Math.floor((e.loaded / e.total) * 100);
      estadoItem(item, t('enviando', { p: p }).replace(/\s*\d+%$/, ''), p);
    };
    function fim(ok, chave) {
      item.xhr = null;
      item.status = ok ? 'ok' : 'erro';
      estadoItem(item, t(chave), ok ? 100 : 0);
      if (enviando === item) enviando = null;
      if (ok) setTimeout(carregar, 2500);
      proximoEnvio();
    }
    xhr.onload = function () {
      var erro = '';
      try { erro = JSON.parse(xhr.responseText).erro || ''; } catch (e) {}
      if (xhr.status === 200) return fim(true, 'enviado');
      if (xhr.status === 401) return fim(false, 'erro_acesso');
      var mapa = { formato: 'erro_formato', grande: 'erro_grande', app: 'erro_app', disco: 'erro_disco' };
      fim(false, mapa[erro] || 'erro_rede');
    };
    xhr.onerror = function () { fim(false, 'erro_rede'); };
    xhr.send(item.arquivo);
  }
  function novoItem(arquivo) {
    var li = criar('li', 'envio');
    var fundo = criar('canvas', 'envio-fundo');
    fundo.setAttribute('aria-hidden', 'true');
    li.appendChild(fundo);
    var linha = criar('div', 'envio-linha');
    var capa = criar('div', 'envio-capa');
    capa.appendChild(icone('musica'));
    linha.appendChild(capa);
    var corpo = criar('div', 'envio-corpo');
    var topo = criar('div', 'envio-topo');
    var nomes = criar('div', 'envio-nomes');
    var nome = criar('p', 'nome', arquivo.name.replace(/\.[^.]+$/, ''));
    var autor = criar('p', 'autor', '');
    autor.hidden = true;
    var ext = (arquivo.name.match(/\.([^.]+)$/) || [])[1] || '';
    nomes.appendChild(nome); nomes.appendChild(autor);
    nomes.appendChild(criar('p', 'info', [ext.toUpperCase(), tamanho(arquivo.size)].filter(Boolean).join(' · ')));
    topo.appendChild(nomes);
    var botoes = criar('div', 'envio-botoes');
    var item = { arquivo: arquivo, li: li, corpo: corpo, status: 'pronto', cor: null };
    item.btEnviar = botaoMini('azul', 'pcEnviar', t('enviar_um'), function () { enfileirar(item); });
    botoes.appendChild(item.btEnviar);
    botoes.appendChild(botaoMini('vermelho', 'x', t('cancelar'), function () { tirar(item); }));
    topo.appendChild(botoes);
    corpo.appendChild(topo);
    item.resultado = criar('p', 'resultado');
    item.resultado.hidden = true;
    corpo.appendChild(item.resultado);
    var prog = criar('div', 'envio-progresso');
    var est = criar('div', 'envio-estado');
    item.estado = criar('span', '', '');
    item.pct = criar('b', '', '');
    est.appendChild(item.estado); est.appendChild(item.pct);
    prog.appendChild(est);
    var barra = criar('div', 'barra');
    item.barra = criar('i');
    barra.appendChild(item.barra);
    prog.appendChild(barra);
    item.progresso = prog;
    linha.appendChild(corpo);
    li.appendChild(linha);
    el('envios').insertBefore(li, el('envios').firstChild);
    li.style.visibility = 'hidden'; // aparece quando a luz o lançar na lista
    itens.push(item);
    estadoItem(item, '', null);
    // Até a vez dele, não ocupa espaço (a lista não se mexe)
    li.style.marginBottom = -(li.offsetHeight + 16) + 'px';
    fundos.pintar(fundo, '#0066CC', null);
    corDaBarra(item);
    // Capa e metadados, lidos do arquivo com o mesmo leitor do Player
    item.lido = !window.PlayerMetadados ? Promise.resolve() : window.PlayerMetadados.lerAudiobook(arquivo).then(function (m) {
        if (m.titulo) nome.textContent = m.titulo;
        if (m.autor && !/^autor desconhecido$/i.test(m.autor)) { autor.textContent = m.autor; autor.hidden = false; }
        if (m.capa) {
          var img = criar('img'); img.alt = ''; img.src = m.capa;
          capa.textContent = ''; capa.appendChild(img);
        }
        item.cor = m.cor || null;
        fundos.pintar(fundo, item.cor || '#0066CC', m.capa || null);
        corDaBarra(item);
      }).catch(function () {});
    return item;
  }

  // ----- Entrada dos itens: a luz "cospe" cada um na lista. O texto de escolher some rápido; o item nasce
  // minúsculo dentro da luz, que ganha a cor da capa; ele cresce ali e é lançado até o lugar na lista, os outros
  // abrindo espaço; no fim a luz volta aos azuis e o texto reaparece -----
  var filaCuspir = Promise.resolve(), cuspindo = 0;
  var MOLA_CUSPE = 'linear(0, 0.035, 0.13, 0.27, 0.43, 0.59, 0.73, 0.85, 0.94, 1.0, 1.04, 1.06, 1.065, 1.06, 1.05, 1.035, 1.02, 1.01, 1.0, 0.995, 0.993, 0.994, 0.996, 0.998, 1)';
  function esperar(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function cuspir(item) {
    var zona = el('zona'), li = item.li;
    var reduz = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Os cards que já estavam: onde estavam antes deste entrar
    cuspindo++;
    zona.classList.add('cuspindo');
    // A capa demora um pouco para ser lida: espera até 700 ms por ela, para a luz já ganhar a cor certa
    return Promise.race([item.lido, esperar(400)]).then(function () {
      luz.tingir(item.cor || '#0066CC');
      if (reduz) { li.style.visibility = ''; li.style.marginBottom = ''; return esperar(200); }
      var fim = li.getBoundingClientRect(), z = zona.getBoundingClientRect();
      var dx = (z.left + z.width / 2) - (fim.left + fim.width / 2);
      var dy = (z.top + z.height / 2) - (fim.top + fim.height / 2);
      li.style.visibility = '';
      li.style.zIndex = '2';
      var anim = li.animate([
        { transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(0.04)', opacity: 0, filter: 'blur(6px)', easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)' },
        { transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(0.26)', opacity: 1, filter: 'blur(0px)', offset: 0.3, easing: MOLA_CUSPE },
        { transform: 'none', opacity: 1, filter: 'blur(0px)' },
      ], { duration: 640, fill: 'backwards' });
      // Quando o item já está no meio do caminho (tamanho médio), a luz volta aos azuis
      setTimeout(function () { luz.tingir(null); }, 300);
      // O espaço dele na lista abre aos poucos, enquanto ele chega: até sair da luz os outros ficam parados (a margem
      // negativa o deixa por cima deles); depois descem no ritmo em que ele ocupa o lugar
      var ocupa = li.offsetHeight + 16;
      li.style.marginBottom = '';
      li.animate([
        { marginBottom: -ocupa + 'px' },
        { marginBottom: -ocupa + 'px', offset: 0.34, easing: 'cubic-bezier(0.25, 0.8, 0.25, 1)' },
        { marginBottom: '0px' },
      ], { duration: 640 });
      return new Promise(function (r) { anim.onfinish = r; anim.oncancel = r; setTimeout(r, 760); }).then(function () { li.style.zIndex = ''; });
    }).then(function () {
      cuspindo--;
      if (cuspindo === 0) {
        setTimeout(function () { if (!cuspindo) zona.classList.remove('cuspindo'); }, 80);
      }
    });
  }
  el('escolher').addEventListener('change', function (e) {
    Array.prototype.forEach.call(e.target.files || [], function (arquivo, i) {
      var item = novoItem(arquivo);
      // Um depois do outro, com um pequeno intervalo (a luz troca de cor a cada um)
      filaCuspir = filaCuspir.then(function () { return cuspir(item); });
    });
    e.target.value = '';
  });
  el('enviar-todos').addEventListener('click', function () { itens.slice().reverse().forEach(enfileirar); });
  el('cancelar-todos').addEventListener('click', function () { itens.filter(function (i) { return i.status !== 'ok'; }).forEach(tirar); });

  mostrar((location.hash || '').slice(1) || 'enviar');
})();
