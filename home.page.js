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
      '<canvas id="ltCourseBgCanvas" style="position:fixed; inset:0; width:100vw; height:100vh; z-index:0; pointer-events:none; display:block;"></canvas>' +
      '<div style="position:relative; z-index:2; width:100%; max-width:920px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:14px; background:rgba(12,14,20,0.82); backdrop-filter:blur(14px); border:1px solid rgba(255,255,255,0.12); padding:14px 18px;">' +
          '<div>' +
            '<div style="font-size:0.7rem; text-transform:uppercase; letter-spacing:1.2px; color:#f87171; font-weight:700; margin-bottom:3px;">Учебный маршрут</div>' +
            '<h2 style="font-size:1.25rem; margin:0;">' + title + '</h2>' +
          '</div>' +
          '<div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">' +
            '<div style="padding:6px 12px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.12); font-size:0.78rem; font-weight:700;">' +
              'Накоплено: <span style="color:#f87171;">' + xp + ' душ ⚡</span>' +
            '</div>' +
            switcherHtml +
          '</div>' +
        '</div>' +

        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px; margin-bottom:18px; background:rgba(220,38,38,0.12); backdrop-filter:blur(10px); border:1px solid rgba(220,38,38,0.38); padding:14px 18px;">' +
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

    if (typeof this.initCourseBackdrop === 'function') {
      this.initCourseBackdrop(isKo);
    }
  },
  drawCourseScenery(ctx, w, h, mx, my, t, isKo, stars, fogBands) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    if (isKo) {
      sky.addColorStop(0, '#07060d');
      sky.addColorStop(0.45, '#190b14');
      sky.addColorStop(0.82, '#240d15');
      sky.addColorStop(1, '#08090e');
    } else {
      sky.addColorStop(0, '#060811');
      sky.addColorStop(0.45, '#0d1526');
      sky.addColorStop(0.82, '#131d33');
      sky.addColorStop(1, '#07090f');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    for (const s of stars) {
      const a = 0.25 + 0.45 * Math.sin(t * 1.8 + s.ph);
      ctx.fillStyle = `rgba(248, 250, 252, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x * w + mx * 4, s.y * h + my * 3, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const moonX = (isKo ? w * 0.82 : w * 0.18) + mx * 8;
    const moonY = h * 0.2 + my * 6;
    const moonHalo = ctx.createRadialGradient(moonX, moonY, 18, moonX, moonY, 190);
    moonHalo.addColorStop(0, isKo ? 'rgba(254, 202, 202, 0.34)' : 'rgba(224, 242, 254, 0.32)');
    moonHalo.addColorStop(0.45, isKo ? 'rgba(220, 38, 38, 0.1)' : 'rgba(96, 165, 250, 0.1)');
    moonHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = moonHalo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 190, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isKo ? '#fee2e2' : '#f0f9ff';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isKo ? '#110912' : '#0a101d';
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + 60; x += 60) {
      const ridge = Math.sin(x * 0.004 + 1.2) * 38 + Math.cos(x * 0.009) * 22;
      ctx.lineTo(x, h * 0.68 - ridge + my * 7);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    const sc = Math.min(1.1, w / 1200);
    ctx.save();
    if (isKo) {
      ctx.translate(w * 0.1 + mx * 14, h * 0.88 + my * 9);
      ctx.scale(sc, sc);
      ctx.fillStyle = '#07080d';
      ctx.fillRect(-18, -280, 36, 280);
      for (let i = 0; i < 5; i++) {
        const ty = -65 - i * 44;
        const tw = 78 - i * 9;
        ctx.beginPath();
        ctx.moveTo(-tw, ty);
        ctx.quadraticCurveTo(-tw * 0.45, ty - 14, 0, ty - 24);
        ctx.quadraticCurveTo(tw * 0.45, ty - 14, tw, ty);
        ctx.quadraticCurveTo(tw * 0.5, ty + 6, 0, ty + 4);
        ctx.quadraticCurveTo(-tw * 0.5, ty + 6, -tw, ty);
        ctx.fill();
        if (i < 3) {
          ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
          ctx.fillRect(-6, ty + 8, 12, 14);
          ctx.fillStyle = '#07080d';
        }
      }
      ctx.fillRect(-2, -325, 4, 48);
    } else {
      ctx.translate(w * 0.89 + mx * 14, h * 0.88 + my * 9);
      ctx.scale(sc, sc);
      ctx.fillStyle = '#070910';
      ctx.fillRect(-34, -220, 68, 220);
      ctx.beginPath();
      ctx.moveTo(-38, -220);
      ctx.lineTo(0, -345);
      ctx.lineTo(38, -220);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -175, 16, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
      ctx.fill();
      ctx.fillStyle = '#070910';
      ctx.fillRect(-52, -135, 18, 135);
      ctx.fillRect(34, -135, 18, 135);
    }
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = '#06070a';
    ctx.lineCap = 'round';
    if (isKo) {
      ctx.translate(w + mx * 18, h * 0.12 + my * 10);
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(20, 0);
      ctx.quadraticCurveTo(-90, 25, -210, 95);
      ctx.stroke();
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-110, 38);
      ctx.quadraticCurveTo(-165, 10, -245, 22);
      ctx.stroke();
    } else {
      ctx.translate(mx * 18, h * 0.16 + my * 10);
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(-20, 0);
      ctx.quadraticCurveTo(85, 22, 195, 88);
      ctx.stroke();
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(95, 32);
      ctx.quadraticCurveTo(155, 8, 225, 20);
      ctx.stroke();
    }
    ctx.restore();

    const sway = Math.sin(t * 1.6) * 0.07;
    const lanterns = isKo
      ? [{ x: w - 135 + mx * 18, y: h * 0.17 + my * 10, a: sway }, { x: w - 225 + mx * 18, y: h * 0.22 + my * 10, a: -sway * 0.8 }]
      : [{ x: 135 + mx * 18, y: h * 0.2 + my * 10, a: sway }, { x: 215 + mx * 18, y: h * 0.18 + my * 10, a: -sway * 0.8 }];

    for (const ln of lanterns) {
      ctx.save();
      ctx.translate(ln.x, ln.y);
      ctx.rotate(ln.a);
      const glow = ctx.createRadialGradient(0, 26, 2, 0, 26, 85);
      glow.addColorStop(0, isKo ? 'rgba(248, 113, 113, 0.55)' : 'rgba(251, 191, 36, 0.55)');
      glow.addColorStop(0.45, isKo ? 'rgba(220, 38, 38, 0.18)' : 'rgba(217, 119, 6, 0.16)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 26, 85, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#1f2430';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 12);
      ctx.stroke();

      ctx.fillStyle = isKo ? '#dc2626' : '#111827';
      ctx.beginPath();
      ctx.ellipse(0, 26, 10, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.ellipse(0, 26, 5, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const fb of fogBands) {
      fb.offset += fb.speed;
      const fy = h * fb.yPct + my * 12;
      const grad = ctx.createLinearGradient(0, fy - 45, 0, fy + 65);
      grad.addColorStop(0, 'rgba(148, 163, 184, 0)');
      grad.addColorStop(0.5, isKo ? `rgba(248, 113, 113, ${(fb.alpha * 0.35).toFixed(2)})` : `rgba(148, 163, 184, ${fb.alpha})`);
      grad.addColorStop(1, 'rgba(5, 7, 11, 0.85)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + 40; x += 40) {
        const wave = Math.sin((x + fb.offset) * 0.006) * 16 + Math.cos((x - fb.offset) * 0.012) * 8;
        ctx.lineTo(x, fy + wave);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    }
  },
  initCourseBackdrop(isKo) {
    if (this._bgRaf) {
      cancelAnimationFrame(this._bgRaf);
      this._bgRaf = null;
    }
    const canvas = document.getElementById('ltCourseBgCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    let mx = 0, my = 0, tx = 0, ty = 0;

    const onResize = () => {
      if (!document.getElementById('ltCourseBgCanvas')) {
        window.removeEventListener('resize', onResize);
        window.removeEventListener('mousemove', onMove);
        return;
      }
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    const onMove = (e) => {
      tx = (e.clientX / Math.max(1, w) - 0.5) * 2;
      ty = (e.clientY / Math.max(1, h) - 0.5) * 2;
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMove, { passive: true });

    const stars = Array.from({ length: 65 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.55,
      r: 0.6 + Math.random() * 1.4,
      ph: Math.random() * Math.PI * 2
    }));

    const petals = Array.from({ length: 34 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      sz: 3 + Math.random() * 4.5,
      vx: isKo ? (-0.35 - Math.random() * 0.55) : (0.25 + Math.random() * 0.45),
      vy: 0.35 + Math.random() * 0.65,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.035,
      sway: Math.random() * Math.PI * 2
    }));

    const fogBands = [
      { yPct: 0.76, speed: 0.14, alpha: 0.16, offset: 0 },
      { yPct: 0.86, speed: -0.22, alpha: 0.24, offset: 400 },
      { yPct: 0.94, speed: 0.3, alpha: 0.32, offset: 800 }
    ];

    let t = 0;
    const renderFrame = () => {
      if (!document.getElementById('ltCourseBgCanvas')) {
        window.removeEventListener('resize', onResize);
        window.removeEventListener('mousemove', onMove);
        return;
      }
      t += 0.016;
      mx += (tx - mx) * 0.05;
      my += (ty - my) * 0.05;

      this.drawCourseScenery(ctx, w, h, mx, my, t, isKo, stars, fogBands);

      for (const p of petals) {
        p.sway += 0.03;
        p.x += p.vx + Math.sin(p.sway) * 0.45;
        p.y += p.vy;
        p.rot += p.vrot;

        if (p.y > h + 15) { p.y = -15; p.x = Math.random() * w; }
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;

        ctx.save();
        ctx.translate(p.x + mx * 22, p.y + my * 14);
        ctx.rotate(p.rot);
        if (isKo) {
          ctx.fillStyle = 'rgba(239, 68, 68, 0.72)';
          ctx.beginPath();
          ctx.ellipse(0, 0, p.sz * 1.6, p.sz * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(253, 224, 71, 0.65)';
          ctx.beginPath();
          ctx.arc(0, 0, p.sz * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.18, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      vig.addColorStop(0, 'rgba(6, 8, 14, 0.36)');
      vig.addColorStop(1, 'rgba(3, 4, 8, 0.72)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      this._bgRaf = requestAnimationFrame(renderFrame);
    };

    this._bgRaf = requestAnimationFrame(renderFrame);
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


