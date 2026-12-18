// Página que o celular abre pelo QR code: baixa audiobooks do computador e envia do celular para o computador.
// Servida pelo próprio app do computador (electron/celular.cjs); sem internet e sem bibliotecas externas.
(function () {
  'use strict';

  var TEXTOS = {
    pt: {
      pc: 'Conectado a {pc}',
      enviar_titulo: 'Enviar para o computador',
      enviar_sub: 'Os audiobooks entram direto na biblioteca do Player do computador.',
      enviar_botao: 'Escolher audiobooks',
      baixar_titulo: 'Baixar do computador',
      baixar_sub: 'Depois de baixar, abra o Player no celular e adicione o arquivo.',
      busca: 'Buscar na biblioteca',
      baixar: 'Baixar',
      contagem_um: '1 livro', contagem_muitos: '{n} livros',
      vazio: 'Nenhum audiobook com arquivo no computador ainda.',
      nada_achado: 'Nada encontrado.',
      enviando: 'Enviando… {p}%',
      enviado: 'Enviado. Já está na biblioteca do computador.',
      erro_formato: 'Este arquivo não é um audiobook.',
      erro_grande: 'Arquivo grande demais.',
      erro_app: 'O Player do computador está fechado.',
      erro_disco: 'O computador está sem espaço.',
      erro_rede: 'A conexão caiu. Confira se o celular e o computador estão no mesmo Wi-Fi e tente de novo.',
      erro_acesso: 'Acesso encerrado no computador. Escaneie o QR code de novo.',
      erro_lista: 'Não deu para falar com o computador. Ele está ligado e com o Player aberto?',
      tentar: 'Tentar de novo',
      dica_ios: 'No iPhone, o arquivo baixado vai para o app Arquivos › Downloads. No Player, toque em Adicionar e escolha o arquivo de lá.',
      dica_android: 'No Android, o arquivo baixado vai para a pasta Downloads. No Player, toque em Adicionar e escolha o arquivo de lá.',
    },
    en: {
      pc: 'Connected to {pc}',
      enviar_titulo: 'Send to computer',
      enviar_sub: 'Audiobooks go straight into the Player library on the computer.',
      enviar_botao: 'Choose audiobooks',
      baixar_titulo: 'Download from computer',
      baixar_sub: 'After downloading, open the Player on your phone and add the file.',
      busca: 'Search the library',
      baixar: 'Download',
      contagem_um: '1 book', contagem_muitos: '{n} books',
      vazio: 'No audiobooks with a file on the computer yet.',
      nada_achado: 'Nothing found.',
      enviando: 'Sending… {p}%',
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
      pc: 'Conectado a {pc}',
      enviar_titulo: 'Enviar al ordenador',
      enviar_sub: 'Los audiolibros entran directo en la biblioteca del Player del ordenador.',
      enviar_botao: 'Elegir audiolibros',
      baixar_titulo: 'Descargar del ordenador',
      baixar_sub: 'Después de descargar, abre el Player en el móvil y añade el archivo.',
      busca: 'Buscar en la biblioteca',
      baixar: 'Descargar',
      contagem_um: '1 libro', contagem_muitos: '{n} libros',
      vazio: 'Todavía no hay audiolibros con archivo en el ordenador.',
      nada_achado: 'No se encontró nada.',
      enviando: 'Enviando… {p}%',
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
      pc: 'Подключено к {pc}',
      enviar_titulo: 'Отправить на компьютер',
      enviar_sub: 'Аудиокниги попадут прямо в библиотеку Player на компьютере.',
      enviar_botao: 'Выбрать аудиокниги',
      baixar_titulo: 'Скачать с компьютера',
      baixar_sub: 'После загрузки откройте Player на телефоне и добавьте файл.',
      busca: 'Поиск в библиотеке',
      baixar: 'Скачать',
      contagem_um: '1 книга', contagem_muitos: 'Книг: {n}',
      vazio: 'На компьютере пока нет аудиокниг с файлом.',
      nada_achado: 'Ничего не найдено.',
      enviando: 'Отправка… {p}%',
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
      pc: 'متصل بـ {pc}',
      enviar_titulo: 'إرسال إلى الكمبيوتر',
      enviar_sub: 'تدخل الكتب الصوتية مباشرة إلى مكتبة Player على الكمبيوتر.',
      enviar_botao: 'اختيار كتب صوتية',
      baixar_titulo: 'تنزيل من الكمبيوتر',
      baixar_sub: 'بعد التنزيل، افتح Player على الهاتف وأضف الملف.',
      busca: 'البحث في المكتبة',
      baixar: 'تنزيل',
      contagem_um: 'كتاب واحد', contagem_muitos: '{n} كتب',
      vazio: 'لا توجد بعد كتب صوتية بملف على الكمبيوتر.',
      nada_achado: 'لم يتم العثور على شيء.',
      enviando: 'جارٍ الإرسال… {p}%',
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

  var idioma = (navigator.language || 'en').slice(0, 2).toLowerCase();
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
  // Ícones (traço no estilo Lucide), criados por código porque a página não carrega bibliotecas
  var ICONES = {
    baixar: 'M12 3v12M7 10l5 5 5-5M5 21h14',
    enviar: 'M12 21V9M7 14l5-5 5 5M5 3h14',
    tentar: 'M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5',
  };
  function icone(nome) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'icone');
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', ICONES[nome]);
    svg.appendChild(p);
    return svg;
  }
  function comIcone(elemento, nome, texto) {
    elemento.textContent = '';
    elemento.appendChild(icone(nome));
    elemento.appendChild(criar('span', '', texto));
    return elemento;
  }
  function criar(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  }
  function tamanho(bytes) {
    if (bytes >= 1024 * 1024 * 1024) return (bytes / 1024 / 1024 / 1024).toFixed(1) + ' GB';
    if (bytes >= 1024 * 1024) return Math.round(bytes / 1024 / 1024) + ' MB';
    return Math.max(1, Math.round(bytes / 1024)) + ' KB';
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (e) { e.textContent = t(e.getAttribute('data-t')); });
  comIcone(document.querySelector('[data-t="enviar_botao"]'), 'enviar', t('enviar_botao'));
  el('busca').placeholder = t('busca');
  var iPhone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  el('dica').textContent = t(iPhone ? 'dica_ios' : 'dica_android');

  // ----- Baixar -----
  var todos = [];
  function desenhar() {
    var termo = el('busca').value.trim().toLowerCase();
    var lista = todos.filter(function (l) { return !termo || (l.titulo + ' ' + l.autor).toLowerCase().indexOf(termo) !== -1; });
    var ul = el('livros');
    ul.textContent = '';
    lista.forEach(function (l) {
      var li = criar('li', 'livro');
      if (l.capa) {
        var img = criar('img', 'capa');
        img.alt = '';
        img.loading = 'lazy';
        img.src = '/api/capa/' + encodeURIComponent(l.id);
        li.appendChild(img);
      } else {
        li.appendChild(criar('div', 'capa', (l.titulo || '?').trim().charAt(0).toUpperCase()));
      }
      var info = criar('div', 'info');
      info.appendChild(criar('div', 'titulo', l.titulo));
      if (l.autor) info.appendChild(criar('div', 'detalhe', l.autor));
      info.appendChild(criar('div', 'detalhe', [l.formato, tamanho(l.tamanho)].filter(Boolean).join(' · ')));
      li.appendChild(info);
      var a = comIcone(criar('a', 'botao'), 'baixar', t('baixar'));
      a.href = '/api/arquivo/' + encodeURIComponent(l.id);
      a.setAttribute('download', '');
      li.appendChild(a);
      ul.appendChild(li);
    });
    var vazio = el('vazio');
    vazio.hidden = lista.length > 0;
    vazio.textContent = todos.length ? t('nada_achado') : t('vazio');
    el('contagem').textContent = todos.length === 1 ? t('contagem_um') : t('contagem_muitos', { n: todos.length });
    el('busca').hidden = todos.length < 6;
  }
  function carregar() {
    var vazio = el('vazio');
    fetch('/api/livros', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) {
        if (r.status === 401) throw new Error('acesso');
        if (!r.ok) throw new Error('lista');
        return r.json();
      })
      .then(function (dados) {
        el('pc').textContent = t('pc', { pc: dados.pc || '' });
        todos = (dados.livros || []).sort(function (a, b) { return a.titulo.localeCompare(b.titulo, idioma); });
        desenhar();
      })
      .catch(function (e) {
        el('livros').textContent = '';
        vazio.hidden = false;
        vazio.textContent = t(e.message === 'acesso' ? 'erro_acesso' : 'erro_lista');
        if (e.message !== 'acesso') {
          var b = comIcone(criar('button', 'botao'), 'tentar', t('tentar'));
          b.type = 'button';
          b.style.marginTop = '12px';
          b.onclick = carregar;
          vazio.appendChild(document.createElement('br'));
          vazio.appendChild(b);
        }
      });
  }
  el('busca').addEventListener('input', desenhar);
  // Ao voltar para a página (o celular congela abas em segundo plano), atualiza a lista
  document.addEventListener('visibilitychange', function () { if (!document.hidden) carregar(); });
  carregar();

  // ----- Enviar (um arquivo por vez, com progresso) -----
  var fila = [];
  var ocupado = false;
  function proximo() {
    if (ocupado || !fila.length) return;
    ocupado = true;
    var item = fila.shift();
    var xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/enviar');
    xhr.setRequestHeader('X-Nome', encodeURIComponent(item.arquivo.name));
    xhr.upload.onprogress = function (e) {
      if (!e.lengthComputable) return;
      var p = Math.floor((e.loaded / e.total) * 100);
      item.barra.style.width = p + '%';
      item.estado.textContent = t('enviando', { p: p });
    };
    function fim(ok, chave) {
      item.estado.textContent = t(chave);
      item.estado.className = 'detalhe ' + (ok ? 'ok' : 'falhou');
      item.barra.parentNode.hidden = true;
      ocupado = false;
      if (ok) setTimeout(carregar, 2500);
      proximo();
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
  el('escolher').addEventListener('change', function (e) {
    Array.prototype.forEach.call(e.target.files || [], function (arquivo) {
      var li = criar('li', 'envio');
      li.appendChild(criar('div', 'titulo', arquivo.name));
      var estado = criar('div', 'detalhe', tamanho(arquivo.size));
      li.appendChild(estado);
      var barra = criar('div', 'barra');
      var i = criar('i');
      barra.appendChild(i);
      li.appendChild(barra);
      el('envios').appendChild(li);
      fila.push({ arquivo: arquivo, estado: estado, barra: i });
    });
    e.target.value = '';
    proximo();
  });
})();
