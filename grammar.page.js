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

  renderTopics(root) {
    const isKo = this.lang === 'ko';
    const all = this.getTopics().filter(t => {
      if (!this.search) return true;
      const q = this.search.toLowerCase();
      return t.title.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q);
    });

    const totalPages = Math.max(1, Math.ceil(all.length / this.perPage));
    if (this.pageNum > totalPages) this.pageNum = totalPages;
    const start = (this.pageNum - 1) * this.perPage;
    const slice = all.slice(start, start + this.perPage);

    const listHtml = slice.length ? slice.map((t, idx) => {
      const lessons = t.lessons || [];
      const doneCnt = lessons.filter(l => this.completedLessons.includes(l.id)).length;
      const num = start + idx + 1;
      return '<button class="lt-glass-drop-item" style="background:rgba(12,14,20,0.86); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.16); padding:14px 16px; display:flex; justify-content:space-between; align-items:center; gap:12px;" onclick="GrammarPage.openTopic(\'' + t.id + '\')">' +
        '<div style="min-width:0;">' +
          '<div class="lt-glass-drop-title">' +
            '<span style="color:#f87171; margin-right:6px;">#' + num + '</span>' + t.title +
          '</div>' +
          '<div class="lt-glass-drop-sub" style="margin-top:3px;">' + t.desc + '</div>' +
        '</div>' +
        '<div style="display:flex; flex-direction:column; align-items:flex-end; gap:4px; flex-shrink:0;">' +
          '<span style="font-size:0.76rem; font-weight:700; color:' + (doneCnt === lessons.length && lessons.length > 0 ? '#6ee7b7' : '#fcd34d') + '; background:rgba(255,255,255,0.06); padding:3px 9px; border-radius:10px;">Уроков: ' + doneCnt + ' / ' + lessons.length + '</span>' +
        '</div>' +
      '</button>';
    }).join('') : '<div style="padding:24px; text-align:center; color:#9ca3af; background:rgba(12,14,20,0.84); border-radius:6px;">Темы по запросу не найдены</div>';

    const pagerHtml = totalPages > 1
      ? '<div style="display:flex; justify-content:center; align-items:center; gap:10px; margin-top:16px;">' +
          '<button class="lt-btn-secondary" style="padding:6px 12px;" ' + (this.pageNum <= 1 ? 'disabled' : '') + ' onclick="GrammarPage.changePage(-1)">← Назад</button>' +
          '<span style="font-size:0.84rem; color:#d1d5db;">Страница ' + this.pageNum + ' из ' + totalPages + '</span>' +
          '<button class="lt-btn-secondary" style="padding:6px 12px;" ' + (this.pageNum >= totalPages ? 'disabled' : '') + ' onclick="GrammarPage.changePage(1)">Вперёд →</button>' +
        '</div>'
      : '';

    root.innerHTML =
      '<div style="width:100%; max-width:720px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px; background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); padding:12px 16px; border:1px solid rgba(220,38,38,0.45); border-radius:6px;">' +
          '<div>' +
            '<h2 style="font-size:1.15rem; margin:0;">Грамматика (' + (isKo ? 'KR Корейский' : 'GB Английский') + ')</h2>' +
            '<div style="font-size:0.8rem; color:#9ca3af; margin-top:2px;">Пошаговые уроки с понятными схемами и мини-тестами</div>' +
          '</div>' +
          '<button class="lt-btn-secondary" style="padding:6px 12px;" onclick="Router.go(\'courses\', { lang: \'' + this.lang + '\' })">← К курсу</button>' +
        '</div>' +
        '<div style="margin-bottom:12px;">' +
          '<input type="text" class="lt-input" style="padding:8px 12px; font-size:0.85rem;" placeholder="Поиск грамматической темы..." value="' + this.search + '" oninput="GrammarPage.setSearch(this.value)">' +
        '</div>' +
        '<div style="display:flex; flex-direction:column; gap:8px;">' + listHtml + '</div>' +
        pagerHtml +
      '</div>';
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
