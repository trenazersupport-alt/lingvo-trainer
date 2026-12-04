/* --- ТРЕНАЖЁР БАЗЫ СЛОВ KR / GB (words.page.js) --- */
window.WordsPage = {
  lang: 'ko',
  activeCat: null,
  search: '',
  filterSub: '',
  filterLetter: '',
  filterSyllables: '',
  filterMorph: '',
  userProgress: { learned: [], dict: [], repeat: [] },

  async render(root, params = {}) {
    this.lang = params.lang || AppState.selectedLang || 'ko';
    AppState.selectedLang = this.lang;
    this.activeCat = params.cat || null;

    document.body.classList.remove('theme-ko', 'theme-en');
    document.body.classList.add(this.lang === 'ko' ? 'theme-ko' : 'theme-en');

    await this.loadUserProgress();
    if (!this.activeCat) {
      this.renderCategories(root);
    } else {
      this.renderWordList(root);
    }
  },

  async loadUserProgress() {
    if (!AppState.user || !window.fbDb) return;
    try {
      const doc = await window.fbDb.collection('users').doc(AppState.user.uid).get();
      const d = doc.exists ? doc.data() : {};
      this.userProgress = {
        learned: d.learnedWords || [],
        dict: d.personalDict || [],
        repeat: d.repeatWords || []
      };
    } catch (e) {}
  },

  renderCategories(root) {
    const isKo = this.lang === 'ko';
    const cats = window.WordsDatabase?.categories || [];
    const allWords = window.WordsDatabase?.words?.[this.lang] || [];

    const renderSection = (title, groupKey) => {
      const list = cats.filter(c => c.group === groupKey);
      return '<div style="margin-bottom:22px;">' +
        '<div style="font-size:0.78rem; text-transform:uppercase; letter-spacing:1px; color:#9ca3af; font-weight:700; margin-bottom:8px;">' + title + '</div>' +
        '<div style="display:flex; flex-direction:column; gap:8px;">' +
          list.map(c => {
            const count = allWords.filter(w => w.cat === c.id).length;
            return '<button class="lt-glass-drop-item" style="background:rgba(12,14,20,0.84); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.16); padding:13px 16px; display:flex; justify-content:space-between; align-items:center;" onclick="WordsPage.openCategory(\'' + c.id + '\')">' +
              '<div>' +
                '<div class="lt-glass-drop-title">' + c.title + ' <span style="font-size:0.72rem; color:#f87171; border:1px solid rgba(220,38,38,0.45); padding:1px 6px; border-radius:4px; margin-left:6px;">' + c.posBadge + '</span></div>' +
                '<div class="lt-glass-drop-sub">' + c.desc + '</div>' +
              '</div>' +
              '<span style="font-size:0.78rem; color:#9ca3af; white-space:nowrap; margin-left:12px;">' + count + ' сл.</span>' +
            '</button>';
          }).join('') +
        '</div>' +
      '</div>';
    };

    root.innerHTML =
      '<div style="width:100%; max-width:680px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:18px; background:rgba(12,14,20,0.86); backdrop-filter:blur(12px); padding:12px 16px; border:1px solid rgba(220,38,38,0.45); border-radius:6px;">' +
          '<h2 style="font-size:1.12rem; margin:0;">База слов (' + (isKo ? 'KR Корейский' : 'GB Английский') + ')</h2>' +
          '<button class="lt-btn-secondary" style="padding:6px 12px;" onclick="Router.go(\'courses\', { lang: \'' + this.lang + '\' })">← К курсу</button>' +
        '</div>' +
        renderSection('Смысловые категории', 'meaning') +
        renderSection('По сфере употребления и стилистике (лексика)', 'style') +
      '</div>';
  },

  openCategory(catId) {
    this.activeCat = catId;
    this.search = '';
    this.filterSub = '';
    this.filterLetter = '';
    this.filterSyllables = '';
    this.filterMorph = '';
    const root = document.getElementById('appRoot');
    if (root) this.renderWordList(root);
  },
  renderWordList(root) {
    const isKo = this.lang === 'ko';
    const cats = window.WordsDatabase?.categories || [];
    const catObj = cats.find(c => c.id === this.activeCat) || { title: 'Категория', posBadge: 'Слово' };
    const rawWords = (window.WordsDatabase?.words?.[this.lang] || []).filter(w => w.cat === this.activeCat);

    const subs = [...new Set(rawWords.map(w => w.sub).filter(Boolean))];
    const filtered = rawWords.filter(w => {
      if (this.search) {
        const q = this.search.toLowerCase();
        if (!w.word.toLowerCase().includes(q) && !w.mean.toLowerCase().includes(q) && !w.tr.toLowerCase().includes(q)) return false;
      }
      if (this.filterSub && w.sub !== this.filterSub) return false;
      if (this.filterLetter) {
        const l = this.filterLetter.toLowerCase();
        if (!w.word.toLowerCase().startsWith(l) && !w.word.toLowerCase().endsWith(l)) return false;
      }
      if (this.filterSyllables && String(w.syllables) !== this.filterSyllables) return false;
      if (this.filterMorph && !(w.morphemes || '').toLowerCase().includes(this.filterMorph.toLowerCase())) return false;
      return true;
    });

    const renderClickableSentence = (sentence) => {
      return sentence.split(/\s+/).map(token => {
        const clean = token.replace(/[.,!?;:"'()]/g, '');
        return '<span onclick="WordsPage.speak(\'' + clean.replace(/'/g, "\\'") + '\')" title="Нажмите, чтобы прослушать слово" style="cursor:pointer; border-bottom:1px dashed rgba(255,255,255,0.35); padding:0 2px; border-radius:3px;" onmouseover="this.style.background=\'rgba(220,38,38,0.28)\'" onmouseout="this.style.background=\'transparent\'">' + token + '</span>';
      }).join(' ');
    };

    const cardsHtml = filtered.length ? filtered.map(w => {
      const isLearned = this.userProgress.learned.includes(w.id);
      const isDict = this.userProgress.dict.includes(w.id);
      const isRepeat = this.userProgress.repeat.includes(w.id);
      const safeWord = w.word.replace(/'/g, "\\'");
      const safeEx = w.ex.replace(/'/g, "\\'");

      return '<div style="background:rgba(12,14,20,0.86); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.14); border-radius:6px; padding:12px 15px; display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">' +
        '<div style="flex:1; min-width:0;">' +
          '<div style="display:flex; align-items:center; flex-wrap:wrap; gap:8px;">' +
            '<span style="font-size:1.15rem; font-weight:800; color:#fff;">' + w.word + '</span>' +
            '<span style="font-size:0.85rem; color:#f87171;">[' + w.tr + ']</span>' +
            '<span style="font-size:0.72rem; background:rgba(220,38,38,0.22); border:1px solid rgba(220,38,38,0.45); color:#fca5a5; padding:1px 6px; border-radius:4px;">' + catObj.posBadge + '</span>' +
            (isLearned ? '<span style="font-size:0.72rem; background:rgba(16,185,129,0.2); border:1px solid #10b981; color:#6ee7b7; padding:1px 6px; border-radius:4px;">Выучено</span>' : '') +
            (isDict ? '<span style="font-size:0.72rem; background:rgba(59,130,246,0.2); border:1px solid #3b82f6; color:#93c5fd; padding:1px 6px; border-radius:4px;">В словаре</span>' : '') +
            (isRepeat ? '<span style="font-size:0.72rem; background:rgba(245,158,11,0.2); border:1px solid #f59e0b; color:#fcd34d; padding:1px 6px; border-radius:4px;">На повторении</span>' : '') +
          '</div>' +
          '<div style="font-size:0.94rem; color:#e5e7eb; margin-top:3px;">' + w.mean + '</div>' +
          '<div style="font-size:0.76rem; color:#9ca3af; margin-top:2px;">' + w.sub + ' • Слогов: ' + w.syllables + (w.stress ? ' • Ударение: ' + w.stress + '-й слог' : '') + ' • ' + w.morphemes + '</div>' +
          '<div style="margin-top:8px; padding:7px 10px; background:rgba(255,255,255,0.04); border-left:2px solid #dc2626; border-radius:4px;">' +
            '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">' +
              '<div style="font-size:0.9rem; color:#f3f4f6; line-height:1.5;">' + renderClickableSentence(w.ex) + '</div>' +
              '<div style="display:flex; gap:5px; flex-shrink:0;">' +
                '<button class="lt-icon-btn" style="padding:3px 7px; font-size:0.75rem;" title="Прослушать всё предложение" onclick="WordsPage.speak(\'' + safeEx + '\')">Звук</button>' +
                '<button class="lt-icon-btn" style="padding:3px 7px; font-size:0.75rem;" title="Произнести предложение в микрофон" onclick="WordsPage.checkSpeech(\'' + safeEx + '\')">Микр.</button>' +
              '</div>' +
            '</div>' +
            '<div style="font-size:0.78rem; color:#9ca3af; margin-top:3px;">' + w.exTr + '</div>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">' +
          '<button class="lt-icon-btn" style="padding:6px 9px;" title="Проверить произношение слова" onclick="WordsPage.checkSpeech(\'' + safeWord + '\')">Микр.</button>' +
          '<button class="lt-icon-btn" style="padding:6px 9px;" title="Прослушать слово" onclick="WordsPage.speak(\'' + safeWord + '\')">Звук</button>' +
          '<button class="lt-arrow-toggle" style="padding:6px 9px;" title="Действия со словом" onclick="WordsPage.openWordMenu(this, \'' + w.id + '\')"><span class="lt-arr">▾</span></button>' +
        '</div>' +
      '</div>';
    }).join('') : '<div style="padding:20px; text-align:center; color:#9ca3af; background:rgba(12,14,20,0.8); border-radius:6px;">По выбранным фильтрам слов не найдено</div>';

    root.innerHTML =
      '<div style="width:100%; max-width:920px; margin:0 auto;">' +
        '<div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-bottom:12px; background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); padding:10px 14px; border:1px solid rgba(220,38,38,0.45); border-radius:6px;">' +
          '<button class="lt-btn-secondary" style="padding:6px 11px;" onclick="WordsPage.render(document.getElementById(\'appRoot\'), { lang: \'' + this.lang + '\' })">← К разделам</button>' +
          '<span style="font-weight:700; font-size:0.95rem; margin-right:6px;">' + catObj.title + '</span>' +
          '<input type="text" class="lt-input" style="max-width:210px; padding:6px 10px; font-size:0.82rem;" placeholder="Поиск в разделе..." value="' + this.search + '" oninput="WordsPage.updateFilter(\'search\', this.value)">' +
          '<select class="lt-input" style="max-width:190px; padding:6px 8px; font-size:0.82rem;" onchange="WordsPage.updateFilter(\'filterSub\', this.value)">' +
            '<option value="">Все подкатегории</option>' +
            subs.map(s => '<option value="' + s + '"' + (this.filterSub === s ? ' selected' : '') + '>' + s + '</option>').join('') +
          '</select>' +
        '</div>' +
        '<div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-bottom:14px; background:rgba(12,14,20,0.78); padding:8px 12px; border:1px solid rgba(255,255,255,0.12); border-radius:6px;">' +
          '<span style="font-size:0.75rem; color:#9ca3af; font-weight:700;">Форма и состав:</span>' +
          '<input type="text" class="lt-input" style="max-width:150px; padding:5px 8px; font-size:0.78rem;" placeholder="1-я / посл. буква..." value="' + this.filterLetter + '" oninput="WordsPage.updateFilter(\'filterLetter\', this.value)">' +
          '<select class="lt-input" style="max-width:135px; padding:5px 8px; font-size:0.78rem;" onchange="WordsPage.updateFilter(\'filterSyllables\', this.value)">' +
            '<option value="">Любые слоги</option>' +
            [1,2,3,4,5].map(n => '<option value="' + n + '"' + (this.filterSyllables === String(n) ? ' selected' : '') + '>' + n + ' слог(а/ов)</option>').join('') +
          '</select>' +
          '<select class="lt-input" style="max-width:165px; padding:5px 8px; font-size:0.78rem;" onchange="WordsPage.updateFilter(\'filterMorph\', this.value)">' +
            '<option value="">Все морфемы</option>' +
            '<option value="корень"' + (this.filterMorph === 'корень' ? ' selected' : '') + '>Есть корень</option>' +
            '<option value="приставка"' + (this.filterMorph === 'приставка' ? ' selected' : '') + '>Есть приставка</option>' +
            '<option value="суффикс"' + (this.filterMorph === 'суффикс' ? ' selected' : '') + '>Есть суффикс</option>' +
            '<option value="окончание"' + (this.filterMorph === 'окончание' ? ' selected' : '') + '>Есть окончание</option>' +
          '</select>' +
        '</div>' +
        '<div style="display:flex; flex-direction:column; gap:8px;">' + cardsHtml + '</div>' +
      '</div>';
  },

  updateFilter(key, val) {
    this[key] = val;
    const root = document.getElementById('appRoot');
    if (root) this.renderWordList(root);
  },
   speak(text) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const targetLang = this.lang === 'ko' ? 'ko-KR' : 'en-US';
    u.lang = targetLang;
    u.rate = 0.9;

    const voices = window.speechSynthesis.getVoices();
    const prefix = this.lang === 'ko' ? 'ko' : 'en';
    const langVoices = voices.filter(v => v.lang.toLowerCase().startsWith(prefix));
    const bestVoice =
      langVoices.find(v => /google|natural|neural|online|premium|heami|yuna|aria|jenny|zira/i.test(v.name)) ||
      langVoices[0];
    if (bestVoice) u.voice = bestVoice;

    window.speechSynthesis.speak(u);
  },

   showToast(text, isSuccess = true) {
    const old = document.getElementById('ltWordsToast');
    if (old) old.remove();
    const t = document.createElement('div');
    t.id = 'ltWordsToast';
    t.style.cssText = 'position:fixed; bottom:24px; right:24px; z-index:9999; background:rgba(15,17,23,0.95); backdrop-filter:blur(12px); border:1px solid ' +
      (isSuccess ? '#10b981' : '#dc2626') + '; color:#fff; padding:11px 16px; border-radius:8px; font-size:0.86rem; box-shadow:0 10px 30px rgba(0,0,0,0.55); transition:opacity 0.3s;';
    t.textContent = text;
    document.body.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, 2400);
  },

  checkSpeech(expected) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      this.showToast('Распознавание речи поддерживается в Chrome или Edge.', false);
      return;
    }

    const old = document.getElementById('ltSpeechModal');
    if (old) old.remove();

    const modal = document.createElement('div');
    modal.id = 'ltSpeechModal';
    modal.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.68); backdrop-filter:blur(4px); z-index:9999; display:flex; align-items:center; justify-content:center; padding:16px;';
    modal.innerHTML =
      '<div id="ltSpeechBox" style="width:100%; max-width:420px; background:rgba(15,17,23,0.96); border:1px solid rgba(220,38,38,0.55); border-radius:10px; padding:22px 20px; text-align:center; box-shadow:0 16px 40px rgba(0,0,0,0.65); transition:all 0.25s;">' +
        '<div id="ltSpeechBadge" style="display:inline-flex; align-items:center; gap:8px; font-size:0.82rem; font-weight:700; color:#f87171; background:rgba(220,38,38,0.14); border:1px solid rgba(220,38,38,0.35); padding:5px 12px; border-radius:20px; margin-bottom:14px;">' +
          '<span style="width:8px; height:8px; border-radius:50%; background:#ef4444; display:inline-block;"></span>' +
          '<span id="ltSpeechStatus">Говорите...</span>' +
        '</div>' +
        '<div id="ltSpeechTarget" style="font-size:1.25rem; font-weight:800; color:#fff; margin-bottom:8px; word-break:break-word;">' + expected + '</div>' +
        '<div id="ltSpeechSub" style="font-size:0.84rem; color:#9ca3af; min-height:20px; margin-bottom:16px;">Произнесите фразу в микрофон</div>' +
        '<div id="ltSpeechActions" style="display:flex; justify-content:center; gap:8px;">' +
          '<button id="ltSpeechCancel" class="lt-btn-secondary" style="padding:6px 14px;">Отмена</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);

    const rec = new SR();
    rec.lang = this.lang === 'ko' ? 'ko-KR' : 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    const closeModal = () => {
      try { rec.abort(); } catch (e) {}
      modal.remove();
    };
    document.getElementById('ltSpeechCancel').onclick = closeModal;

    rec.onresult = (e) => {
      const said = (e.results?.[0]?.[0]?.transcript || '').trim();
      const cleanExp = expected.replace(/[.,!?;:"'()]/g, '').toLowerCase();
      const cleanSaid = said.replace(/[.,!?;:"'()]/g, '').toLowerCase();
      const isMatch = cleanSaid.length > 0 && (cleanSaid.includes(cleanExp) || cleanExp.includes(cleanSaid));

      const box = document.getElementById('ltSpeechBox');
      const badge = document.getElementById('ltSpeechBadge');
      const status = document.getElementById('ltSpeechStatus');
      const target = document.getElementById('ltSpeechTarget');
      const sub = document.getElementById('ltSpeechSub');
      const actions = document.getElementById('ltSpeechActions');
      if (!box) return;

      if (isMatch) {
        box.style.borderColor = '#10b981';
        badge.style.color = '#6ee7b7';
        badge.style.background = 'rgba(16,185,129,0.16)';
        badge.style.borderColor = 'rgba(16,185,129,0.45)';
        status.textContent = 'Верно! (+5 XP)';
        target.style.color = '#34d399';
        sub.textContent = 'Распознано: «' + said + '»';
        actions.innerHTML = '';

        if (AppState.user && window.fbDb) {
          window.fbDb.collection('users').doc(AppState.user.uid).update({
            xp: firebase.firestore.FieldValue.increment(5)
          }).catch(() => {});
        }
        setTimeout(() => { if (document.getElementById('ltSpeechModal')) modal.remove(); }, 1600);
      } else {
        box.style.borderColor = '#ef4444';
        badge.style.color = '#fca5a5';
        status.textContent = 'Неверно — попробуйте ещё раз';
        target.style.color = '#f87171';
        sub.textContent = 'Вы сказали: «' + (said || 'тишина') + '»';
        actions.innerHTML =
          '<button class="lt-btn-primary" style="padding:6px 14px;" onclick="WordsPage.checkSpeech(\'' + expected.replace(/'/g, "\\'") + '\')">Повторить</button>' +
          '<button class="lt-btn-secondary" style="padding:6px 14px;" onclick="document.getElementById(\'ltSpeechModal\').remove()">Закрыть</button>';
      }
    };

    rec.onerror = () => {
      const box = document.getElementById('ltSpeechBox');
      const status = document.getElementById('ltSpeechStatus');
      const sub = document.getElementById('ltSpeechSub');
      const actions = document.getElementById('ltSpeechActions');
      if (!box) return;
      box.style.borderColor = '#ef4444';
      status.textContent = 'Не удалось распознать';
      sub.textContent = 'Проверьте микрофон и попробуйте снова';
      actions.innerHTML =
        '<button class="lt-btn-primary" style="padding:6px 14px;" onclick="WordsPage.checkSpeech(\'' + expected.replace(/'/g, "\\'") + '\')">Повторить</button>' +
        '<button class="lt-btn-secondary" style="padding:6px 14px;" onclick="document.getElementById(\'ltSpeechModal\').remove()">Закрыть</button>';
    };

    rec.start();
  },

  openWordMenu(btn, wordId) {
    const wordObj = (window.WordsDatabase?.words?.[this.lang] || []).find(w => w.id === wordId);
    if (!wordObj) return;

    GlassUI.toggleDropdown(btn, [
      {
        title: 'Личный словарь',
        onClick: () => this.toggleWordFlag(wordObj, 'personalDict', 'dict', 'Добавлено в Личный словарь')
      },
      {
        title: 'Повторить позже',
        onClick: () => this.toggleWordFlag(wordObj, 'repeatWords', 'repeat', 'Отправлено в «Слова для повторения»')
      },
      {
        title: 'Выучено (+10 XP)',
        onClick: () => this.toggleWordFlag(wordObj, 'learnedWords', 'learned', 'Слово выучено (+10 XP)', 10)
      },
      {
        title: 'Сообщить об ошибке',
        danger: true,
        onClick: () => this.openReportModal(wordObj)
      }
    ]);
  },

  async toggleWordFlag(wordObj, dbField, localKey, msg, xpBonus = 0) {
    if (!AppState.user || !window.fbDb) {
      this.showToast('Войдите в аккаунт, чтобы сохранять прогресс.', false);
      return;
    }
    const uid = AppState.user.uid;
    const ref = window.fbDb.collection('users').doc(uid);

    if (!this.userProgress[localKey].includes(wordObj.id)) {
      this.userProgress[localKey].push(wordObj.id);
      const upd = { [dbField]: firebase.firestore.FieldValue.arrayUnion(wordObj.id) };
      if (xpBonus > 0) upd.xp = firebase.firestore.FieldValue.increment(xpBonus);
      await ref.set(upd, { merge: true });
    }
    this.showToast(msg, true);
    const root = document.getElementById('appRoot');
    if (root) this.renderWordList(root);
  },

  openReportModal(w) {
    const old = document.getElementById('ltWordReportModal');
    if (old) old.remove();

    const modal = document.createElement('div');
    modal.id = 'ltWordReportModal';
    modal.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.72); z-index:9999; display:flex; align-items:center; justify-content:center; padding:16px;';
    modal.innerHTML =
      '<div class="lt-glass-modal" style="width:100%; max-width:460px; background:rgba(15,17,23,0.96); border:1px solid rgba(220,38,38,0.5); border-radius:8px; padding:18px;">' +
        '<h3 style="margin:0 0 10px 0; font-size:1.05rem;">Сообщить об ошибке в карточке</h3>' +
        '<div style="font-size:0.82rem; color:#9ca3af; background:rgba(255,255,255,0.04); padding:8px 10px; border-radius:6px; margin-bottom:12px;">' +
          '<div><b>Слово:</b> ' + w.word + ' [' + w.tr + ']</div>' +
          '<div><b>Перевод:</b> ' + w.mean + '</div>' +
          '<div><b>Пример:</b> ' + w.ex + '</div>' +
        '</div>' +
        '<label style="display:block; font-size:0.8rem; color:#d1d5db; margin-bottom:5px;">Где именно допущена неточность?</label>' +
        '<select id="ltReportArea" class="lt-input" style="margin-bottom:10px;">' +
          '<option value="Ошибка в написании слова">Ошибка в написании слова</option>' +
          '<option value="Ошибка в переводе">Ошибка в переводе</option>' +
          '<option value="Ошибка в транскрипции">Ошибка в транскрипции</option>' +
          '<option value="Ошибка в предложении / примере">Ошибка в предложении / примере</option>' +
        '</select>' +
        '<textarea id="ltReportComment" class="lt-input" rows="3" placeholder="Уточните, как должно быть правильно..."></textarea>' +
        '<div style="display:flex; justify-content:flex-end; gap:8px; margin-top:12px;">' +
          '<button class="lt-btn-secondary" onclick="document.getElementById(\'ltWordReportModal\').remove()">Отмена</button>' +
          '<button class="lt-btn-primary" onclick="WordsPage.submitWordReport(\'' + w.id + '\')">Отправить в поддержку</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);
  },

  async submitWordReport(wordId) {
    const w = (window.WordsDatabase?.words?.[this.lang] || []).find(item => item.id === wordId);
    const area = document.getElementById('ltReportArea')?.value || '';
    const comment = document.getElementById('ltReportComment')?.value.trim() || '';
    if (!w) return;

    if (window.fbDb) {
      await window.fbDb.collection('support_tickets').add({
        uid: AppState.user?.uid || 'guest',
        email: AppState.user?.email || '',
        subject: 'Ошибка в базе слов (' + this.lang.toUpperCase() + '): ' + w.word,
        message: area + '\nКарточка: ' + w.word + ' [' + w.tr + '] — ' + w.mean + '\nПример: ' + w.ex + '\nКомментарий: ' + (comment || 'без комментария'),
        status: 'open',
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      }).catch(() => {});
    }
    document.getElementById('ltWordReportModal')?.remove();
    alert('Спасибо! Сообщение об ошибке отправлено администратору.');
  }
};
