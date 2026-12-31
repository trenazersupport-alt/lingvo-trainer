/* --- РАЗДЕЛ «ГРАММАТИКА» KR / GB (grammar.page.js) --- */
window.GrammarPage = {
  lang: 'ko',
  pageNum: 1,
  perPage: 6,
  search: '',
  activeTopicId: null,
  activeLessonId: null,
  completedLessons: [],
  quizAnswers: {},

  async render(root, params = {}) {
    this.lang = params.lang || AppState.selectedLang || 'ko';
    AppState.selectedLang = this.lang;
    this.activeTopicId = params.topic || null;
    this.activeLessonId = params.lesson || null;

    document.body.classList.remove('theme-ko', 'theme-en');
    document.body.classList.add(this.lang === 'ko' ? 'theme-ko' : 'theme-en');

    await this.loadProgress();

    if (!this.activeTopicId) {
      this.renderTopics(root);
    } else if (!this.activeLessonId) {
      this.renderTopicLessons(root);
    } else {
      this.renderLesson(root);
    }
  },

  async loadProgress() {
    if (!AppState.user || !window.fbDb) return;
    try {
      const doc = await window.fbDb.collection('users').doc(AppState.user.uid).get();
      const d = doc.exists ? doc.data() : {};
      this.completedLessons = d.completedGrammar || [];
    } catch (e) {}
  },

  getTopics() {
    if (this.lang === 'ko') return window.GrammarKoData || [];
    return window.GrammarEnData || [];
  },

    getMapCoords(index) {
    const waypoints = [
      { x: 22, y: 8 },  { x: 35, y: 14 }, { x: 48, y: 13 }, { x: 58, y: 21 },
      { x: 54, y: 31 }, { x: 38, y: 42 }, { x: 49, y: 54 }, { x: 64, y: 37 },
      { x: 76, y: 33 }, { x: 89, y: 43 }, { x: 82, y: 53 }, { x: 72, y: 46 },
      { x: 61, y: 69 }, { x: 48, y: 83 }, { x: 32, y: 71 }, { x: 21, y: 64 },
      { x: 13, y: 74 }, { x: 10, y: 88 }
    ];
    if (index < waypoints.length) return waypoints[index];
    const extra = index - waypoints.length;
    return { x: extra % 2 === 0 ? 28 : 68, y: 92 + extra * 8 };
  },

  getBuildingSvg(idx, done) {
    const stroke = done ? '#10b981' : '#dc2626';
    const shapes = [
      '<path d="M8 38 V16 L13 11 L18 16 V22 H26 V16 L31 11 L36 16 V38 Z M19 38 V28 H25 V38" fill="rgba(16,18,26,0.95)" stroke="' + stroke + '" stroke-width="2"/>',
      '<path d="M10 38 V20 Q22 8 34 20 V38 Z M18 22 H26 M22 18 V27" fill="rgba(16,18,26,0.95)" stroke="' + stroke + '" stroke-width="2"/>',
      '<path d="M12 38 L15 14 L22 7 L29 14 L32 38 Z M19 21 H25 V27 H19 Z" fill="rgba(16,18,26,0.95)" stroke="' + stroke + '" stroke-width="2"/>',
      '<path d="M6 38 L14 18 L20 26 L26 14 L38 38 Z" fill="rgba(16,18,26,0.95)" stroke="' + stroke + '" stroke-width="2"/>'
    ];
    return '<svg width="44" height="44" viewBox="0 0 44 44" style="filter:drop-shadow(0 4px 10px rgba(0,0,0,0.8));">' + shapes[idx % shapes.length] + '</svg>';
  },

  getGuardianMeta(idx) {
    const types = [
      { type: 'ghost', name: 'Призрак Перекрёстка', badge: 'Мини-диалог', color: '#a5b4fc',
        svg: '<svg width="38" height="42" viewBox="0 0 40 44"><path d="M8 20 C8 7, 32 7, 32 20 L34 38 L27 33 L20 38 L13 33 L6 38 Z" fill="rgba(226,232,240,0.9)" stroke="#0f1117" stroke-width="2"/><circle cx="16" cy="19" r="2.5" fill="#dc2626"/><circle cx="24" cy="19" r="2.5" fill="#dc2626"/></svg>' },
      { type: 'skeleton', name: 'Скелет-Привратник', badge: 'Блиц-перевод', color: '#fde047',
        svg: '<svg width="38" height="42" viewBox="0 0 40 44"><circle cx="20" cy="17" r="11" fill="#e5e7eb" stroke="#0f1117" stroke-width="2"/><rect x="15" y="25" width="10" height="8" fill="#e5e7eb" stroke="#0f1117" stroke-width="2"/><circle cx="16" cy="17" r="2.8" fill="#0f1117"/><circle cx="24" cy="17" r="2.8" fill="#0f1117"/><path d="M17 29 V33 M20 29 V33 M23 29 V33" stroke="#0f1117" stroke-width="1.5"/></svg>' },
      { type: 'demon', name: 'Демон Пламени', badge: 'Голосовой вызов', color: '#f87171',
        svg: '<svg width="38" height="42" viewBox="0 0 40 44"><path d="M9 14 L5 4 L14 10 Q20 8 26 10 L35 4 L31 14 Q34 24 20 38 Q6 24 9 14 Z" fill="#991b1b" stroke="#fca5a5" stroke-width="1.8"/><polygon points="14,18 18,21 13,21" fill="#fef08a"/><polygon points="26,18 22,21 27,21" fill="#fef08a"/></svg>' }
    ];
    return types[idx % types.length];
  },

  renderTopics(root) {
    const isKo = this.lang === 'ko';
    const all = this.getTopics();
    const defeated = JSON.parse(localStorage.getItem('lt_defeated_guardians_' + this.lang) || '[]');

    const nodes = [];
    all.forEach((t, idx) => {
      const lessons = t.lessons || [];
      const doneCnt = lessons.filter(l => this.completedLessons.includes(l.id)).length;
      const isDone = lessons.length > 0 && doneCnt >= lessons.length;
      nodes.push({ kind: 'module', topic: t, idx, doneCnt, total: lessons.length, isDone });

      const gMeta = this.getGuardianMeta(idx);
      const gId = 'guard_' + t.id;
      nodes.push({ kind: 'guardian', id: gId, topic: t, idx, meta: gMeta, isDefeated: defeated.includes(gId) });
    });

    const mapHeight = Math.max(780, nodes.length * 68);
    const points = nodes.map((_, i) => {
      const c = this.getMapCoords(i);
      return { x: c.x * 10, y: Math.round((c.y / 100) * mapHeight) };
    });

    let pathD = '';
    points.forEach((pt, i) => {
      if (i === 0) {
        pathD += 'M ' + pt.x + ' ' + pt.y;
      } else {
        const prev = points[i - 1];
        const cx = Math.round((prev.x + pt.x) / 2 + (i % 2 === 0 ? 45 : -45));
        const cy = Math.round((prev.y + pt.y) / 2);
        pathD += ' Q ' + cx + ' ' + cy + ', ' + pt.x + ' ' + pt.y;
      }
    });

    const nodesHtml = nodes.map((n, i) => {
      const pt = points[i];
      const leftPct = (pt.x / 10).toFixed(1);
      if (n.kind === 'module') {
        return (
          '<div onclick="GrammarPage.openTopic(\'' + n.topic.id + '\')" style="position:absolute; left:' + leftPct + '%; top:' + pt.y + 'px; transform:translate(-50%, -50%); z-index:4; cursor:pointer; text-align:center; width:175px;">' +
            '<div style="display:inline-block; padding:4px; background:rgba(12,14,20,0.92); border:1.5px solid ' + (n.isDone ? '#10b981' : '#dc2626') + '; box-shadow:0 0 16px rgba(220,38,38,0.35);">' +
              this.getBuildingSvg(n.idx, n.isDone) +
            '</div>' +
            '<div style="margin-top:4px; background:rgba(10,12,18,0.94); border:1px solid rgba(255,255,255,0.18); padding:4px 7px; font-size:0.72rem; font-weight:800; color:#fff; line-height:1.25;">' +
              '<span style="color:#f87171;">#' + (n.idx + 1) + '</span> ' + n.topic.title +
              '<div style="font-size:0.64rem; font-weight:600; color:' + (n.isDone ? '#6ee7b7' : '#9ca3af') + '; margin-top:2px;">Уроков: ' + n.doneCnt + ' / ' + n.total + '</div>' +
            '</div>' +
          '</div>'
        );
      }

      return (
        '<div onclick="GrammarPage.openGuardianChallenge(\'' + n.topic.id + '\', ' + n.idx + ')" style="position:absolute; left:' + leftPct + '%; top:' + pt.y + 'px; transform:translate(-50%, -50%); z-index:5; cursor:pointer; text-align:center;">' +
          '<div style="width:48px; height:48px; border-radius:50%; background:rgba(16,18,26,0.95); border:2px solid ' + (n.isDefeated ? '#10b981' : n.meta.color) + '; display:flex; align-items:center; justify-content:center; box-shadow:0 0 18px ' + (n.isDefeated ? 'rgba(16,185,129,0.45)' : 'rgba(220,38,38,0.55)') + ';">' +
            n.meta.svg +
          '</div>' +
          '<div style="margin-top:3px; background:rgba(10,12,18,0.92); border:1px solid rgba(255,255,255,0.15); padding:2px 6px; font-size:0.62rem; font-weight:700; color:' + (n.isDefeated ? '#6ee7b7' : n.meta.color) + '; white-space:nowrap;">' +
            (n.isDefeated ? '✓ Пройдено' : n.meta.badge) +
          '</div>' +
        '</div>'
      );
    }).join('');

    root.innerHTML =
      '<div style="width:100%; max-width:960px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px; background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.14); padding:12px 16px;">' +
          '<div>' +
            '<div style="font-size:0.68rem; text-transform:uppercase; letter-spacing:1.2px; color:#f87171; font-weight:700;">Карта испытаний грамматики</div>' +
            '<h2 style="font-size:1.18rem; margin:2px 0 0 0;">Путь Тёмных Замков (' + (isKo ? 'KR Корейский' : 'GB Английский') + ')</h2>' +
          '</div>' +
          '<button type="button" class="lt-btn-secondary" style="padding:6px 12px; border-radius:0;" onclick="Router.go(\'courses\', { lang: \'' + this.lang + '\' })">← К курсу</button>' +
        '</div>' +
        '<div style="position:relative; width:100%; height:' + mapHeight + 'px; background:radial-gradient(circle at 50% 35%, rgba(45,14,22,0.55), rgba(10,12,18,0.96)); border:1px solid rgba(220,38,38,0.35); overflow:hidden;">' +
          '<div style="position:absolute; left:6%; top:2%; font-size:0.85rem; font-weight:900; letter-spacing:2px; color:#fca5a5; border:1px solid rgba(220,38,38,0.5); padding:3px 10px; background:rgba(0,0,0,0.65); z-index:3;">🚩 СТАРТ</div>' +
          '<div style="position:absolute; left:5%; bottom:2%; font-size:0.85rem; font-weight:900; letter-spacing:2px; color:#6ee7b7; border:1px solid rgba(16,185,129,0.5); padding:3px 10px; background:rgba(0,0,0,0.65); z-index:3;">🏁 ФИНИШ</div>' +
          '<svg viewBox="0 0 1000 ' + mapHeight + '" preserveAspectRatio="none" style="position:absolute; inset:0; width:100%; height:100%; z-index:1; pointer-events:none;">' +
            '<path d="' + pathD + '" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="14" stroke-linecap="round"/>' +
            '<path d="' + pathD + '" fill="none" stroke="#dc2626" stroke-width="4" stroke-dasharray="12 10" stroke-linecap="round"/>' +
          '</svg>' +
          nodesHtml +
        '</div>' +
      '</div>';
  },

  openGuardianChallenge(topicId, idx) {
    const topic = this.getTopics().find(t => t.id === topicId);
    if (!topic) return;
    const gMeta = this.getGuardianMeta(idx);
    const quizItem = (topic.lessons || []).flatMap(l => l.quiz || [])[0];
    const exItem = (topic.lessons || []).flatMap(l => (l.blocks || []).flatMap(b => b.examples || []))[0];

    const old = document.getElementById('ltGuardianModal');
    if (old) old.remove();

    let taskHtml = '';
    if (gMeta.type === 'demon' && exItem) {
      const safeTarget = (exItem.target || '').replace(/'/g, "\\'");
      taskHtml =
        '<div style="font-size:0.82rem; color:#fca5a5; margin-bottom:8px;">😈 Демон требует произнести фразу по теме <strong>«' + topic.title + '»</strong>:</div>' +
        '<div style="padding:12px; background:rgba(220,38,38,0.12); border:1px solid rgba(220,38,38,0.45); margin-bottom:10px;">' +
          '<div style="font-size:0.75rem; color:#9ca3af;">Скажи на ' + (this.lang === 'ko' ? 'корейском' : 'английском') + ':</div>' +
          '<div style="font-size:1.05rem; font-weight:800; color:#fff; margin:4px 0;">«' + (exItem.ru || '') + '»</div>' +
          '<div style="font-size:0.78rem; color:#fde047;">Подсказка: ' + (exItem.target || '') + ' [' + (exItem.tr || '') + ']</div>' +
        '</div>' +
        '<div style="display:flex; gap:8px;">' +
          '<button type="button" class="lt-btn-secondary" style="flex:1; border-radius:0;" onclick="GrammarPage.speak(\'' + safeTarget + '\')">🔊 Послушать</button>' +
          '<button type="button" class="lt-btn-primary" style="flex:1; border-radius:0;" onclick="GrammarPage.completeGuardian(\'' + topic.id + '\')">Произнёс! Пройти (+5 👻)</button>' +
        '</div>';
    } else if (quizItem) {
      const promptText = gMeta.type === 'ghost'
        ? '👻 Призрак преградил путь и спрашивает в диалоге: <strong>' + quizItem.question + '</strong>'
        : '💀 Скелет-привратник выложил карту: <strong>' + quizItem.question + '</strong>';

      const optsHtml = (quizItem.options || []).map((opt, oIdx) =>
        '<button type="button" class="lt-glass-drop-item" style="border-radius:0; padding:10px 12px; border:1px solid rgba(255,255,255,0.16);" onclick="GrammarPage.checkGuardianOption(\'' + topic.id + '\', ' + (oIdx === quizItem.correct) + ', this)">' +
          '<span class="lt-glass-drop-title">' + opt + '</span>' +
        '</button>'
      ).join('');

      taskHtml =
        '<div style="font-size:0.84rem; color:#e5e7eb; margin-bottom:12px; line-height:1.45;">' + promptText + '</div>' +
        '<div style="display:flex; flex-direction:column; gap:8px;">' + optsHtml + '</div>';
    } else {
      taskHtml =
        '<div style="font-size:0.84rem; color:#e5e7eb; margin-bottom:12px;">Страж пропускает путника, изучившего тему «' + topic.title + '».</div>' +
        '<button type="button" class="lt-btn-primary" style="width:100%; border-radius:0;" onclick="GrammarPage.completeGuardian(\'' + topic.id + '\')">Принять награду (+5 👻)</button>';
    }

    const modal = document.createElement('div');
    modal.id = 'ltGuardianModal';
    modal.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.8); backdrop-filter:blur(6px); z-index:9999; display:flex; align-items:center; justify-content:center; padding:16px;';
    modal.innerHTML =
      '<div style="width:100%; max-width:460px; background:rgba(14,16,22,0.97); border:1.5px solid ' + gMeta.color + '; padding:20px;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">' +
          '<div style="display:flex; align-items:center; gap:10px;">' +
            gMeta.svg +
            '<div>' +
              '<div style="font-size:0.68rem; text-transform:uppercase; letter-spacing:1px; color:' + gMeta.color + '; font-weight:800;">' + gMeta.badge + '</div>' +
              '<div style="font-size:1.05rem; font-weight:800; color:#fff;">' + gMeta.name + '</div>' +
            '</div>' +
          '</div>' +
          '<button type="button" onclick="document.getElementById(\'ltGuardianModal\').remove()" style="background:none; border:none; color:#9ca3af; font-size:1.1rem; cursor:pointer;">✕</button>' +
        '</div>' +
        taskHtml +
      '</div>';
    document.body.appendChild(modal);
  },

  checkGuardianOption(topicId, isOk, btn) {
    if (isOk) {
      this.completeGuardian(topicId);
    } else if (btn) {
      btn.style.borderColor = '#ef4444';
      btn.style.background = 'rgba(239,68,68,0.18)';
      if (window.WordsPage) WordsPage.showToast('Страж не пропускает! Попробуй другой ответ.', false);
    }
  },

  async completeGuardian(topicId) {
    const key = 'lt_defeated_guardians_' + this.lang;
    const list = JSON.parse(localStorage.getItem(key) || '[]');
    const gId = 'guard_' + topicId;
    if (!list.includes(gId)) {
      list.push(gId);
      localStorage.setItem(key, JSON.stringify(list));
      if (AppState.user && window.fbDb && window.firebase) {
        await window.fbDb.collection('users').doc(AppState.user.uid).update({
          xp: firebase.firestore.FieldValue.increment(5)
        }).catch(() => {});
      }
    }
    const m = document.getElementById('ltGuardianModal');
    if (m) m.remove();
    if (window.WordsPage) WordsPage.showToast('Страж побеждён! Путь открыт (+5 душ 👻)', true);
    const root = document.getElementById('appRoot');
    if (root) this.renderTopics(root);
  },


  changePage(delta) {
    this.pageNum += delta;
    const root = document.getElementById('appRoot');
    if (root) this.renderTopics(root);
  },

  setSearch(val) {
    this.search = val;
    this.pageNum = 1;
    const root = document.getElementById('appRoot');
    if (root) this.renderTopics(root);
  },

  openTopic(topicId) {
    this.activeTopicId = topicId;
    this.activeLessonId = null;
    const root = document.getElementById('appRoot');
    if (root) this.renderTopicLessons(root);
  },

  renderTopicLessons(root) {
    const topic = this.getTopics().find(t => t.id === this.activeTopicId);
    if (!topic) return this.renderTopics(root);

    const lessons = topic.lessons || [];
    const cardsHtml = lessons.map((l, i) => {
      const isDone = this.completedLessons.includes(l.id);
      return '<button class="lt-glass-drop-item" style="background:rgba(12,14,20,0.86); backdrop-filter:blur(12px); border:1px solid ' +
        (isDone ? 'rgba(16,185,129,0.45)' : 'rgba(255,255,255,0.16)') + '; padding:14px 16px; display:flex; justify-content:space-between; align-items:center; gap:12px;" onclick="GrammarPage.openLesson(\'' + l.id + '\')">' +
        '<div>' +
          '<div class="lt-glass-drop-title"><span style="color:#f87171;">Урок ' + (i + 1) + '.</span> ' + l.title + '</div>' +
          '<div class="lt-glass-drop-sub" style="margin-top:3px;">' + l.summary + '</div>' +
        '</div>' +
        '<span style="font-size:0.78rem; font-weight:700; color:' + (isDone ? '#6ee7b7' : '#9ca3af') + '; white-space:nowrap;">' + (isDone ? 'Пройден ✓' : 'Открыть →') + '</span>' +
      '</button>';
    }).join('');

    root.innerHTML =
      '<div style="width:100%; max-width:720px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:16px; background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); padding:12px 16px; border:1px solid rgba(220,38,38,0.45); border-radius:6px;">' +
          '<div>' +
            '<h2 style="font-size:1.12rem; margin:0;">' + topic.title + '</h2>' +
            '<div style="font-size:0.8rem; color:#9ca3af; margin-top:2px;">' + topic.desc + '</div>' +
          '</div>' +
          '<button class="lt-btn-secondary" style="padding:6px 12px;" onclick="GrammarPage.render(document.getElementById(\'appRoot\'), { lang: \'' + this.lang + '\' })">← К списку тем</button>' +
        '</div>' +
        '<div style="display:flex; flex-direction:column; gap:8px;">' + cardsHtml + '</div>' +
      '</div>';
  },
  openLesson(lessonId) {
    this.activeLessonId = lessonId;
    this.quizAnswers = {};
    const root = document.getElementById('appRoot');
    if (root) this.renderLesson(root);
  },

  speak(text) {
    if (window.WordsPage) {
      WordsPage.lang = this.lang;
      WordsPage.speak(text);
    }
  },

  renderLesson(root) {
    const topic = this.getTopics().find(t => t.id === this.activeTopicId);
    const lesson = (topic?.lessons || []).find(l => l.id === this.activeLessonId);
    if (!topic || !lesson) return this.renderTopics(root);

    const lIdx = topic.lessons.findIndex(l => l.id === lesson.id);
    const nextLesson = topic.lessons[lIdx + 1] || null;

    const blocksHtml = (lesson.blocks || []).map(b => {
      const examplesHtml = (b.examples || []).map(ex => {
        const safe = (ex.target || '').replace(/'/g, "\\'");
        return '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:8px 10px; background:rgba(255,255,255,0.04); border-left:2px solid #dc2626; border-radius:4px;">' +
          '<div>' +
            '<div style="font-size:0.96rem; font-weight:700; color:#fff;">' + ex.target + ' <span style="font-size:0.8rem; color:#f87171; font-weight:400;">[' + ex.tr + ']</span></div>' +
            '<div style="font-size:0.82rem; color:#d1d5db; margin-top:2px;">' + ex.ru + '</div>' +
          '</div>' +
          '<button class="lt-icon-btn" style="padding:4px 9px; font-size:0.76rem; flex-shrink:0;" onclick="GrammarPage.speak(\'' + safe + '\')">Звук</button>' +
        '</div>';
      }).join('');

      return '<div style="background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.14); border-radius:8px; padding:16px;">' +
        '<h3 style="margin:0 0 8px 0; font-size:1rem; color:#fcd34d;">' + b.heading + '</h3>' +
        '<div style="font-size:0.9rem; color:#e5e7eb; line-height:1.58; white-space:pre-line;">' + b.text + '</div>' +
        (examplesHtml ? '<div style="display:flex; flex-direction:column; gap:6px; margin-top:12px;">' + examplesHtml + '</div>' : '') +
      '</div>';
    }).join('');

    const quizHtml = (lesson.quiz || []).map((q, qIdx) => {
      const picked = this.quizAnswers[qIdx];
      const optsHtml = q.options.map((opt, oIdx) => {
        let border = 'rgba(255,255,255,0.14)';
        let bg = 'rgba(255,255,255,0.04)';
        if (picked !== undefined) {
          if (oIdx === q.correct) { border = '#10b981'; bg = 'rgba(16,185,129,0.22)'; }
          else if (oIdx === picked) { border = '#ef4444'; bg = 'rgba(239,68,68,0.22)'; }
        }
        return '<button type="button" style="text-align:left; padding:9px 12px; border-radius:6px; border:1px solid ' + border + '; background:' + bg + '; color:#fff; font-size:0.86rem; cursor:pointer;" onclick="GrammarPage.pickQuizOption(' + qIdx + ', ' + oIdx + ')">' + opt + '</button>';
      }).join('');

      const noteHtml = picked !== undefined
        ? '<div style="margin-top:8px; font-size:0.82rem; color:' + (picked === q.correct ? '#6ee7b7' : '#fca5a5') + ';">' +
            (picked === q.correct ? 'Верно! ' : 'Неверно. ') + (q.explain || '') +
          '</div>'
        : '';

      return '<div style="padding:12px; background:rgba(0,0,0,0.28); border-radius:6px; border:1px solid rgba(255,255,255,0.08);">' +
        '<div style="font-size:0.92rem; font-weight:700; color:#fff; margin-bottom:8px;">' + (qIdx + 1) + '. ' + q.question + '</div>' +
        '<div style="display:flex; flex-direction:column; gap:6px;">' + optsHtml + '</div>' +
        noteHtml +
      '</div>';
    }).join('');

    const isDone = this.completedLessons.includes(lesson.id);

    root.innerHTML =
      '<div style="width:100%; max-width:760px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px; background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); padding:12px 16px; border:1px solid rgba(220,38,38,0.45); border-radius:6px;">' +
          '<div>' +
            '<div style="font-size:0.75rem; color:#f87171; font-weight:700;">' + topic.title + '</div>' +
            '<h2 style="font-size:1.12rem; margin:2px 0 0 0;">Урок ' + (lIdx + 1) + '. ' + lesson.title + '</h2>' +
          '</div>' +
          '<button class="lt-btn-secondary" style="padding:6px 12px;" onclick="GrammarPage.openTopic(\'' + topic.id + '\')">← К урокам темы</button>' +
        '</div>' +
        '<div style="display:flex; flex-direction:column; gap:12px; margin-bottom:16px;">' + blocksHtml + '</div>' +
        '<div style="background:rgba(12,14,20,0.92); backdrop-filter:blur(12px); border:1px solid rgba(220,38,38,0.45); border-radius:8px; padding:16px;">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">' +
            '<h3 style="margin:0; font-size:1.02rem; color:#fff;">Мини-тест по уроку</h3>' +
            '<span style="font-size:0.78rem; color:#fcd34d;">Награда: +15 XP</span>' +
          '</div>' +
          '<div style="display:flex; flex-direction:column; gap:12px; margin-bottom:14px;">' + quizHtml + '</div>' +
          '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">' +
            '<button class="lt-btn-primary" style="padding:8px 16px;" onclick="GrammarPage.finishLesson(\'' + lesson.id + '\')">' + (isDone ? 'Урок пройден ✓' : 'Завершить урок (+15 XP)') + '</button>' +
            (nextLesson ? '<button class="lt-btn-secondary" style="padding:8px 14px;" onclick="GrammarPage.openLesson(\'' + nextLesson.id + '\')">Следующий урок →</button>' : '') +
          '</div>' +
        '</div>' +
      '</div>';
  },

  pickQuizOption(qIdx, oIdx) {
    this.quizAnswers[qIdx] = oIdx;
    const root = document.getElementById('appRoot');
    if (root) this.renderLesson(root);
  },

  async finishLesson(lessonId) {
    const topic = this.getTopics().find(t => t.id === this.activeTopicId);
    const lesson = (topic?.lessons || []).find(l => l.id === lessonId);
    if (!lesson) return;

    const totalQ = (lesson.quiz || []).length;
    const allCorrect = (lesson.quiz || []).every((q, idx) => this.quizAnswers[idx] === q.correct);
    if (totalQ > 0 && !allCorrect) {
      if (window.WordsPage) WordsPage.showToast('Ответьте правильно на все вопросы мини-теста!', false);
      return;
    }

    if (!this.completedLessons.includes(lessonId)) {
      this.completedLessons.push(lessonId);
      if (AppState.user && window.fbDb) {
        await window.fbDb.collection('users').doc(AppState.user.uid).set({
          completedGrammar: firebase.firestore.FieldValue.arrayUnion(lessonId),
          xp: firebase.firestore.FieldValue.increment(15)
        }, { merge: true }).catch(() => {});
      }
      if (window.WordsPage) WordsPage.showToast('Урок пройден! Начислено +15 XP', true);
    } else {
      if (window.WordsPage) WordsPage.showToast('Урок уже засчитан в прогрессе!', true);
    }

    const root = document.getElementById('appRoot');
    if (root) this.renderLesson(root);
  }
};
