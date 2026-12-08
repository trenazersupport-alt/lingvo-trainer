/* === ГЛАВНАЯ ВИТРИНА И ХАБ КУРСОВ (home.page.js) === */
window.HomePage = {
  cards: [
    { img: '1.jpg', lang: 'EN', code: 'en-US', phrase: 'Every small step builds your fluency.', translit: '[эври смол степ билдз ё флуэнси]', meaning: 'Каждый маленький шаг строит твою беглость речи.' },
    { img: '2.jpg', lang: 'EN', code: 'en-US', phrase: 'Mistakes are proof that you are trying.', translit: '[мистэйкс а пруф зэт ю а траинг]', meaning: 'Ошибки — это доказательство того, что ты стараешься.' },
    { img: '3.jpg', lang: 'KO', code: 'ko-KR', phrase: '시작이 반이다.', translit: '[сиджаги панида]', meaning: 'Хорошее начало — половина дела.' },
    { img: '4.jpg', lang: 'KO', code: 'ko-KR', phrase: '천 리 길도 한 걸음부터.', translit: '[чхон ли гильдо хан горымбутхо]', meaning: 'Путь в тысячу ли начинается с одного шага.' },
    { img: '5.jpg', lang: 'EN', code: 'en-US', phrase: 'I can handle it.', translit: '[ай кэн хэндл ит]', meaning: 'Я справлюсь с этим.' },
    { img: '6.jpg', lang: 'KO', code: 'ko-KR', phrase: '포기하지 않으면 반드시 이루어진다.', translit: '[пхогихаджи анымён пандыси ируоджинда]', meaning: 'Если не сдаваться, мечта обязательно сбудется.' }
  ],

  speakCard(cardEl, text, langCode) {
    document.querySelectorAll('.lt-art-card.is-speaking').forEach(el => el.classList.remove('is-speaking'));
    cardEl.classList.add('is-speaking');

    if (!('speechSynthesis' in window)) {
      setTimeout(() => cardEl.classList.remove('is-speaking'), 1200);
      return;
    }

    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = langCode;
    u.rate = 0.92;
    u.onend = () => cardEl.classList.remove('is-speaking');
    u.onerror = () => cardEl.classList.remove('is-speaking');
    window.speechSynthesis.speak(u);
  },

  render(root) {
    document.body.classList.remove('theme-ko', 'theme-en');

    const cardsHtml = this.cards.map(c =>
      '<div class="lt-art-card" style="background-image:url(\'' + c.img + '\');" ' +
        'title="Нажмите, чтобы прослушать" ' +
        'onclick="HomePage.speakCard(this, \'' + c.phrase.replace(/'/g, "\\'") + '\', \'' + c.code + '\')">' +
        '<span class="lt-art-badge">' + c.lang + '</span>' +
        '<div class="lt-art-hover-panel">' +
          '<div class="lt-art-phrase">' + c.phrase + '</div>' +
          '<div class="lt-art-translit">' + c.translit + '</div>' +
          '<div class="lt-art-meaning">' + c.meaning + '</div>' +
        '</div>' +
      '</div>'
    ).join('');

        root.innerHTML =
      '<div style="width:100%; max-width:960px; margin:0 auto;">' +
        '<div class="lt-showcase-grid">' + cardsHtml + '</div>' +
        '<div style="margin-top:16px; display:flex; justify-content:center;">' +
          '<button type="button" class="lt-glass-drop-item" style="max-width:460px; background:rgba(12,14,20,0.86); backdrop-filter:blur(12px); border:1px solid rgba(220,38,38,0.45); padding:13px 18px; display:flex; justify-content:space-between; align-items:center;" onclick="Router.go(\'rating\')">' +
            '<div>' +
              '<div class="lt-glass-drop-title">Рейтинг учеников</div>' +
              '<div class="lt-glass-drop-sub">Топ 100 / 500 / 1000 и кардиограмма достижений</div>' +
            '</div>' +
            '<span style="color:#fcd34d; font-weight:800;">✦ →</span>' +
          '</button>' +
        '</div>' +
      '</div>';
  },

  renderCourseHub(root, lang) {
    const isKo = lang === 'ko';
    document.body.classList.remove('theme-ko', 'theme-en');
    document.body.classList.add(isKo ? 'theme-ko' : 'theme-en');

    const title = isKo ? 'Курс корейского языка (KR)' : 'Курс английского языка (GB)';

    const learnItems = [
      { title: 'База слов', desc: 'Карточки с озвучкой, примерами и начислением +10 XP', onClick: "Router.go('words', { lang: '" + lang + "' })" },
      { title: 'Личный словарь', desc: 'Твои сохранённые слова и сложные термины', onClick: "Router.go('dictionary', { lang: '" + lang + "' })" },
    ];
       if (isKo) {
     learnItems.push({ title: 'Корни слов (Ханча)', desc: 'Иероглифическая основа корейской лексики', onClick: "Router.go('hanja')" });
    }
    learnItems.push(
      { title: 'Грамматика', desc: 'Конструкции, частицы и живые примеры', onClick: "Router.go('grammar', { lang: '" + lang + "' })" },
      { title: 'Тренировка голоса', desc: 'Проверка произношения через микрофон (+5 XP)', onClick: "Router.go('voice', { lang: '" + lang + "' })" }
    );

    const practiceItems = [
      { title: 'Игры', desc: 'Вопрос-ответ и аркадный призрачный забег (+15 XP)', onClick: "Router.go('games', { lang: '" + lang + "' })" },
      { title: 'Аудио-книги', desc: 'Тренировка восприятия на слух' },
      { title: 'Видеоразборы', desc: 'Скоро', soon: true },
      { title: 'Чаты и ИИ-помощник', desc: 'Практика диалогов и разбор ошибок' },
      { title: 'Рейтинг учеников', desc: 'Твоя позиция в общей лиге', onClick: "Router.go('rating')" }
    ];

    const renderGroup = (heading, list) =>
      '<div style="margin-bottom:20px;">' +
        '<div style="font-size:0.76rem; text-transform:uppercase; letter-spacing:1px; color:#9ca3af; font-weight:700; margin-bottom:8px;">' + heading + '</div>' +
        '<div style="display:flex; flex-direction:column; gap:7px;">' +
          list.map(it =>
            '<button class="lt-glass-drop-item" style="background:rgba(12,14,20,0.82); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.16); padding:12px 15px;" ' +
              (it.onClick ? 'onclick="' + it.onClick + '"' : '') + '>' +
              '<span class="lt-glass-drop-title">' + it.title + (it.soon ? ' <span style="color:#9ca3af; font-size:0.72rem;">(скоро)</span>' : '') + '</span>' +
              '<span class="lt-glass-drop-sub">' + it.desc + '</span>' +
            '</button>'
          ).join('') +
        '</div>' +
      '</div>';

    const switcherHtml =
      '<div style="display:inline-flex; background:rgba(0,0,0,0.45); border:1px solid rgba(255,255,255,0.14); border-radius:6px; padding:3px; gap:3px;">' +
        '<button type="button" onclick="Router.go(\'course\', { lang: \'ko\' })" style="padding:5px 11px; border:none; border-radius:4px; font-size:0.78rem; font-weight:700; cursor:pointer; transition:0.18s; ' +
          (isKo ? 'background:#dc2626; color:#fff;' : 'background:transparent; color:#9ca3af;') + '">KR Корейский</button>' +
        '<button type="button" onclick="Router.go(\'course\', { lang: \'en\' })" style="padding:5px 11px; border:none; border-radius:4px; font-size:0.78rem; font-weight:700; cursor:pointer; transition:0.18s; ' +
          (!isKo ? 'background:#dc2626; color:#fff;' : 'background:transparent; color:#9ca3af;') + '">GB Английский</button>' +
      '</div>';

    root.innerHTML =
      '<div style="width:100%; max-width:580px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:18px; background:rgba(12,14,20,0.84); backdrop-filter:blur(12px); padding:12px 16px; border:1px solid rgba(220,38,38,0.45); border-radius:6px;">' +
          '<div>' +
            '<h2 style="font-size:1.15rem; margin:0;">' + title + '</h2>' +
          '</div>' +
          '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">' +
            switcherHtml +
          '</div>' +
        '</div>' +
        renderGroup('Обучение', learnItems) +
        renderGroup('Практика и сообщество', practiceItems) +
      '</div>';
  }
};

