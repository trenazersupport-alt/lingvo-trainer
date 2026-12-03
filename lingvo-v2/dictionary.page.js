/* --- ЛИЧНЫЙ СЛОВАРЬ KR / GB (dictionary.page.js) --- */
window.DictionaryPage = {
  lang: 'ko',
  folder: null, // 'dict' | 'repeat' | 'learned'
  cat: null,
  userData: { dict: [], repeat: [], learned: [], custom: [] },

  async render(root, params = {}) {
    this.lang = params.lang || AppState.selectedLang || 'ko';
    AppState.selectedLang = this.lang;
    this.folder = params.folder || null;
    this.cat = params.cat || null;

    document.body.classList.remove('theme-ko', 'theme-en');
    document.body.classList.add(this.lang === 'ko' ? 'theme-ko' : 'theme-en');

    await this.loadData();

    if (!this.folder) {
      this.renderFolders(root);
    } else if (!this.cat) {
      this.renderFolderCategories(root);
    } else {
      this.renderFolderWords(root);
    }
  },

  async loadData() {
    if (!AppState.user || !window.fbDb) return;
    try {
      const doc = await window.fbDb.collection('users').doc(AppState.user.uid).get();
      const d = doc.exists ? doc.data() : {};
      this.userData = {
        dict: d.personalDict || [],
        repeat: d.repeatWords || [],
        learned: d.learnedWords || [],
        custom: (d.customWords || []).filter(w => w.lang === this.lang)
      };
    } catch (e) {}
  },

  getWordsInFolder(folderKey) {
    const baseWords = window.WordsDatabase?.words?.[this.lang] || [];
    const customWords = this.userData.custom || [];
    const allPool = [...customWords, ...baseWords];
    const ids = this.userData[folderKey] || [];
    return allPool.filter(w => ids.includes(w.id));
  },

  renderFolders(root) {
    const isKo = this.lang === 'ko';
    const folders = [
      {
        key: 'dict',
        title: 'Мои добавленные слова',
        desc: 'Слова из базы и ваши собственные добавленные слова с озвучкой и примерами',
        count: this.getWordsInFolder('dict').length
      },
      {
        key: 'repeat',
        title: 'Повторить',
        desc: 'Слова, отложенные через кнопку «Повторить позже» для закрепления',
        count: this.getWordsInFolder('repeat').length
      },
      {
        key: 'learned',
        title: 'Выучено',
        desc: 'Освоенные слова из всех категорий курса',
        count: this.getWordsInFolder('learned').length
      }
    ];

    root.innerHTML =
      '<div style="width:100%; max-width:660px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:18px; background:rgba(12,14,20,0.86); backdrop-filter:blur(12px); padding:12px 16px; border:1px solid rgba(220,38,38,0.45); border-radius:6px;">' +
          '<h2 style="font-size:1.15rem; margin:0;">Личный словарь (' + (isKo ? 'KR' : 'GB') + ')</h2>' +
          '<button class="lt-btn-secondary" style="padding:6px 12px;" onclick="Router.go(\'courses\', { lang: \'' + this.lang + '\' })">← К курсу</button>' +
        '</div>' +
        '<div style="display:flex; flex-direction:column; gap:10px;">' +
          folders.map(f =>
            '<button class="lt-glass-drop-item" style="background:rgba(12,14,20,0.86); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.16); padding:16px 18px; display:flex; justify-content:space-between; align-items:center; gap:12px;" onclick="DictionaryPage.openFolder(\'' + f.key + '\')">' +
              '<div>' +
                '<div class="lt-glass-drop-title" style="font-size:1rem;">' + f.title + '</div>' +
                '<div class="lt-glass-drop-sub" style="margin-top:4px;">' + f.desc + '</div>' +
              '</div>' +
              '<span style="font-size:0.82rem; font-weight:700; color:#f87171; background:rgba(220,38,38,0.16); border:1px solid rgba(220,38,38,0.4); padding:4px 10px; border-radius:12px; white-space:nowrap;">' + f.count + ' сл.</span>' +
            '</button>'
          ).join('') +
        '</div>' +
      '</div>';
  },

  openFolder(folderKey) {
    this.folder = folderKey;
    this.cat = null;
    const root = document.getElementById('appRoot');
    if (root) this.renderFolderCategories(root);
  },
  renderFolderCategories(root) {
    const folderTitles = {
      dict: 'Мои добавленные слова',
      repeat: 'Повторить',
      learned: 'Выучено'
    };
    const cats = window.WordsDatabase?.categories || [];
    const folderWords = this.getWordsInFolder(this.folder);

      const renderGroup = (heading, groupKey) => {
      const list = cats.filter(c => c.group === groupKey && folderWords.some(w => w.cat === c.id));
      if (!list.length) return '';

      return '<div style="margin-bottom:22px;">' +
        '<div style="font-size:0.78rem; text-transform:uppercase; letter-spacing:1px; color:#9ca3af; font-weight:700; margin-bottom:8px;">' + heading + '</div>' +
        '<div style="display:flex; flex-direction:column; gap:8px;">' +
          list.map(c => {
            const cnt = folderWords.filter(w => w.cat === c.id).length;
            return '<button class="lt-glass-drop-item" style="background:rgba(12,14,20,0.84); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.16); padding:13px 16px; display:flex; justify-content:space-between; align-items:center;" onclick="DictionaryPage.openCategory(\'' + c.id + '\')">' +
              '<div>' +
                '<div class="lt-glass-drop-title">' + c.title + ' <span style="font-size:0.72rem; color:#f87171; border:1px solid rgba(220,38,38,0.45); padding:1px 6px; border-radius:4px; margin-left:6px;">' + c.posBadge + '</span></div>' +
                '<div class="lt-glass-drop-sub">' + c.desc + '</div>' +
              '</div>' +
              '<span style="font-size:0.8rem; color:#6ee7b7; font-weight:700; white-space:nowrap; margin-left:12px;">' + cnt + ' сл.</span>' +
            '</button>';
          }).join('') +
        '</div>' +
      '</div>';
    };

    const addBtn = this.folder === 'dict'
      ? '<button class="lt-btn-primary" style="padding:6px 12px;" onclick="DictionaryPage.openAddWordModal()">+ Добавить слово</button>'
      : '';

    const contentHtml = (renderGroup('Смысловые категории', 'meaning') + renderGroup('По сфере употребления и стилистике (лексика)', 'style')) ||
      '<div style="padding:26px; text-align:center; color:#9ca3af; background:rgba(12,14,20,0.84); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.14); border-radius:6px;">В этой папке пока нет добавленных слов</div>';

    root.innerHTML =
      '<div style="width:100%; max-width:680px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:18px; background:rgba(12,14,20,0.86); backdrop-filter:blur(12px); padding:12px 16px; border:1px solid rgba(220,38,38,0.45); border-radius:6px;">' +
          '<div style="display:flex; align-items:center; gap:10px;">' +
            '<button class="lt-btn-secondary" style="padding:5px 10px;" onclick="DictionaryPage.render(document.getElementById(\'appRoot\'), { lang: \'' + this.lang + '\' })">← Назад</button>' +
            '<h2 style="font-size:1.1rem; margin:0;">' + (folderTitles[this.folder] || 'Словарь') + '</h2>' +
          '</div>' +
          addBtn +
        '</div>' +
        contentHtml +
      '</div>';
  },
  openCategory(catId) {
    this.cat = catId;
    const root = document.getElementById('appRoot');
    if (root) this.renderFolderWords(root);
  },

  renderFolderWords(root) {
    const cats = window.WordsDatabase?.categories || [];
    const catObj = cats.find(c => c.id === this.cat) || { title: 'Категория', posBadge: 'Слово' };
    const words = this.getWordsInFolder(this.folder).filter(w => w.cat === this.cat);

    const renderSentence = (sentence) => {
      if (!sentence) return '';
      return sentence.split(/\s+/).map(token => {
        const clean = token.replace(/[.,!?;:"'()]/g, '');
        return '<span onclick="WordsPage.speak(\'' + clean.replace(/'/g, "\\'") + '\')" style="cursor:pointer; border-bottom:1px dashed rgba(255,255,255,0.35); padding:0 2px;">' + token + '</span>';
      }).join(' ');
    };

    const cardsHtml = words.length ? words.map(w => {
      const safeWord = (w.word || '').replace(/'/g, "\\'");
      const safeEx = (w.ex || '').replace(/'/g, "\\'");
      return '<div style="background:rgba(12,14,20,0.86); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.14); border-radius:6px; padding:12px 15px; display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">' +
        '<div style="flex:1; min-width:0;">' +
          '<div style="display:flex; align-items:center; flex-wrap:wrap; gap:8px;">' +
            '<span style="font-size:1.15rem; font-weight:800; color:#fff;">' + w.word + '</span>' +
            (w.tr ? '<span style="font-size:0.85rem; color:#f87171;">[' + w.tr + ']</span>' : '') +
            '<span style="font-size:0.72rem; background:rgba(220,38,38,0.22); border:1px solid rgba(220,38,38,0.45); color:#fca5a5; padding:1px 6px; border-radius:4px;">' + catObj.posBadge + '</span>' +
            (w.isCustom ? '<span style="font-size:0.72rem; background:rgba(59,130,246,0.2); border:1px solid #3b82f6; color:#93c5fd; padding:1px 6px; border-radius:4px;">Моё слово</span>' : '') +
          '</div>' +
          '<div style="font-size:0.94rem; color:#e5e7eb; margin-top:3px;">' + w.mean + '</div>' +
          (w.ex ? '<div style="margin-top:8px; padding:7px 10px; background:rgba(255,255,255,0.04); border-left:2px solid #dc2626; border-radius:4px;">' +
            '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">' +
              '<div style="font-size:0.9rem; color:#f3f4f6;">' + renderSentence(w.ex) + '</div>' +
              '<div style="display:flex; gap:5px; flex-shrink:0;">' +
                '<button class="lt-icon-btn" style="padding:3px 7px; font-size:0.75rem;" onclick="WordsPage.speak(\'' + safeEx + '\')">Звук</button>' +
                '<button class="lt-icon-btn" style="padding:3px 7px; font-size:0.75rem;" onclick="WordsPage.checkSpeech(\'' + safeEx + '\')">Микр.</button>' +
              '</div>' +
            '</div>' +
            (w.exTr ? '<div style="font-size:0.78rem; color:#9ca3af; margin-top:3px;">' + w.exTr + '</div>' : '') +
          '</div>' : '') +
        '</div>' +
        '<div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">' +
          '<button class="lt-icon-btn" style="padding:6px 9px;" onclick="WordsPage.checkSpeech(\'' + safeWord + '\')">Микр.</button>' +
          '<button class="lt-icon-btn" style="padding:6px 9px;" onclick="WordsPage.speak(\'' + safeWord + '\')">Звук</button>' +
          '<button class="lt-arrow-toggle" style="padding:6px 9px;" onclick="DictionaryPage.openItemMenu(this, \'' + w.id + '\')"><span class="lt-arr">▾</span></button>' +
        '</div>' +
      '</div>';
    }).join('') : '<div style="padding:24px; text-align:center; color:#9ca3af; background:rgba(12,14,20,0.82); border-radius:6px;">В этой категории пока нет слов</div>';

    root.innerHTML =
      '<div style="width:100%; max-width:860px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px; background:rgba(12,14,20,0.86); backdrop-filter:blur(12px); padding:12px 16px; border:1px solid rgba(220,38,38,0.45); border-radius:6px;">' +
          '<div style="display:flex; align-items:center; gap:10px;">' +
            '<button class="lt-btn-secondary" style="padding:5px 10px;" onclick="DictionaryPage.openFolder(\'' + this.folder + '\')">← К категориям</button>' +
            '<h2 style="font-size:1.05rem; margin:0;">' + catObj.title + '</h2>' +
          '</div>' +
          (this.folder === 'dict' ? '<button class="lt-btn-primary" style="padding:6px 12px;" onclick="DictionaryPage.openAddWordModal(\'' + this.cat + '\')">+ Добавить слово</button>' : '') +
        '</div>' +
        '<div style="display:flex; flex-direction:column; gap:8px;">' + cardsHtml + '</div>' +
      '</div>';
  },
  openAddWordModal(preselectCat = 'concrete') {
    const old = document.getElementById('ltAddCustomWordModal');
    if (old) old.remove();

    const cats = window.WordsDatabase?.categories || [];
    const isKo = this.lang === 'ko';

    const modal = document.createElement('div');
    modal.id = 'ltAddCustomWordModal';
    modal.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.74); backdrop-filter:blur(4px); z-index:9999; display:flex; align-items:center; justify-content:center; padding:16px;';
    modal.innerHTML =
      '<div style="width:100%; max-width:480px; background:rgba(15,17,23,0.97); border:1px solid rgba(220,38,38,0.5); border-radius:8px; padding:18px;">' +
        '<h3 style="margin:0 0 12px 0; font-size:1.06rem;">Добавить своё слово (' + (isKo ? 'KR Корейский' : 'GB Английский') + ')</h3>' +
        '<label style="display:block; font-size:0.78rem; color:#9ca3af; margin-bottom:4px;">Слово на русском языке</label>' +
        '<div style="display:flex; gap:8px; margin-bottom:10px;">' +
          '<input id="ltCwRu" type="text" class="lt-input" placeholder="Например: Путешествие">' +
          '<button type="button" id="ltCwAutoBtn" class="lt-btn-secondary" style="white-space:nowrap; padding:0 12px;" onclick="DictionaryPage.autoTranslateWord()">Перевести</button>' +
        '</div>' +
        '<label style="display:block; font-size:0.78rem; color:#9ca3af; margin-bottom:4px;">Перевод (' + (isKo ? 'Корейский' : 'Английский') + ')</label>' +
        '<div style="display:flex; gap:8px; margin-bottom:10px;">' +
          '<input id="ltCwForeign" type="text" class="lt-input" placeholder="' + (isKo ? '여행' : 'Journey') + '">' +
          '<button type="button" class="lt-icon-btn" style="padding:0 10px;" onclick="WordsPage.speak(document.getElementById(\'ltCwForeign\').value)">Звук</button>' +
        '</div>' +
        '<label style="display:block; font-size:0.78rem; color:#9ca3af; margin-bottom:4px;">Транскрипция (русскими буквами)</label>' +
        '<input id="ltCwTr" type="text" class="lt-input" style="margin-bottom:10px;" placeholder="' + (isKo ? 'ёхэн' : 'джёрни') + '">' +
        '<label style="display:block; font-size:0.78rem; color:#9ca3af; margin-bottom:4px;">Категория</label>' +
        '<select id="ltCwCat" class="lt-input" style="margin-bottom:10px;">' +
          cats.map(c => '<option value="' + c.id + '"' + (c.id === preselectCat ? ' selected' : '') + '>' + c.title + ' (' + c.posBadge + ')</option>').join('') +
        '</select>' +
        '<label style="display:block; font-size:0.78rem; color:#9ca3af; margin-bottom:4px;">Пример предложения (необязательно)</label>' +
        '<input id="ltCwEx" type="text" class="lt-input" style="margin-bottom:6px;" placeholder="Предложение на изучаемом языке">' +
        '<input id="ltCwExTr" type="text" class="lt-input" style="margin-bottom:14px;" placeholder="Перевод предложения">' +
        '<div style="display:flex; justify-content:flex-end; gap:8px;">' +
          '<button class="lt-btn-secondary" onclick="document.getElementById(\'ltAddCustomWordModal\').remove()">Отмена</button>' +
          '<button class="lt-btn-primary" onclick="DictionaryPage.saveCustomWord()">Сохранить в словарь</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);
  },

  async autoTranslateWord() {
    const ruText = document.getElementById('ltCwRu')?.value.trim();
    if (!ruText) return WordsPage.showToast('Введите слово на русском языке', false);

    const btn = document.getElementById('ltCwAutoBtn');
    if (btn) btn.textContent = '...';

    try {
      const targetPair = this.lang === 'ko' ? 'ru|ko' : 'ru|en';
      const res = await fetch('https://translated.net' + encodeURIComponent(ruText) + '&langpair=' + targetPair);
      const data = await res.json();
      const translated = (data?.responseData?.translatedText || '').trim();

      if (translated) {
        document.getElementById('ltCwForeign').value = translated;
        document.getElementById('ltCwTr').value = this.makeRusTranscription(translated, this.lang);
        WordsPage.showToast('Перевод и транскрипция подставлены!', true);
      }
    } catch (e) {
      WordsPage.showToast('Не удалось выполнить автоперевод, введите вручную', false);
    } finally {
      if (btn) btn.textContent = 'Перевести';
    }
  },

  makeRusTranscription(text, lang) {
    if (lang === 'en') {
      const map = { sh:'ш', ch:'ч', th:'з', ph:'ф', oo:'у', ee:'и', ea:'и', ou:'ау', ay:'эй', ai:'эй', a:'а', b:'б', c:'к', d:'д', e:'е', f:'ф', g:'г', h:'х', i:'и', j:'дж', k:'к', l:'л', m:'м', n:'н', o:'о', p:'п', q:'к', r:'р', s:'с', t:'т', u:'у', v:'в', w:'в', x:'кс', y:'й', z:'з' };
      let s = text.toLowerCase();
      Object.keys(map).sort((a, b) => b.length - a.length).forEach(k => { s = s.split(k).join(map[k]); });
      return s;
    }
    const initials = ['г','кк','н','д','тт','р','м','б','пп','с','сс','','дж','чч','чх','кх','тх','пх','х'];
    const medials = ['а','э','я','йэ','о','э','ё','йе','о','ва','вэ','ве','ё','у','во','вэ','ви','ю','ы','ый','и'];
    const finals = ['','к','к','кс','н','нч','нх','т','ль','льг','льм','льб','льс','льтх','льпх','льх','м','п','пс','т','сс','н','ч','чх','кх','тх','пх','х'];
    let out = '';
    for (const ch of text) {
      const code = ch.charCodeAt(0) - 0xAC00;
      if (code >= 0 && code <= 11171) {
        const i = Math.floor(code / 588);
        const m = Math.floor((code % 588) / 28);
        const f = code % 28;
        out += initials[i] + medials[m] + finals[f];
      } else {
        out += ch;
      }
    }
    return out;
  },

  async saveCustomWord() {
    if (!AppState.user || !window.fbDb) return WordsPage.showToast('Войдите в аккаунт', false);
    const mean = document.getElementById('ltCwRu')?.value.trim();
    const word = document.getElementById('ltCwForeign')?.value.trim();
    const tr = document.getElementById('ltCwTr')?.value.trim();
    const cat = document.getElementById('ltCwCat')?.value || 'concrete';
    const ex = document.getElementById('ltCwEx')?.value.trim() || '';
    const exTr = document.getElementById('ltCwExTr')?.value.trim() || '';

    if (!mean || !word) return WordsPage.showToast('Заполните русское слово и перевод', false);

    const newObj = {
      id: 'cw_' + Date.now(),
      lang: this.lang,
      cat,
      sub: 'Личное слово',
      word,
      tr,
      mean,
      ex,
      exTr,
      isCustom: true
    };

    const ref = window.fbDb.collection('users').doc(AppState.user.uid);
    await ref.set({
      customWords: firebase.firestore.FieldValue.arrayUnion(newObj),
      personalDict: firebase.firestore.FieldValue.arrayUnion(newObj.id)
    }, { merge: true });

    document.getElementById('ltAddCustomWordModal')?.remove();
    WordsPage.showToast('Слово добавлено в Личный словарь!', true);

    const root = document.getElementById('appRoot');
    if (root) this.render(root, { lang: this.lang, folder: 'dict', cat });
  },

  openItemMenu(btn, wordId) {
    const dbMap = { dict: 'personalDict', repeat: 'repeatWords', learned: 'learnedWords' };
    const items = [];
    if (this.folder !== 'dict') items.push({ title: 'В Личный словарь', onClick: () => this.moveWord(wordId, 'personalDict') });
    if (this.folder !== 'repeat') items.push({ title: 'В «Повторить»', onClick: () => this.moveWord(wordId, 'repeatWords') });
    if (this.folder !== 'learned') items.push({ title: 'Отметить выученным', onClick: () => this.moveWord(wordId, 'learnedWords') });
    items.push({
      title: 'Убрать из этой папки',
      danger: true,
      onClick: async () => {
        const ref = window.fbDb.collection('users').doc(AppState.user.uid);
        await ref.update({ [dbMap[this.folder]]: firebase.firestore.FieldValue.arrayRemove(wordId) });
        WordsPage.showToast('Слово убрано из папки', true);
        const root = document.getElementById('appRoot');
        if (root) this.render(root, { lang: this.lang, folder: this.folder, cat: this.cat });
      }
    });
    GlassUI.toggleDropdown(btn, items);
  },

  async moveWord(wordId, targetField) {
    const ref = window.fbDb.collection('users').doc(AppState.user.uid);
    await ref.set({ [targetField]: firebase.firestore.FieldValue.arrayUnion(wordId) }, { merge: true });
    WordsPage.showToast('Слово добавлено в выбранную папку!', true);
  }
};
