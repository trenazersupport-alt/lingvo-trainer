/* --- РАЗДЕЛ «КОРНИ СЛОВ (ХАНЧА)» (hanja.page.js) --- */
window.HanjaPage = {
  topic: 'all',
  search: '',

  render(root) {
    AppState.selectedLang = 'ko';
    document.body.classList.remove('theme-ko', 'theme-en');
    document.body.classList.add('theme-ko');

    const topics = window.HanjaDatabase?.topics || [];
    const allRoots = window.HanjaDatabase?.roots || [];

    const filtered = allRoots.filter(r => {
      if (this.topic !== 'all' && r.topic !== this.topic) return false;
      if (this.search) {
        const q = this.search.toLowerCase();
        const inRoot = r.hanja.includes(q) || r.hangul.includes(q) || r.tr.toLowerCase().includes(q) || r.meaning.toLowerCase().includes(q);
        const inWords = (r.words || []).some(w => w.word.includes(q) || w.mean.toLowerCase().includes(q) || w.tr.toLowerCase().includes(q));
        if (!inRoot && !inWords) return false;
      }
      return true;
    });

    const topicsHtml = topics.map(t =>
      '<button type="button" onclick="HanjaPage.setTopic(\'' + t.id + '\')" style="padding:6px 12px; border-radius:6px; font-size:0.8rem; font-weight:700; cursor:pointer; border:1px solid ' +
        (this.topic === t.id ? '#dc2626' : 'rgba(255,255,255,0.14)') + '; background:' +
        (this.topic === t.id ? 'rgba(220,38,38,0.85)' : 'rgba(12,14,20,0.82)') + '; color:#fff;">' + t.title + '</button>'
    ).join('');

    const cardsHtml = filtered.length ? filtered.map(r => {
      const wordsList = (r.words || []).map(w => {
        const safeW = w.word.replace(/'/g, "\\'");
        return '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:8px 10px; background:rgba(255,255,255,0.04); border-radius:6px; border:1px solid rgba(255,255,255,0.07);">' +
          '<div style="min-width:0;">' +
            '<div style="display:flex; align-items:center; flex-wrap:wrap; gap:6px;">' +
              '<span style="font-size:1rem; font-weight:800; color:#fff;">' + w.word + '</span>' +
              '<span style="font-size:0.8rem; color:#f87171;">[' + w.tr + ']</span>' +
              '<span style="font-size:0.86rem; color:#e5e7eb;">— ' + w.mean + '</span>' +
            '</div>' +
            '<div style="font-size:0.75rem; color:#9ca3af; margin-top:2px;">Сборка: <span style="color:#fcd34d;">' + w.formula + '</span></div>' +
          '</div>' +
          '<div style="display:flex; align-items:center; gap:4px; flex-shrink:0;">' +
            '<button class="lt-icon-btn" style="padding:4px 8px; font-size:0.74rem;" title="Прослушать слово" onclick="HanjaPage.speak(\'' + safeW + '\')">Звук</button>' +
            '<button class="lt-icon-btn" style="padding:4px 8px; font-size:0.74rem;" title="Произнести в микрофон" onclick="HanjaPage.checkSpeech(\'' + safeW + '\')">Микр.</button>' +
            '<button class="lt-icon-btn" style="padding:4px 8px; font-size:0.74rem;" title="Добавить в Личный словарь" onclick="HanjaPage.saveToDict(\'' + r.id + '\', \'' + safeW + '\')">+ Словарь</button>' +
          '</div>' +
        '</div>';
      }).join('');

      return '<div style="background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.15); border-radius:8px; padding:16px; display:flex; flex-direction:column; gap:12px;">' +
        '<div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:12px;">' +
          '<div style="display:flex; align-items:center; gap:14px;">' +
            '<div style="width:64px; height:64px; border-radius:8px; background:rgba(220,38,38,0.16); border:1px solid rgba(220,38,38,0.5); display:flex; align-items:center; justify-content:center; font-size:2.1rem; font-weight:800; color:#fff; flex-shrink:0;">' + r.hanja + '</div>' +
            '<div>' +
              '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">' +
                '<span style="font-size:1.25rem; font-weight:800; color:#fff;">' + r.hangul + '</span>' +
                '<span style="font-size:0.9rem; color:#f87171; font-weight:700;">[' + r.tr + ']</span>' +
                '<span style="font-size:0.74rem; color:#9ca3af; background:rgba(255,255,255,0.06); padding:2px 7px; border-radius:4px;">Черт: ' + r.strokes + '</span>' +
              '</div>' +
              '<div style="font-size:0.98rem; font-weight:700; color:#fcd34d; margin-top:2px;">' + r.meaning + '</div>' +
              '<div style="font-size:0.8rem; color:#9ca3af; margin-top:3px;">' + r.hint + '</div>' +
            '</div>' +
          '</div>' +
          '<button class="lt-btn-secondary" style="padding:6px 12px;" onclick="HanjaPage.speak(\'' + r.hangul + '\')">Озвучить слог</button>' +
        '</div>' +
        '<div>' +
          '<div style="font-size:0.74rem; text-transform:uppercase; letter-spacing:0.8px; color:#9ca3af; font-weight:700; margin-bottom:7px;">Конструктор слов с этим корнем:</div>' +
          '<div style="display:flex; flex-direction:column; gap:6px;">' + wordsList + '</div>' +
        '</div>' +
      '</div>';
    }).join('') : '<div style="padding:24px; text-align:center; color:#9ca3af; background:rgba(12,14,20,0.84); border-radius:6px;">По вашему запросу корней не найдено</div>';

    root.innerHTML =
      '<div style="width:100%; max-width:860px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px; background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); padding:12px 16px; border:1px solid rgba(220,38,38,0.45); border-radius:6px;">' +
          '<div>' +
            '<h2 style="font-size:1.15rem; margin:0;">Корни слов (Ханча • 漢字)</h2>' +
            '<div style="font-size:0.8rem; color:#9ca3af; margin-top:2px;">Изучайте один корень — понимайте десятки корейских слов</div>' +
          '</div>' +
          '<div style="display:flex; gap:8px; flex-wrap:wrap;">' +
            '<button class="lt-btn-primary" style="padding:6px 12px;" onclick="HanjaPage.openQuizModal()">Мини-игра: Собери слово (+10 XP)</button>' +
            '<button class="lt-btn-secondary" style="padding:6px 12px;" onclick="Router.go(\'courses\', { lang: \'ko\' })">← К курсу</button>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; margin-bottom:14px;">' +
          '<div style="display:flex; flex-wrap:wrap; gap:6px;">' + topicsHtml + '</div>' +
                  '<input type="search" name="hanja_search_query" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" readonly onfocus="this.removeAttribute(\'readonly\')" class="lt-input" style="max-width:240px; padding:6px 10px; font-size:0.82rem;" placeholder="Поиск корня или слова..." value="' + this.search.replace(/"/g, '&quot;') + '" oninput="HanjaPage.setSearch(this.value)">' +
        '</div>' +
        '<div style="display:flex; flex-direction:column; gap:12px;">' + cardsHtml + '</div>' +
      '</div>';
  },
  setTopic(t) {
    this.topic = t;
    const root = document.getElementById('appRoot');
    if (root) this.render(root);
  },

  setSearch(val) {
    this.search = val;
    const root = document.getElementById('appRoot');
    if (root) this.render(root);
  },

  speak(text) {
    if (window.WordsPage) {
      WordsPage.lang = 'ko';
      WordsPage.speak(text);
    }
  },

  checkSpeech(text) {
    if (window.WordsPage) {
      WordsPage.lang = 'ko';
      WordsPage.checkSpeech(text);
    }
  },

  async saveToDict(rootId, wordText) {
    if (!AppState.user || !window.fbDb) {
      if (window.WordsPage) WordsPage.showToast('Войдите в аккаунт, чтобы сохранять слова', false);
      return;
    }
    const rootObj = (window.HanjaDatabase?.roots || []).find(r => r.id === rootId);
    const wObj = (rootObj?.words || []).find(w => w.word === wordText);
    if (!wObj) return;

    const customObj = {
      id: 'hj_' + wObj.word,
      lang: 'ko',
      cat: wObj.cat || 'abstract',
      sub: 'Ханча: ' + rootObj.hanja + ' (' + rootObj.hangul + ')',
      word: wObj.word,
      tr: wObj.tr,
      mean: wObj.mean,
      ex: '',
      exTr: 'Формула: ' + wObj.formula,
      isCustom: true
    };

    const ref = window.fbDb.collection('users').doc(AppState.user.uid);
    await ref.set({
      customWords: firebase.firestore.FieldValue.arrayUnion(customObj),
      personalDict: firebase.firestore.FieldValue.arrayUnion(customObj.id)
    }, { merge: true });

    if (window.WordsPage) WordsPage.showToast('«' + wObj.word + '» добавлено в Личный словарь!', true);
  },

  openQuizModal() {
    const allRoots = window.HanjaDatabase?.roots || [];
    const pool = [];
    allRoots.forEach(r => (r.words || []).forEach(w => pool.push({ ...w, rootHanja: r.hanja, rootMeaning: r.meaning })));
    if (pool.length < 4) return;

    const target = pool[Math.floor(Math.random() * pool.length)];
    const wrong = pool.filter(x => x.word !== target.word).sort(() => Math.random() - 0.5).slice(0, 3);
    const options = [target, ...wrong].sort(() => Math.random() - 0.5);

    const old = document.getElementById('ltHanjaQuizModal');
    if (old) old.remove();

    const modal = document.createElement('div');
    modal.id = 'ltHanjaQuizModal';
    modal.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.75); backdrop-filter:blur(4px); z-index:9999; display:flex; align-items:center; justify-content:center; padding:16px;';
    modal.innerHTML =
      '<div style="width:100%; max-width:440px; background:rgba(15,17,23,0.97); border:1px solid rgba(220,38,38,0.55); border-radius:10px; padding:20px; text-align:center;">' +
        '<div style="font-size:0.78rem; text-transform:uppercase; letter-spacing:1px; color:#f87171; font-weight:700; margin-bottom:8px;">Конструктор Ханча (+10 XP)</div>' +
        '<div style="font-size:0.95rem; color:#d1d5db; margin-bottom:10px;">Какое слово собирается из формулы:</div>' +
        '<div style="font-size:1.1rem; font-weight:800; color:#fcd34d; background:rgba(255,255,255,0.05); padding:10px; border-radius:8px; margin-bottom:14px;">' + target.formula + '</div>' +
        '<div style="display:flex; flex-direction:column; gap:8px; margin-bottom:14px;">' +
          options.map(opt =>
            '<button type="button" class="lt-glass-drop-item" style="background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.14); padding:10px 14px; text-align:center;" onclick="HanjaPage.answerQuiz(this, ' + (opt.word === target.word) + ', \'' + target.word + '\')">' +
              '<div style="font-weight:800; font-size:1rem; color:#fff;">' + opt.word + ' <span style="color:#9ca3af; font-weight:400;">[' + opt.tr + ']</span></div>' +
              '<div style="font-size:0.8rem; color:#9ca3af;">' + opt.mean + '</div>' +
            '</button>'
          ).join('') +
        '</div>' +
        '<div style="display:flex; justify-content:center; gap:8px;">' +
          '<button class="lt-btn-secondary" style="padding:6px 14px;" onclick="document.getElementById(\'ltHanjaQuizModal\').remove()">Закрыть</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);
  },

  async answerQuiz(btn, isCorrect, correctWord) {
    if (isCorrect) {
      btn.style.borderColor = '#10b981';
      btn.style.background = 'rgba(16,185,129,0.22)';
      if (window.WordsPage) WordsPage.showToast('Верно! ' + correctWord + ' (+10 XP)', true);
      if (AppState.user && window.fbDb) {
        await window.fbDb.collection('users').doc(AppState.user.uid).update({
          xp: firebase.firestore.FieldValue.increment(10)
        }).catch(() => {});
      }
      setTimeout(() => this.openQuizModal(), 1100);
    } else {
      btn.style.borderColor = '#ef4444';
      btn.style.background = 'rgba(239,68,68,0.22)';
      if (window.WordsPage) WordsPage.showToast('Неверно, попробуйте другой вариант!', false);
    }
  }
};
