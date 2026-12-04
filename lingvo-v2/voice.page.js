/* --- СТУДИЯ ТРЕНИРОВКИ ГОЛОСА KR / GB (voice.page.js) --- */
window.VoicePage = {
  lang: 'ko',
  mode: null, // 'repeat' | 'categories' | 'alphabet' | 'numbers' | 'custom'
  selectedCat: null,
  numSystem: null, // 'koNative' | 'koSino'
  expandedGroup: null,
  userData: { repeat: [], learned: [], customVoice: [], overrides: {} },
  session: null,
  timerId: null,
  recObj: null,

  async render(root, params = {}) {
    this.stopAudio();
    this.lang = params.lang || AppState.selectedLang || 'ko';
    AppState.selectedLang = this.lang;
    this.mode = params.mode || null;
    this.selectedCat = params.cat || null;
    this.numSystem = params.numSystem || null;

    document.body.classList.remove('theme-ko', 'theme-en');
    document.body.classList.add(this.lang === 'ko' ? 'theme-ko' : 'theme-en');

    await this.loadUserData();

    if (!this.mode) {
      this.renderModes(root);
    } else if (this.mode === 'categories' && !this.selectedCat) {
      this.renderCategorySelect(root);
    } else if (this.mode === 'numbers' && this.lang === 'ko' && !this.numSystem) {
      this.renderNumSystemSelect(root);
    } else {
      this.renderGroupSelect(root);
    }
  },

  async loadUserData() {
    if (!AppState.user || !window.fbDb) return;
    try {
      const doc = await window.fbDb.collection('users').doc(AppState.user.uid).get();
      const d = doc.exists ? doc.data() : {};
      this.userData = {
        repeat: d.repeatWords || [],
        learned: d.learnedWords || [],
        customVoice: (d.customVoiceCards || []).filter(w => w.lang === this.lang),
        overrides: d.voiceOverrides || {}
      };
    } catch (e) {}
  },

  chunkBy13(list) {
    const size = this.mode === 'numbers' ? 10 : 13;
    const res = [];
    for (let i = 0; i < list.length; i += size) {
      res.push(list.slice(i, i + size));
    }
    return res;
  },

  getPoolForMode() {
    const baseWords = window.WordsDatabase?.words?.[this.lang] || [];
    let raw = [];
    if (this.mode === 'repeat') {
      const ids = [...new Set([...this.userData.repeat, ...this.userData.learned])];
      raw = baseWords.filter(w => ids.includes(w.id));
    } else if (this.mode === 'categories') {
      raw = baseWords.filter(w => w.cat === this.selectedCat);
    } else if (this.mode === 'alphabet') {
      raw = window.VoiceDatabase?.alphabet?.[this.lang] || [];
    } else if (this.mode === 'numbers') {
      raw = this.lang === 'ko'
        ? (window.VoiceDatabase?.numbers?.[this.numSystem || 'koNative'] || [])
        : (window.VoiceDatabase?.numbers?.en || []);
    } else if (this.mode === 'custom') {
      raw = this.userData.customVoice || [];
    }

    const ov = this.userData.overrides || {};
    return raw.map(item => ov[item.id] ? { ...item, word: ov[item.id].word, mean: ov[item.id].mean, isEdited: true } : item);
  },
  renderModes(root) {
    const isKo = this.lang === 'ko';
    const modes = [
      {
        id: 'repeat',
        title: 'Повторение',
        sub: 'Выученные и отложенные слова группами по 13 — до безошибочного прохождения серии',
        badge: 'Серии × 13'
      },
      {
        id: 'categories',
        title: 'Повторение по категориям',
        sub: 'Тематические наборы карточек по 13 слов для системного расширения словаря',
        badge: 'Темы'
      },
      {
        id: 'alphabet',
        title: isKo ? 'Хангыль' : 'Алфавит',
        sub: isKo ? 'Тренировка чтения и произношения слогов группами по 13 символов' : 'Буквы, звуки и базовые слова группами по 13 карточек',
        badge: 'База'
      },
      {
        id: 'numbers',
        title: 'Числа',
        sub: isKo ? 'Корейские и китайские числительные группами по 13' : 'Числительные и счёт группами по 13',
        badge: 'Счёт'
      },
      {
        id: 'custom',
        title: 'Личные карточки',
        sub: 'Ваши собственные наборы по 13 слов с проверкой произношения',
        badge: 'Свои наборы'
      }
    ];

    root.innerHTML =
      '<div style="width:100%; max-width:680px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:18px; background:rgba(10,12,18,0.9); backdrop-filter:blur(14px); padding:14px 18px; border:1px solid rgba(220,38,38,0.5); border-radius:6px;">' +
          '<div>' +
            '<div style="font-size:0.72rem; text-transform:uppercase; letter-spacing:1.2px; color:#f87171; font-weight:700;">Фонетический терминал • ' + (isKo ? 'KR' : 'GB') + '</div>' +
            '<h2 style="font-size:1.18rem; margin:2px 0 0 0;">Тренировка голоса</h2>' +
          '</div>' +
          '<button class="lt-btn-secondary" style="padding:6px 12px;" onclick="Router.go(\'courses\', { lang: \'' + this.lang + '\' })">← К курсу</button>' +
        '</div>' +
        '<div style="display:flex; flex-direction:column; gap:10px;">' +
          modes.map(m =>
            '<button class="lt-glass-drop-item" style="background:rgba(10,12,18,0.88); backdrop-filter:blur(14px); border:1px solid rgba(220,38,38,0.38); padding:15px 18px; display:flex; justify-content:space-between; align-items:center; gap:12px;" onclick="VoicePage.selectMode(\'' + m.id + '\')">' +
              '<div>' +
                '<div class="lt-glass-drop-title" style="font-size:1.02rem; letter-spacing:0.3px;">' + m.title + '</div>' +
                '<div class="lt-glass-drop-sub" style="margin-top:4px;">' + m.sub + '</div>' +
              '</div>' +
              '<span style="font-size:0.74rem; font-weight:700; color:#fca5a5; background:rgba(220,38,38,0.16); border:1px solid rgba(220,38,38,0.45); padding:3px 9px; border-radius:4px; white-space:nowrap;">' + m.badge + '</span>' +
            '</button>'
          ).join('') +
        '</div>' +
      '</div>';
  },

   selectMode(modeId) {
    this.mode = modeId;
    this.selectedCat = null;
    this.numSystem = null;
    const root = document.getElementById('appRoot');
    if (!root) return;
    if (modeId === 'categories') this.renderCategorySelect(root);
    else if (modeId === 'numbers' && this.lang === 'ko') this.renderNumSystemSelect(root);
    else this.renderGroupSelect(root);
  },

  renderNumSystemSelect(root) {
    root.innerHTML =
      '<div style="width:100%; max-width:680px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:16px; background:rgba(10,12,18,0.9); backdrop-filter:blur(14px); padding:12px 16px; border:1px solid rgba(220,38,38,0.5); border-radius:6px;">' +
          '<h2 style="font-size:1.1rem; margin:0;">Числа в корейском языке</h2>' +
          '<button class="lt-btn-secondary" style="padding:6px 12px;" onclick="VoicePage.render(document.getElementById(\'appRoot\'), { lang: \'ko\' })">← К режимам</button>' +
        '</div>' +
        '<div style="display:flex; flex-direction:column; gap:10px;">' +
          '<button class="lt-glass-drop-item" style="background:rgba(10,12,18,0.88); border:1px solid rgba(220,38,38,0.42); padding:16px 18px; display:flex; justify-content:space-between; align-items:center;" onclick="VoicePage.openNumSystem(\'koNative\')">' +
            '<div>' +
              '<div class="lt-glass-drop-title" style="font-size:1.02rem;">Корейские числительные (하나, 둘, 셋...)</div>' +
              '<div class="lt-glass-drop-sub" style="margin-top:4px;">Для возраста, часов и подсчёта предметов • 10 групп по 10 чисел (1–100)</div>' +
            '</div>' +
            '<span style="font-size:0.76rem; color:#fca5a5; font-weight:700;">1–100 →</span>' +
          '</button>' +
          '<button class="lt-glass-drop-item" style="background:rgba(10,12,18,0.88); border:1px solid rgba(220,38,38,0.42); padding:16px 18px; display:flex; justify-content:space-between; align-items:center;" onclick="VoicePage.openNumSystem(\'koSino\')">' +
            '<div>' +
              '<div class="lt-glass-drop-title" style="font-size:1.02rem;">Китайские числительные (일, 이, 삼...)</div>' +
              '<div class="lt-glass-drop-sub" style="margin-top:4px;">Для дат, денег, минут и номеров • 10 групп по 10 чисел (1–100)</div>' +
            '</div>' +
            '<span style="font-size:0.76rem; color:#fca5a5; font-weight:700;">1–100 →</span>' +
          '</button>' +
        '</div>' +
      '</div>';
  },

  openNumSystem(sys) {
    this.numSystem = sys;
    const root = document.getElementById('appRoot');
    if (root) this.renderGroupSelect(root);
  },

  renderCategorySelect(root) {
    const cats = window.WordsDatabase?.categories || [];
    const baseWords = window.WordsDatabase?.words?.[this.lang] || [];

    root.innerHTML =
      '<div style="width:100%; max-width:680px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:16px; background:rgba(10,12,18,0.9); backdrop-filter:blur(14px); padding:12px 16px; border:1px solid rgba(220,38,38,0.5); border-radius:6px;">' +
          '<h2 style="font-size:1.1rem; margin:0;">Повторение по категориям</h2>' +
          '<button class="lt-btn-secondary" style="padding:6px 12px;" onclick="VoicePage.render(document.getElementById(\'appRoot\'), { lang: \'' + this.lang + '\' })">← К режимам</button>' +
        '</div>' +
        '<div style="display:flex; flex-direction:column; gap:8px;">' +
          cats.map(c => {
            const cnt = baseWords.filter(w => w.cat === c.id).length;
            return '<button class="lt-glass-drop-item" style="background:rgba(10,12,18,0.86); border:1px solid rgba(255,255,255,0.15); padding:13px 16px; display:flex; justify-content:space-between; align-items:center;" onclick="VoicePage.openCatGroups(\'' + c.id + '\')">' +
              '<div>' +
                '<div class="lt-glass-drop-title">' + c.title + '</div>' +
                '<div class="lt-glass-drop-sub">' + c.desc + '</div>' +
              '</div>' +
              '<span style="font-size:0.78rem; color:#fcd34d; font-weight:700;">' + cnt + ' сл.</span>' +
            '</button>';
          }).join('') +
        '</div>' +
      '</div>';
  },

  openCatGroups(catId) {
    this.selectedCat = catId;
    const root = document.getElementById('appRoot');
    if (root) this.renderGroupSelect(root);
  },
   toggleGroupExpand(idx) {
    this.expandedGroup = this.expandedGroup === idx ? null : idx;
    const root = document.getElementById('appRoot');
    if (root) this.renderGroupSelect(root);
  },

  renderGroupSelect(root) {
    const modeNames = {
      repeat: 'Повторение (выученные и отложенные)',
      categories: 'Наборы по категории',
      alphabet: this.lang === 'ko' ? 'Хангыль (блоки по 13)' : 'Алфавит (блоки по 13)',
      numbers: this.lang === 'ko'
        ? (this.numSystem === 'koSino' ? 'Китайские числительные (по 10)' : 'Корейские числительные (по 10)')
        : 'Английские числительные (по 10)',
      custom: 'Личные карточки (наборы по 13)'
    };

    const isNum = this.mode === 'numbers';
    const chunkSize = isNum ? 10 : 13;
    const pool = this.getPoolForMode();
    const groups = this.chunkBy13(pool);

    const addCustomBtn = this.mode === 'custom'
      ? '<button class="lt-btn-primary" style="padding:6px 12px;" onclick="VoicePage.openCreateCustomModal()">+ Создать карточку</button>'
      : '';

    const backAction = this.mode === 'categories'
      ? "VoicePage.selectMode('categories')"
      : (isNum && this.lang === 'ko')
        ? "VoicePage.selectMode('numbers')"
        : "VoicePage.render(document.getElementById('appRoot'), { lang: '" + this.lang + "' })";

    const groupsHtml = groups.length ? groups.map((grp, idx) => {
      const isOpen = this.expandedGroup === idx;
      const grpTitle = isNum
        ? ('Числа ' + (idx * 10 + 1) + '–' + (idx * 10 + grp.length))
        : ('Группа #' + (idx + 1) + ' (' + grp.length + ' из ' + chunkSize + ')');

      const itemsListHtml = isOpen
        ? '<div style="margin-top:12px; padding-top:10px; border-top:1px solid rgba(255,255,255,0.1); display:flex; flex-direction:column; gap:6px;">' +
            grp.map(it => {
              const safeW = (it.word || '').replace(/'/g, "\\'");
              return '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:7px 10px; background:rgba(255,255,255,0.04); border-radius:5px;">' +
                '<div style="cursor:pointer; flex:1; min-width:0;" title="Нажмите, чтобы прослушать" onclick="WordsPage.lang=\'' + this.lang + '\'; WordsPage.speak(\'' + safeW + '\')">' +
                  '<span style="font-weight:800; color:#fff; font-size:0.95rem;">' + it.word + '</span>' +
                  '<span style="color:#9ca3af; font-size:0.84rem; margin-left:8px;">— ' + it.mean + '</span>' +
                  (it.isEdited ? '<span style="font-size:0.7rem; color:#60a5fa; margin-left:6px;">(изменено)</span>' : '') +
                '</div>' +
                '<div style="display:flex; align-items:center; gap:4px; flex-shrink:0;">' +
                  '<button class="lt-icon-btn" style="padding:3px 7px; font-size:0.74rem;" onclick="WordsPage.lang=\'' + this.lang + '\'; WordsPage.speak(\'' + safeW + '\')">Звук</button>' +
                  '<button class="lt-arrow-toggle" style="padding:3px 7px;" onclick="VoicePage.openCardItemMenu(this, \'' + it.id + '\')"><span class="lt-arr">▾</span></button>' +
                '</div>' +
              '</div>';
            }).join('') +
          '</div>'
        : '';

      return '<div style="background:rgba(10,12,18,0.88); backdrop-filter:blur(14px); border:1px solid rgba(220,38,38,0.4); border-radius:6px; padding:13px 16px;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:12px;">' +
          '<div style="cursor:pointer; flex:1;" onclick="VoicePage.toggleGroupExpand(' + idx + ')">' +
            '<div style="font-size:1rem; font-weight:800; color:#fff;">' + grpTitle + ' <span style="font-size:0.78rem; color:#f87171; margin-left:6px;">' + (isOpen ? '▲ Свернуть' : '▼ Показать список') + '</span></div>' +
            '<div style="font-size:0.8rem; color:#9ca3af; margin-top:3px;">' + grp.slice(0, 4).map(x => x.mean).join(', ') + (grp.length > 4 ? '...' : '') + '</div>' +
          '</div>' +
          '<button class="lt-btn-primary" style="padding:7px 14px; flex-shrink:0;" onclick="VoicePage.startSession(' + idx + ')">Запустить →</button>' +
        '</div>' +
        itemsListHtml +
      '</div>';
    }).join('') : '<div style="padding:26px; text-align:center; color:#9ca3af; background:rgba(10,12,18,0.85); border-radius:6px; border:1px solid rgba(255,255,255,0.12);">' +
      (this.mode === 'repeat'
        ? 'Пока нет слов для повторения. Отметьте слова в «Базе слов» как «Выучено» или «Повторить позже»!'
        : this.mode === 'custom'
          ? 'У вас пока нет личных карточек. Нажмите «+ Создать карточку», чтобы добавить свои слова!'
          : 'В этом разделе пока нет карточек.') +
    '</div>';

    root.innerHTML =
      '<div style="width:100%; max-width:680px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:16px; background:rgba(10,12,18,0.9); backdrop-filter:blur(14px); padding:12px 16px; border:1px solid rgba(220,38,38,0.5); border-radius:6px;">' +
          '<div style="display:flex; align-items:center; gap:10px;">' +
            '<button class="lt-btn-secondary" style="padding:5px 10px;" onclick="' + backAction + '">← Назад</button>' +
            '<h2 style="font-size:1.05rem; margin:0;">' + (modeNames[this.mode] || 'Группы слов') + '</h2>' +
          '</div>' +
          addCustomBtn +
        '</div>' +
        '<div style="display:flex; flex-direction:column; gap:10px;">' + groupsHtml + '</div>' +
      '</div>';
  },

  openCardItemMenu(btn, itemId) {
    const item = this.getPoolForMode().find(x => x.id === itemId);
    if (!item) return;

    const actions = [
      {
        title: 'Редактировать (для себя)',
        onClick: () => this.openEditCardModal(item)
      }
    ];
    if (this.mode === 'custom') {
      actions.push({
        title: 'Удалить карточку',
        danger: true,
        onClick: async () => {
          const orig = (this.userData.customVoice || []).find(c => c.id === itemId);
          if (!orig || !AppState.user) return;
          await window.fbDb.collection('users').doc(AppState.user.uid).update({
            customVoiceCards: firebase.firestore.FieldValue.arrayRemove(orig)
          });
          WordsPage.showToast('Карточка удалена', true);
          await this.loadUserData();
          this.renderGroupSelect(document.getElementById('appRoot'));
        }
      });
    }
    GlassUI.toggleDropdown(btn, actions);
  },

  openEditCardModal(item) {
    const old = document.getElementById('ltEditVoiceCardModal');
    if (old) old.remove();

    const modal = document.createElement('div');
    modal.id = 'ltEditVoiceCardModal';
    modal.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.75); backdrop-filter:blur(4px); z-index:9999; display:flex; align-items:center; justify-content:center; padding:16px;';
    modal.innerHTML =
      '<div style="width:100%; max-width:440px; background:rgba(12,14,20,0.97); border:1px solid rgba(220,38,38,0.55); border-radius:8px; padding:18px;">' +
        '<h3 style="margin:0 0 10px 0; font-size:1.05rem;">Редактировать карточку (только для вас)</h3>' +
        '<label style="display:block; font-size:0.78rem; color:#9ca3af; margin-bottom:4px;">Перевод / задание</label>' +
        '<input id="ltEvMean" type="text" class="lt-input" style="margin-bottom:10px;" value="' + (item.mean || '').replace(/"/g, '&quot;') + '">' +
        '<label style="display:block; font-size:0.78rem; color:#9ca3af; margin-bottom:4px;">Слово на изучаемом языке</label>' +
        '<input id="ltEvWord" type="text" class="lt-input" style="margin-bottom:14px;" value="' + (item.word || '').replace(/"/g, '&quot;') + '">' +
        '<div style="display:flex; justify-content:flex-end; gap:8px;">' +
          '<button class="lt-btn-secondary" onclick="document.getElementById(\'ltEditVoiceCardModal\').remove()">Отмена</button>' +
          '<button class="lt-btn-primary" onclick="VoicePage.saveCardOverride(\'' + item.id + '\')">Сохранить</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);
  },

  async saveCardOverride(itemId) {
    if (!AppState.user || !window.fbDb) return WordsPage.showToast('Войдите в аккаунт', false);
    const mean = document.getElementById('ltEvMean')?.value.trim();
    const word = document.getElementById('ltEvWord')?.value.trim();
    if (!mean || !word) return WordsPage.showToast('Заполните оба поля', false);

    await window.fbDb.collection('users').doc(AppState.user.uid).set({
      voiceOverrides: { [itemId]: { word, mean } }
    }, { merge: true });

    document.getElementById('ltEditVoiceCardModal')?.remove();
    WordsPage.showToast('Изменения сохранены для вашего аккаунта!', true);
    await this.loadUserData();
    this.renderGroupSelect(document.getElementById('appRoot'));
  },

  openCreateCustomModal() {
    const old = document.getElementById('ltVoiceCustomModal');
    if (old) old.remove();
    const isKo = this.lang === 'ko';

    const modal = document.createElement('div');
    modal.id = 'ltVoiceCustomModal';
    modal.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.75); backdrop-filter:blur(4px); z-index:9999; display:flex; align-items:center; justify-content:center; padding:16px;';
    modal.innerHTML =
      '<div style="width:100%; max-width:440px; background:rgba(12,14,20,0.97); border:1px solid rgba(220,38,38,0.55); border-radius:8px; padding:18px;">' +
        '<h3 style="margin:0 0 12px 0; font-size:1.05rem;">Новая голосовая карточка (' + (isKo ? 'KR' : 'GB') + ')</h3>' +
        '<label style="display:block; font-size:0.78rem; color:#9ca3af; margin-bottom:4px;">Перевод / задание (отображается на карточке)</label>' +
        '<input id="ltVcMean" type="text" class="lt-input" style="margin-bottom:10px;" placeholder="Например: Железнодорожный вокзал">' +
        '<label style="display:block; font-size:0.78rem; color:#9ca3af; margin-bottom:4px;">Слово на изучаемом языке (нужно произнести)</label>' +
        '<input id="ltVcWord" type="text" class="lt-input" style="margin-bottom:14px;" placeholder="' + (isKo ? '기차역' : 'Railway station') + '">' +
        '<div style="display:flex; justify-content:flex-end; gap:8px;">' +
          '<button class="lt-btn-secondary" onclick="document.getElementById(\'ltVoiceCustomModal\').remove()">Отмена</button>' +
          '<button class="lt-btn-primary" onclick="VoicePage.saveCustomCard()">Добавить в группу</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);
  },

  async saveCustomCard() {
    if (!AppState.user || !window.fbDb) return WordsPage.showToast('Войдите в аккаунт', false);
    const mean = document.getElementById('ltVcMean')?.value.trim();
    const word = document.getElementById('ltVcWord')?.value.trim();
    if (!mean || !word) return WordsPage.showToast('Заполните оба поля', false);

    const card = { id: 'vc_' + Date.now(), lang: this.lang, word, mean };
    await window.fbDb.collection('users').doc(AppState.user.uid).set({
      customVoiceCards: firebase.firestore.FieldValue.arrayUnion(card)
    }, { merge: true });

    document.getElementById('ltVoiceCustomModal')?.remove();
    WordsPage.showToast('Карточка добавлена в набор!', true);
    await this.loadUserData();
    const root = document.getElementById('appRoot');
    if (root) this.renderGroupSelect(root);
  },

  startSession(groupIdx) {
    const groups = this.chunkBy13(this.getPoolForMode());
    const items = groups[groupIdx];
    if (!items || !items.length) return;

    this.session = {
      groupIdx,
      total: items.length,
      queue: items.map(it => ({
        ...it,
        speakAttempts: 0,
        repeatClicks: 0,
        failed: false
      })),
      passedCount: 0,
      failedCount: 0,
      cardState: 'idle', // 'idle' | 'listening' | 'correct' | 'wrong' | 'hint_blue' | 'hint_red'
      revealWord: '',
      statusText: 'Нажмите «Говорите» (5 сек) или «Повторить» для озвучки',
      timeLeft: 5.0
    };

    const root = document.getElementById('appRoot');
    if (root) this.renderTrainer(root);
  },
  stopAudio() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.recObj) {
      try { this.recObj.abort(); } catch (e) {}
      this.recObj = null;
    }
  },

  renderTrainer(root) {
    const s = this.session;
    if (!s) return;

    if (s.queue.length === 0) {
      const perfect = s.failedCount === 0;
      if (perfect && AppState.user && window.fbDb) {
        window.fbDb.collection('users').doc(AppState.user.uid).update({
          xp: firebase.firestore.FieldValue.increment(20)
        }).catch(() => {});
      }

      root.innerHTML =
        '<div style="width:100%; max-width:520px; margin:30px auto; background:rgba(10,12,18,0.94); backdrop-filter:blur(14px); border:1px solid ' + (perfect ? '#10b981' : '#ef4444') + '; border-radius:8px; padding:26px 22px; text-align:center;">' +
          '<div style="font-size:0.78rem; text-transform:uppercase; letter-spacing:1.2px; color:' + (perfect ? '#6ee7b7' : '#fca5a5') + '; font-weight:700; margin-bottom:8px;">' + (perfect ? 'Серия пройдена безупречно!' : 'Серия завершена с ошибками') + '</div>' +
          '<h2 style="font-size:1.3rem; margin:0 0 10px 0;">Верно: ' + s.passedCount + ' из ' + s.total + '</h2>' +
          '<div style="font-size:0.86rem; color:#9ca3af; margin-bottom:18px;">' + (perfect ? 'Отличный результат! Начислено +20 XP.' : 'Чтобы закрепить серию на 100%, пройдите группу без единой ошибки.') + '</div>' +
          '<div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">' +
            '<button class="lt-btn-primary" style="padding:8px 16px;" onclick="VoicePage.startSession(' + s.groupIdx + ')">Пройти заново</button>' +
            '<button class="lt-btn-secondary" style="padding:8px 16px;" onclick="VoicePage.renderGroupSelect(document.getElementById(\'appRoot\'))">К списку групп</button>' +
          '</div>' +
        '</div>';
      return;
    }

    const cur = s.queue[0];
    const attemptsLeft = Math.max(0, 3 - cur.speakAttempts);

    let boxBorder = 'rgba(220,38,38,0.55)';
    let textColor = '#ffffff';
    let revealColor = '#9ca3af';

    if (s.cardState === 'correct') {
      boxBorder = '#10b981';
      textColor = '#34d399';
      revealColor = '#6ee7b7';
    } else if (s.cardState === 'wrong' || s.cardState === 'hint_red') {
      boxBorder = '#ef4444';
      textColor = '#f87171';
      revealColor = '#fca5a5';
    } else if (s.cardState === 'hint_blue') {
      boxBorder = '#3b82f6';
      textColor = '#60a5fa';
      revealColor = '#93c5fd';
    }

    const dotsHtml = [0, 1, 2].map(i =>
      '<span style="width:9px; height:9px; border-radius:50%; display:inline-block; background:' + (i < attemptsLeft ? '#ef4444' : 'rgba(255,255,255,0.14)') + ';"></span>'
    ).join('');

    const pct = Math.max(0, Math.min(100, (s.timeLeft / 5) * 100));

    root.innerHTML =
      '<div style="width:100%; max-width:540px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:16px; background:rgba(10,12,18,0.9); backdrop-filter:blur(14px); padding:10px 16px; border:1px solid rgba(255,255,255,0.14); border-radius:6px;">' +
          '<div style="font-size:0.84rem; font-weight:700; color:#e5e7eb;">Прогресс серии: <span style="color:#6ee7b7;">' + s.passedCount + '</span> / ' + s.total + ' (в очереди: ' + s.queue.length + ')</div>' +
          '<button class="lt-btn-secondary" style="padding:5px 11px;" onclick="VoicePage.stopAudio(); VoicePage.renderGroupSelect(document.getElementById(\'appRoot\'))">Выйти</button>' +
        '</div>' +

        '<div style="background:rgba(10,12,18,0.94); backdrop-filter:blur(16px); border:1px solid ' + boxBorder + '; border-radius:8px; padding:24px 20px; text-align:center; box-shadow:0 16px 40px rgba(0,0,0,0.65); transition:all 0.25s;">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px;">' +
            '<span style="font-size:0.74rem; text-transform:uppercase; letter-spacing:1px; color:#9ca3af; font-weight:700;">Попыток: ' + attemptsLeft + ' из 3</span>' +
            '<div style="display:flex; gap:5px;">' + dotsHtml + '</div>' +
          '</div>' +

          '<div style="min-height:110px; display:flex; flex-direction:column; align-items:center; justify-content:center; margin-bottom:16px;">' +
            '<div style="font-size:1.45rem; font-weight:800; color:' + textColor + '; line-height:1.35;">' + cur.mean + '</div>' +
            (s.revealWord
              ? '<div style="font-size:1.35rem; font-weight:800; color:' + revealColor + '; margin-top:10px; letter-spacing:0.5px;">' + s.revealWord + '</div>'
              : '') +
          '</div>' +

          '<div style="height:4px; width:100%; background:rgba(255,255,255,0.08); border-radius:2px; overflow:hidden; margin-bottom:12px;">' +
            '<div id="ltVoiceTimerBar" style="height:100%; width:' + pct + '%; background:#dc2626; transition:width 0.1s linear;"></div>' +
          '</div>' +

          '<div id="ltVoiceStatus" style="font-size:0.82rem; color:#9ca3af; min-height:20px; margin-bottom:18px;">' + s.statusText + '</div>' +

          '<div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">' +
            '<button type="button" class="lt-btn-primary" style="padding:10px 14px; font-weight:700;" ' + (s.cardState === 'listening' ? 'disabled' : '') + ' onclick="VoicePage.handleSpeakClick()">Говорите</button>' +
            '<button type="button" class="lt-btn-secondary" style="padding:10px 14px; font-weight:700;" ' + (s.cardState === 'listening' ? 'disabled' : '') + ' onclick="VoicePage.handleRepeatClick()">Повторить (' + cur.repeatClicks + '/3)</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  },
  handleSpeakClick() {
    const s = this.session;
    if (!s || !s.queue.length) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      if (window.WordsPage) WordsPage.showToast('Распознавание речи поддерживается в Chrome или Edge.', false);
      return;
    }

    this.stopAudio();
    const cur = s.queue[0];
    s.cardState = 'listening';
    s.timeLeft = 5.0;
    s.statusText = 'Слушаю... У вас есть 5 секунд';
    const root = document.getElementById('appRoot');
    if (root) this.renderTrainer(root);

    const rec = new SR();
    rec.lang = this.lang === 'ko' ? 'ko-KR' : 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    this.recObj = rec;

    let answered = false;

    this.timerId = setInterval(() => {
      s.timeLeft = Math.max(0, +(s.timeLeft - 0.1).toFixed(1));
      const bar = document.getElementById('ltVoiceTimerBar');
      if (bar) bar.style.width = ((s.timeLeft / 5) * 100) + '%';
      if (s.timeLeft <= 0 && !answered) {
        answered = true;
        this.stopAudio();
        this.processSpeakFail('Время (5 сек) вышло!');
      }
    }, 100);
      rec.onresult = (e) => {
      if (answered) return;
      answered = true;
      this.stopAudio();

      const said = (e.results?.[0]?.[0]?.transcript || '').trim();
      const cleanExp = cur.word.replace(/[.,!?;:"'()]/g, '').toLowerCase();
      const cleanSaid = said.replace(/[.,!?;:"'()]/g, '').toLowerCase();

      const letterAliases = {
        a: ['a', 'hey', 'ay', 'eh'], b: ['b', 'be', 'bee'], c: ['c', 'see', 'sea'],
        d: ['d', 'dee'], e: ['e', 'ee'], f: ['f', 'ef', 'eff'], g: ['g', 'gee'],
        h: ['h', 'aitch', 'age'], i: ['i', 'eye', 'ay'], j: ['j', 'jay'],
        k: ['k', 'kay', 'okay'], l: ['l', 'el', 'ell'], m: ['m', 'em'],
        n: ['n', 'en'], o: ['o', 'oh', 'owe'], p: ['p', 'pee', 'pea'],
        q: ['q', 'queue', 'cue'], r: ['r', 'are', 'ar'], s: ['s', 'ess'],
        t: ['t', 'tea', 'tee'], u: ['u', 'you', 'ewe'], v: ['v', 'vee'],
        w: ['w', 'double u', 'double you'], x: ['x', 'ex'], y: ['y', 'why'],
        z: ['z', 'zee', 'zed']
      };
      const aliases = letterAliases[cleanExp] || [];
      const isMatch = cleanSaid.length > 0 && (
        cleanSaid === cleanExp ||
        aliases.includes(cleanSaid) ||
        (cleanExp.length > 1 && (cleanSaid.includes(cleanExp) || cleanExp.includes(cleanSaid)))
      );

      if (isMatch) {
        s.cardState = 'correct';
        s.revealWord = cur.word;
        s.statusText = 'Верно! Распознано: «' + said + '»';
        s.passedCount += 1;
        if (root) this.renderTrainer(root);

        setTimeout(() => {
          s.queue.shift();
          if (s.queue.length > 0) {
            this.handleSpeakClick();
          } else if (root) {
            this.renderTrainer(root);
          }
        }, 1200);
      } else {
        this.processSpeakFail('Неверно (вы сказали: «' + (said || 'тишина') + '»)');
      }
    };
    rec.onerror = () => {
      if (answered) return;
      answered = true;
      this.stopAudio();
      this.processSpeakFail('Не удалось распознать речь');
    };

    rec.start();
  },

  processSpeakFail(reasonText) {
    const s = this.session;
    const root = document.getElementById('appRoot');
    if (!s || !s.queue.length) return;

    const cur = s.queue[0];
    cur.speakAttempts += 1;
    s.cardState = 'wrong';
    s.revealWord = cur.word;
    if (window.WordsPage) { WordsPage.lang = this.lang; WordsPage.speak(cur.word); }

    if (cur.speakAttempts >= 3) {
      cur.failed = true;
      s.failedCount += 1;
      s.statusText = reasonText + ' • Исчерпаны 3 попытки (не пройдено)';
      if (root) this.renderTrainer(root);

      setTimeout(() => {
        s.queue.shift();
        s.cardState = 'idle';
        s.revealWord = '';
        s.timeLeft = 5.0;
        s.statusText = 'Следующее слово из очереди';
        if (root) this.renderTrainer(root);
      }, 1700);
    } else {
      s.statusText = reasonText + ' • Слово перенесено в конец очереди (попытка ' + cur.speakAttempts + '/3)';
      if (root) this.renderTrainer(root);

      setTimeout(() => {
        const moved = s.queue.shift();
        s.queue.push(moved);
        s.cardState = 'idle';
        s.revealWord = '';
        s.timeLeft = 5.0;
        s.statusText = 'Следующее слово';
        if (root) this.renderTrainer(root);
      }, 1700);
    }
  },

  handleRepeatClick() {
    const s = this.session;
    const root = document.getElementById('appRoot');
    if (!s || !s.queue.length) return;

    this.stopAudio();
    const cur = s.queue[0];
    cur.repeatClicks += 1;
    s.revealWord = cur.word;
    if (window.WordsPage) WordsPage.speak(cur.word);

       if (cur.repeatClicks >= 3) {
      cur.failed = true;
      s.failedCount += 1;
      s.cardState = 'hint_red';
      s.statusText = '3-е использование «Повторить» — слово считается не пройденным';
      if (root) this.renderTrainer(root);

      setTimeout(() => {
        s.queue.shift();
        s.cardState = 'idle';
        s.revealWord = '';
        s.timeLeft = 5.0;
        s.statusText = 'Следующее слово';
        if (root) this.renderTrainer(root);
      }, 1700);
    } else {
      s.cardState = 'hint_blue';
      s.statusText = 'Озвучка без перевода (' + cur.repeatClicks + '/3) • Слово перенесено в конец списка';
      if (root) this.renderTrainer(root);

      setTimeout(() => {
        const moved = s.queue.shift();
        s.queue.push(moved);
        s.cardState = 'idle';
        s.revealWord = '';
        s.timeLeft = 5.0;
        s.statusText = 'Следующее слово';
        if (root) this.renderTrainer(root);
      }, 1600);
    }
  }
};
