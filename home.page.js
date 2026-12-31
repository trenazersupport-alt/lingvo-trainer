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
      '<div class="lt-art-card" style="background-image:url(\'' + c.img + '\'); background-size: cover; background-position: center;" ' +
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

         root.innerHTML = '<div class="lt-showcase-grid">' + cardsHtml + '</div>';
  },

  checkDailyBonus() {
    if (window.AppState && window.AppState.user) {
      setTimeout(async () => {
        try {
          const isClaimed = await window.CloudAuth.checkDailyBonus();
          if (!isClaimed) {
            await window.DailyBonusUI.show();
          }
        } catch (error) {
          console.error('Error checking daily bonus:', error);
        }
      }, 500);
    }
  },

  renderCourseHub(root, lang) {
    const isKo = lang === 'ko';
    document.body.classList.remove('theme-ko', 'theme-en');
    document.body.classList.add(isKo ? 'theme-ko' : 'theme-en');

    const title = isKo ? 'Курс корейского языка (KR)' : 'Курс английского языка (GB)';
    const prof = (window.AppState && AppState.profile) || {};
    const xp = Number(prof.xp || 0);
    const learnedCount = Number(prof.learnedCount || 0);

    const dbWords = (window.WordsDatabase && window.WordsDatabase[lang]) || [];
    const totalWords = dbWords.length || (isKo ? 120 : 150);
    const wordsPct = Math.min(100, Math.round((learnedCount / Math.max(1, totalWords)) * 100));

    const dbGrammar = (window.GrammarDatabase && window.GrammarDatabase[lang]) || [];
    const totalGrammar = dbGrammar.length || 12;
    const grammarDone = Math.min(totalGrammar, Math.floor(learnedCount / 8));
    const grammarPct = Math.min(100, Math.round((grammarDone / Math.max(1, totalGrammar)) * 100));

    const hanjaTotal = (window.HanjaDatabase && Array.isArray(window.HanjaDatabase))
      ? window.HanjaDatabase.length
      : ((window.HanjaDatabase && window.HanjaDatabase.items && window.HanjaDatabase.items.length) || 30);
    const hanjaDone = Math.min(hanjaTotal, Math.floor(learnedCount / 10));
    const hanjaPct = Math.min(100, Math.round((hanjaDone / Math.max(1, hanjaTotal)) * 100));

    const savedWords = Array.isArray(prof.personalDictionary) ? prof.personalDictionary.length : 0;
    const coursePct = Math.min(100, Math.round((wordsPct * 0.6) + (grammarPct * 0.4)));

    const modules = [
      {
        tag: 'ШАГ 1 • ЛЕКСИКА',
        title: 'База слов',
        desc: 'Интерактивные карточки с озвучкой, транскрипцией и примерами.',
        reward: '+10 душ 👻',
        progressText: 'Изучено: ' + Math.min(learnedCount, totalWords) + ' из ' + totalWords,
        pct: wordsPct,
        accent: true,
        actionLabel: 'Учить слова',
        onClick: "Router.go('words', { lang: '" + lang + "' })"
      },
      {
        tag: 'ШАГ 2 • СТРУКТУРА',
        title: 'Грамматика',
        desc: 'Конструкции, частицы, времена и разбор живых предложений.',
        reward: '+15 душ 👻',
        progressText: 'Освоено тем: ' + grammarDone + ' из ' + totalGrammar,
        pct: grammarPct,
        accent: false,
        actionLabel: 'Открыть темы',
        onClick: "Router.go('grammar', { lang: '" + lang + "' })"
      }
    ];

    if (isKo) {
      modules.push({
        tag: 'ШАГ 3 • ИЕРОГЛИФИКА',
        title: 'Корни слов (Ханча)',
        desc: 'Ключевые иероглифические корни для быстрого понимания лексики.',
        reward: '+10 душ 👻',
        progressText: 'Разобрано корней: ' + hanjaDone + ' из ' + hanjaTotal,
        pct: hanjaPct,
        accent: false,
        actionLabel: 'Изучать Ханча',
        onClick: "Router.go('hanja')"
      });
    }

    modules.push(
      {
        tag: isKo ? 'ШАГ 4 • ПРОИЗНОШЕНИЕ' : 'ШАГ 3 • ПРОИЗНОШЕНИЕ',
        title: 'Тренировка голоса',
        desc: 'Проверка дикции и интонации через микрофон в реальном времени.',
        reward: '+5 душ 👻',
        progressText: 'Голосовой тренажёр готов к запуску',
        pct: Math.min(100, Math.round(wordsPct * 0.5)),
        accent: false,
        actionLabel: 'Начать практику',
        onClick: "Router.go('voice', { lang: '" + lang + "' })"
      },
      {
        tag: 'ЛИЧНАЯ КОЛЛЕКЦИЯ',
        title: 'Личный словарь',
        desc: 'Твои сохранённые слова, сложные термины и заметки для повторения.',
        reward: 'Повторение',
        progressText: 'Сохранено слов: ' + savedWords,
        pct: savedWords > 0 ? 100 : 0,
        accent: false,
        actionLabel: 'Открыть словарь',
        onClick: "Router.go('dictionary', { lang: '" + lang + "' })"
      }
    );

    const switcherHtml =
      '<div style="display:inline-flex; background:rgba(0,0,0,0.55); border:1px solid rgba(255,255,255,0.16); padding:3px; gap:3px;">' +
        '<button type="button" onclick="Router.go(\'courses\', { lang: \'ko\' })" style="padding:6px 14px; border:none; border-radius:0; font-size:0.78rem; font-weight:700; cursor:pointer;' +
          (isKo ? 'background:#dc2626; color:#fff;' : 'background:transparent; color:#9ca3af;') + '">KR Корейский</button>' +
        '<button type="button" onclick="Router.go(\'courses\', { lang: \'en\' })" style="padding:6px 14px; border:none; border-radius:0; font-size:0.78rem; font-weight:700; cursor:pointer;' +
          (!isKo ? 'background:#dc2626; color:#fff;' : 'background:transparent; color:#9ca3af;') + '">GB Английский</button>' +
      '</div>';

    const cardsHtml = modules.map(m =>
      '<div onclick="' + m.onClick + '" style="background:rgba(12,14,20,0.86); backdrop-filter:blur(12px); border:1px solid ' + (m.accent ? 'rgba(220,38,38,0.55)' : 'rgba(255,255,255,0.14)') + '; padding:16px; cursor:pointer; display:flex; flex-direction:column; justify-content:space-between; gap:12px; transition:border-color 0.2s;">' +
        '<div>' +
          '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">' +
            '<span style="font-size:0.68rem; font-weight:700; letter-spacing:1px; color:#9ca3af;">' + m.tag + '</span>' +
            '<span style="font-size:0.72rem; font-weight:700; padding:2px 8px; background:rgba(220,38,38,0.16); border:1px solid rgba(220,38,38,0.4); color:#fca5a5;">' + m.reward + '</span>' +
          '</div>' +
          '<div style="font-size:1.05rem; font-weight:800; color:#fff; margin-bottom:5px;">' + m.title + '</div>' +
          '<div style="font-size:0.8rem; color:#9ca3af; line-height:1.45;">' + m.desc + '</div>' +
        '</div>' +
        '<div>' +
          '<div style="display:flex; justify-content:space-between; font-size:0.74rem; color:#d1d5db; margin-bottom:5px;">' +
            '<span>' + m.progressText + '</span>' +
            '<span style="font-weight:700; color:' + (m.pct > 0 ? '#f87171' : '#9ca3af') + ';">' + m.pct + '%</span>' +
          '</div>' +
          '<div style="width:100%; height:4px; background:rgba(255,255,255,0.08); margin-bottom:12px;">' +
            '<div style="width:' + m.pct + '%; height:100%; background:#dc2626;"></div>' +
          '</div>' +
          '<button type="button" class="' + (m.accent ? 'lt-btn-primary' : 'lt-btn-secondary') + '" style="width:100%; padding:7px 12px; font-size:0.78rem; border-radius:0;">' + m.actionLabel + ' →</button>' +
        '</div>' +
      '</div>'
    ).join('');

    root.innerHTML =
      '<div style="width:100%; max-width:920px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:14px; background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.14); padding:14px 18px;">' +
          '<div>' +
            '<div style="font-size:0.7rem; text-transform:uppercase; letter-spacing:1.2px; color:#f87171; font-weight:700; margin-bottom:3px;">Учебный маршрут</div>' +
            '<h2 style="font-size:1.25rem; margin:0;">' + title + '</h2>' +
          '</div>' +
          '<div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">' +
            '<div style="padding:6px 12px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.12); font-size:0.78rem; font-weight:700;">' +
              'Накоплено: <span style="color:#f87171;">' + xp + ' душ 👻</span>' +
            '</div>' +
            switcherHtml +
          '</div>' +
        '</div>' +

        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px; margin-bottom:18px; background:rgba(220,38,38,0.1); border:1px solid rgba(220,38,38,0.38); padding:14px 18px;">' +
          '<div style="flex:1; min-width:240px;">' +
            '<div style="font-size:0.75rem; font-weight:800; text-transform:uppercase; letter-spacing:0.8px; color:#fca5a5; margin-bottom:4px;">Ежедневная цель • Прогресс курса ' + coursePct + '%</div>' +
            '<div style="font-size:0.85rem; color:#e5e7eb;">Выучи 5 новых слов или пройди голосовую практику, чтобы закрепить серию и заработать души.</div>' +
          '</div>' +
          '<div style="display:flex; gap:8px; flex-wrap:wrap;">' +
            '<button type="button" class="lt-btn-primary" style="padding:8px 16px; font-size:0.8rem; border-radius:0;" onclick="Router.go(\'words\', { lang: \'' + lang + '\' })">Продолжить обучение</button>' +
            '<button type="button" class="lt-btn-secondary" style="padding:8px 14px; font-size:0.8rem; border-radius:0;" onclick="Router.go(\'media\')">Медиа и Игры</button>' +
          '</div>' +
        '</div>' +

        '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(270px, 1fr)); gap:14px;">' +
          cardsHtml +
        '</div>' +
      '</div>';
  },

   renderMediaHub(root) {
    document.body.classList.remove('theme-ko', 'theme-en');
    const lang = (window.AppState && AppState.selectedLang) || 'ko';

    const mediaItems = [
      {
        tag: 'АРКАДА И ВИКТОРИНЫ',
        title: 'Игры и Призрачный забег',
        desc: 'Скоростной режим «Вопрос-ответ» и аркадный забег с наградой +15 душ.',
        status: 'Доступно',
        active: true,
        btnText: 'Открыть игры',
        onClick: "Router.go('games', { lang: '" + lang + "' })"
      },
      {
        tag: 'АУДИОТЕКА',
        title: 'Аудиокниги и диалоги',
        desc: 'Адаптированные рассказы с озвучкой, текстом и переводом фраз.',
        status: 'В разработке',
        active: false,
        btnText: 'Скоро',
        onClick: ''
      },
      {
        tag: 'ПОГРУЖЕНИЕ',
        title: 'Видеоразборы сцен',
        desc: 'Разбор живой речи из дорам, фильмов и интервью с субтитрами.',
        status: 'В разработке',
        active: false,
        btnText: 'Скоро',
        onClick: ''
      }
    ];

    const grid = mediaItems.map(item =>
      '<div ' + (item.active ? 'onclick="' + item.onClick + '"' : '') +
      ' style="background:rgba(12,14,20,0.86); backdrop-filter:blur(12px); border:1px solid ' + (item.active ? 'rgba(220,38,38,0.5)' : 'rgba(255,255,255,0.12)') + '; padding:18px; display:flex; flex-direction:column; justify-content:space-between; gap:14px; opacity:' + (item.active ? '1' : '0.72') + ';' + (item.active ? 'cursor:pointer;' : '') + '">' +
        '<div>' +
          '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">' +
            '<span style="font-size:0.68rem; font-weight:700; letter-spacing:1px; color:#9ca3af;">' + item.tag + '</span>' +
            '<span style="font-size:0.7rem; font-weight:700; padding:2px 8px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.14); color:' + (item.active ? '#86efac' : '#9ca3af') + ';">' + item.status + '</span>' +
          '</div>' +
          '<div style="font-size:1.05rem; font-weight:800; color:#fff; margin-bottom:6px;">' + item.title + '</div>' +
          '<div style="font-size:0.8rem; color:#9ca3af; line-height:1.45;">' + item.desc + '</div>' +
        '</div>' +
        '<button type="button" class="' + (item.active ? 'lt-btn-primary' : 'lt-btn-secondary') + '" style="width:100%; padding:8px 12px; font-size:0.8rem; border-radius:0;"' + (!item.active ? ' disabled' : '') + '>' + item.btnText + '</button>' +
      '</div>'
    ).join('');

    root.innerHTML =
      '<div style="width:100%; max-width:920px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:18px; background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.14); padding:14px 18px;">' +
          '<div>' +
            '<div style="font-size:0.7rem; text-transform:uppercase; letter-spacing:1.2px; color:#f87171; font-weight:700; margin-bottom:3px;">Практика и развлечения</div>' +
            '<h2 style="font-size:1.25rem; margin:0;">Медиа и Игры</h2>' +
          '</div>' +
          '<button type="button" class="lt-btn-secondary" style="padding:7px 14px; font-size:0.78rem; border-radius:0;" onclick="Router.go(\'courses\')">← Вернуться к курсам</button>' +
        '</div>' +
        '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:14px;">' +
          grid +
        '</div>' +
      '</div>';
  }
};


