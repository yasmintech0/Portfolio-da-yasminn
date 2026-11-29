/* ==========================================================================
   Portfólio Acadêmico — Yasmin Silva
   Índice
   1. Constantes e conteúdo padrão     5. Telas (home, quem sou eu, disciplinas)
   2. Estado e persistência           6. Renderização e rotas
   3. Utilitários                     7. Ações (editar, imagens, backup)
   4. Componentes de interface        8. Eventos e inicialização
   ========================================================================== */
(function () {
  'use strict';

  /* 1. CONSTANTES E CONTEÚDO PADRÃO ======================================= */
  var STORAGE_KEY = 'portfolio_yasmin_v1';
  var MODE_KEY = STORAGE_KEY + '_m';

  var DEFAULT_NAME = 'Yasmin Silva — 3º D';
  var DEFAULT_INTRO = 'Este portfólio acompanha meu desenvolvimento acadêmico ao longo do ano, reunindo o que aprendi, os projetos que criei e minhas reflexões em cada disciplina.';

  var SUBJECTS = [
    'Testes de Back-End',
    'Interação com APIs',
    'Projeto de Front-End',
    'Projeto de Back-End',
    'Desenvolvimento de APIs',
    'Codificação para Front-End',
    'Banco de Dados',
    'Codificação para Back-End'
  ];

  /* Blocos de cada disciplina. media: true = aceita links e prints */
  var SECTIONS = [
    { id: 'fund', title: 'Fundamentos Teóricos', ph: 'Quais conceitos você estudou? Explique com suas palavras.' },
    { id: 'part', title: 'Participação em Sala de Aula', ph: 'Como você participou das aulas, debates e atividades?' },
    { id: 'proj', title: 'Projetos e Trabalhos Desenvolvidos', media: true, ph: 'Descreva os projetos e trabalhos desenvolvidos e o que você fez em cada um.' },
    { id: 'refl', title: 'Reflexão Crítica', ph: 'O que deu certo, o que foi difícil e o que você faria diferente ao longo do ano?' },
    { id: 'conx', title: 'Conexões Interdisciplinares', ph: 'Como esta disciplina se conecta com as outras matérias do curso?' },
    { id: 'vida', title: 'Aprendizados da Escola para a Vida', ph: 'O que você leva desta disciplina para a vida profissional e pessoal?' }
  ];

  /* Campos da página "Quem Sou Eu?": [id, título, placeholder] */
  var ABOUT_FIELDS = [
    ['bio', 'Minha biografia', 'Conte quem você é, de onde vem e o que gosta de fazer.'],
    ['obj', 'Objetivos acadêmicos', 'Onde você quer chegar com os estudos?'],
    ['tec', 'Interesses em tecnologia', 'Quais áreas de tecnologia mais despertam sua curiosidade?']
  ];


  /* 2. ESTADO E PERSISTÊNCIA ============================================== */
  /* t = textos · l = listas de links/imagens por bloco · i = imagens avulsas (foto) */
  var data = { t: {}, l: {}, i: {} };
  var editing = true;
  var pendingUpload = null;
  var saveTimer = null;

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) data = Object.assign(data, JSON.parse(raw));
      var mode = localStorage.getItem(MODE_KEY);
      editing = mode === null ? true : mode === '1';
    } catch (e) {
      editing = true;
    }
  }

  function setStatus(text) {
    $('#st').textContent = text;
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setStatus('Salvo ✓');
    } catch (e) {
      setStatus('Armazenamento cheio — faça backup');
    }
  }


  /* 3. UTILITÁRIOS ======================================================== */
  function $(selector) {
    return document.querySelector(selector);
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function isSafeUrl(url) {
    return /^https?:\/\//i.test(url);
  }

  /* Executa uma mudança, redesenha a tela e mantém a rolagem */
  function mutate(change) {
    var y = window.scrollY;
    change();
    render();
    window.scrollTo(0, y);
  }


  /* 4. COMPONENTES DE INTERFACE =========================================== */
  function editable(key, placeholder, cls, fallback) {
    var value = data.t[key] != null ? data.t[key] : fallback;
    return '<div class="ed ' + (cls || '') + '" data-k="' + key + '" data-ph="' + esc(placeholder) + '"' +
      (editing ? ' contenteditable="true"' : '') + '>' + esc(value) + '</div>';
  }

  function divider() {
    return '<div class="div" aria-hidden="true"><svg><use href="#fl"/></svg></div>';
  }

  function mediaBlock(key) {
    var items = data.l[key] || [];
    var list = items.map(function (item, i) {
      var remove = '<button class="x" type="button" aria-label="Remover" data-action="remove" data-k="' + key + '" data-i="' + i + '">×</button>';
      if (item.src) {
        return '<div class="it"><img src="' + esc(item.src) + '" alt="Print do projeto">' + remove + '</div>';
      }
      if (!isSafeUrl(item.url)) return '';
      return '<div class="it"><a class="lk" href="' + esc(item.url) + '" target="_blank" rel="noopener">🔗 ' + esc(item.label) + '</a>' + remove + '</div>';
    }).join('');

    return '<div class="media">' + list + '</div>' +
      '<div class="tools">' +
        '<button class="btn" type="button" data-action="add-link" data-k="' + key + '">+ Link (GitHub)</button>' +
        '<button class="btn" type="button" data-action="add-image" data-k="' + key + '">+ Print / imagem</button>' +
      '</div>';
  }

  function renderNav(current) {
    var links = [['home', 'Início'], ['quem', 'Quem Sou Eu?']].concat(
      SUBJECTS.map(function (name, i) { return ['d' + i, name]; })
    );
    $('#nav').innerHTML = links.map(function (l) {
      return '<a href="#' + l[0] + '"' + (l[0] === current ? ' class="on"' : '') + '>' + l[1] + '</a>';
    }).join('');
  }

  function renderBrand() {
    var name = data.t['home.nome'] != null ? data.t['home.nome'] : 'Yasmin Silva';
    $('#brand-name').textContent = name.split(/[\s—]/)[0] || 'Portfólio';
  }


  /* 5. TELAS ============================================================== */
  function homeView() {
    var cards = SUBJECTS.map(function (name, i) {
      return '<a class="sc" href="#d' + i + '"><b>' + name + '</b><span>Disciplina ' + (i + 1) + ' de 8</span></a>';
    }).join('');

    return '<section class="hero">' +
        '<svg class="fl fl--tl" aria-hidden="true"><use href="#fl"/></svg>' +
        '<svg class="fl fl--tr" aria-hidden="true"><use href="#fl"/></svg>' +
        '<svg class="fl fl--br" aria-hidden="true"><use href="#fl"/></svg>' +
        '<svg class="fl fl--bl" aria-hidden="true"><use href="#fl"/></svg>' +
        '<p class="crumb">Portfólio Acadêmico · Curso Técnico</p>' +
        '<h1>' + editable('home.nome', 'Seu nome — série e turma', '', DEFAULT_NAME) + '</h1>' +
      '</section>' +
      '<section class="card"><h3>Sobre este portfólio</h3>' +
        editable('home.intro', 'Escreva aqui o propósito do seu portfólio.', '', DEFAULT_INTRO) +
      '</section>' +
      divider() +
      '<div class="grid"><a class="sc" href="#quem"><b>Quem Sou Eu?</b><span>Biografia, objetivos e interesses</span></a>' + cards + '</div>';
  }

  function aboutView() {
    var fields = ABOUT_FIELDS.map(function (f) {
      return '<section class="card"><h3>' + f[1] + '</h3>' + editable('quem.' + f[0], f[2], 'big') + '</section>';
    }).join('');

    return '<h1>Quem Sou Eu?</h1><p class="crumb">Seção anual</p>' +
      '<section class="card card--center">' +
        '<div class="photo">' + (data.i.photo ? '' : '<svg aria-hidden="true"><use href="#fl"/></svg>') + '</div>' +
        '<div class="tools tools--center"><button class="btn" type="button" data-action="add-image" data-k="photo">Trocar foto de perfil</button></div>' +
      '</section>' + fields;
  }

  function subjectView(index) {
    var sections = SECTIONS.map(function (sec) {
      var key = 's' + index + sec.id;
      return '<section class="card"><h3>' + sec.title + '</h3>' +
        editable(key, sec.ph, 'big') +
        (sec.media ? mediaBlock(key) : '') +
      '</section>';
    }).join('');

    return '<p class="crumb"><a href="#home">Início</a> / Disciplina ' + (index + 1) + '</p>' +
      '<h1>' + SUBJECTS[index] + '</h1>' + sections;
  }


  /* 6. RENDERIZAÇÃO E ROTAS =============================================== */
  function render() {
    document.body.classList.toggle('edit', editing);
    $('#fab').textContent = editing ? '👁 Modo Visualização' : '✏️ Modo Edição';

    var route = (location.hash || '#home').slice(1);
    var subject = route.match(/^d([0-7])$/);
    if (!subject && route !== 'quem') route = 'home';

    renderBrand();
    renderNav(route);

    var html;
    if (route === 'home') html = homeView();
    else if (route === 'quem') html = aboutView();
    else html = subjectView(+subject[1]);
    $('#app').innerHTML = html;

    var photo = $('.photo');
    if (photo && data.i.photo) photo.style.backgroundImage = 'url("' + data.i.photo + '")';

    window.scrollTo(0, 0);
  }


  /* 7. AÇÕES ============================================================== */
  function toggleMode() {
    editing = !editing;
    try { localStorage.setItem(MODE_KEY, editing ? '1' : '0'); } catch (e) { /* ignora */ }
    mutate(function () {});
  }

  function resetAll() {
    if (!confirm('Apagar tudo e voltar ao padrão? Faça um backup antes.')) return;
    data = { t: {}, l: {}, i: {} };
    save();
    render();
  }

  /* Links e imagens */
  function addLink(key) {
    var label = prompt('Nome do link (ex.: Repositório do projeto)');
    if (!label) return;
    var url = prompt('Endereço (URL)');
    if (!url) return;
    if (!isSafeUrl(url)) url = 'https://' + url;
    mutate(function () {
      (data.l[key] = data.l[key] || []).push({ label: label, url: url });
      save();
    });
  }

  function removeItem(key, index) {
    mutate(function () {
      data.l[key].splice(index, 1);
      save();
    });
  }

  function addImage(key) {
    pendingUpload = key;
    var input = $('#up');
    input.value = '';
    input.click();
  }

  /* Reduz a imagem antes de guardar, para caber no localStorage */
  function handleUpload(event) {
    var file = event.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = pendingUpload === 'photo' ? 400 : 700;
        var scale = Math.min(1, max / Math.max(img.width, img.height));
        var canvas = document.createElement('canvas');
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        var dataUrl = canvas.toDataURL('image/jpeg', 0.75);
        mutate(function () {
          if (pendingUpload === 'photo') data.i.photo = dataUrl;
          else (data.l[pendingUpload] = data.l[pendingUpload] || []).push({ src: dataUrl });
          save();
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  /* Backup */
  function openBackup() {
    $('#bkt').value = JSON.stringify(data);
    $('#bk').classList.add('on');
  }

  function closeBackup() {
    $('#bk').classList.remove('on');
  }

  function copyBackup() {
    var field = $('#bkt');
    field.select();
    var done = function () { setStatus('Backup copiado ✓'); };
    var fallback = function () { document.execCommand('copy'); done(); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(field.value).then(done).catch(fallback);
    } else {
      fallback();
    }
  }

  function importBackup() {
    try {
      var parsed = JSON.parse($('#bkt').value);
      data = { t: parsed.t || {}, l: parsed.l || {}, i: parsed.i || {} };
      save();
      closeBackup();
      render();
    } catch (e) {
      alert('Texto de backup inválido.');
    }
  }

  function importBackupFile(event) {
    var file = event.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      $('#bkt').value = reader.result;
      importBackup();
    };
    reader.readAsText(file);
  }


  /* 8. EVENTOS E INICIALIZAÇÃO ============================================ */
  var ACTIONS = {
    'toggle-mode': toggleMode,
    'reset': resetAll,
    'open-backup': openBackup,
    'close-backup': closeBackup,
    'copy-backup': copyBackup,
    'import-backup': importBackup,
    'add-link': function (d) { addLink(d.k); },
    'add-image': function (d) { addImage(d.k); },
    'remove': function (d) { removeItem(d.k, +d.i); }
  };

  /* Cliques em qualquer elemento com data-action */
  document.addEventListener('click', function (event) {
    var el = event.target.closest('[data-action]');
    var action = el && ACTIONS[el.dataset.action];
    if (action) action(el.dataset);
  });

  /* Salvamento automático ao digitar nos campos editáveis */
  document.addEventListener('input', function (event) {
    var key = event.target.dataset && event.target.dataset.k;
    if (!key) return;
    data.t[key] = event.target.innerText.replace(/\n$/, '');
    setStatus('Salvando…');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 300);
  });

  $('#up').addEventListener('change', handleUpload);
  $('#bkfile').addEventListener('change', importBackupFile);
  window.addEventListener('hashchange', render);

  loadState();
  render();
})();
