/* --- АРКАДА «ПРИЗРАЧНЫЙ ЗАБЕГ» (ghost.game.js) --- */
window.GhostGame = {
  lang: 'ko',
  skin: 'green', // 'green' | 'orange' | 'ninja'
  mode: 'random', // 'random' | 'learned_words' | 'learned_sentences'
  diff: 'easy', // 'easy' | 'medium' | 'hard'
  levelIdx: 0,
  rafId: null,
  paused: false,
  soundEnabled: true,
  wordsSolved: 0,
  mistakesCount: 0,
  totalInRun: 0,
  wordQueue: [],
  targetObj: null,
  slots: [],
  filled: [],
  player: null,
  obstacles: [],
  orbs: [],
  frame: 0,
  nextSpawnFrame: 50,
  speed: 4.3,
  flashColor: '',
  flashTimer: 0,

  splitToLetters(text, lang) {
    const clean = (text || '').replace(/[.,!?;:"'()\-]/g, '').replace(/\s+/g, '');
    if (lang !== 'ko') return Array.from(clean.toUpperCase());

    const CHO = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
    const JUNG = ['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'];
    const JONG = ['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];

    const letters = [];
    for (const ch of clean) {
      const code = ch.charCodeAt(0) - 0xAC00;
      if (code >= 0 && code <= 11171) {
        const c = Math.floor(code / 588);
        const j = Math.floor((code % 588) / 28);
        const f = code % 28;
        letters.push(CHO[c], JUNG[j]);
        if (f > 0) letters.push(JONG[f]);
      } else {
        letters.push(ch);
      }
    }
    return letters;
  },

  getLevels() {
    const allWords = window.WordsDatabase?.words?.[this.lang] || [];
    const learnedIds = [...new Set([...(GamesPage.userData?.learned || []), ...(GamesPage.userData?.repeat || [])])];
    let items = [];

    if (this.mode === 'learned_words') {
      items = allWords
        .filter(w => learnedIds.includes(w.id))
        .map(w => ({ word: w.word, mean: w.mean }));
    } else if (this.mode === 'learned_sentences') {
      items = allWords
        .filter(w => learnedIds.includes(w.id) && w.ex)
        .map(w => ({ word: w.ex, mean: w.exTr || w.mean }));
    } else {
      if (this.diff === 'easy') {
        items = allWords.map(w => ({ word: w.word, mean: w.mean }));
      } else if (this.diff === 'medium') {
        items = allWords
          .filter(w => w.ex && w.ex.replace(/\s+/g, '').length <= 20)
          .map(w => ({ word: w.ex, mean: w.exTr || w.mean }));
        if (!items.length) items = allWords.filter(w => w.ex).map(w => ({ word: w.ex, mean: w.exTr || w.mean }));
      } else {
        items = allWords
          .filter(w => w.ex && w.ex.replace(/\s+/g, '').length > 20)
          .map(w => ({ word: w.ex, mean: w.exTr || w.mean }));
        if (!items.length) items = allWords.filter(w => w.ex).map(w => ({ word: w.ex, mean: w.exTr || w.mean }));
      }
    }
    items.sort((a, b) => a.word.replace(/\s+/g, '').length - b.word.replace(/\s+/g, '').length);

    const isSentences = this.mode === 'learned_sentences' || (this.mode === 'random' && this.diff !== 'easy');
    const perLevel = !isSentences ? 13 : (this.diff === 'hard' ? 2 : 1);

    const levels = [];
    for (let i = 0; i < items.length; i += perLevel) {
      levels.push(items.slice(i, i + perLevel));
    }
    return levels;
  },

   getGhostSvg(skinId) {
    if (skinId === 'orange') {
      return '<svg width="44" height="46" viewBox="0 0 36 38"><path d="M4 18C4 9 10 3 18 3C26 3 32 9 32 18V34L26 29L21 34L18 30L15 34L10 29L4 34V18Z" fill="#fb923c"/><text x="9" y="18" font-size="8" fill="#fff">★</text><text x="19" y="18" font-size="8" fill="#fff">★</text></svg>';
    }
    if (skinId === 'ninja') {
      return '<svg width="44" height="46" viewBox="0 0 36 38"><path d="M4 18C4 9 10 3 18 3C26 3 32 9 32 18V34L26 29L21 34L18 30L15 34L10 29L4 34V18Z" fill="#f3f4f6"/><rect x="5" y="9" width="26" height="5" rx="2" fill="#dc2626"/><circle cx="13" cy="18" r="2.2" fill="#111"/><circle cx="23" cy="18" r="2.2" fill="#111"/><path d="M18 22C18 26 23 26 23 22Z" fill="#ef4444"/></svg>';
    }
    return '<svg width="44" height="46" viewBox="0 0 36 38"><path d="M4 18C4 9 10 3 18 3C26 3 32 9 32 18V34L26 29L21 34L18 30L15 34L10 29L4 34V18Z" fill="#34d399"/><circle cx="13" cy="16" r="3" fill="#090b10"/><circle cx="23" cy="16" r="3" fill="#090b10"/></svg>';
  },

  openCharacterModal(lang = 'ko') {
    this.lang = lang;
    const old = document.getElementById('ltGhostCharModal');
    if (old) old.remove();

    const skins = [
      { id: 'green', name: 'Неон', desc: 'Лёгкий и быстрый' },
      { id: 'orange', name: 'Огонёк', desc: 'Звёздный призрак' },
      { id: 'ninja', name: 'Шиноби', desc: 'Призрак в повязке' }
    ];

    const modal = document.createElement('div');
    modal.id = 'ltGhostCharModal';
    modal.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.78); backdrop-filter:blur(6px); z-index:9999; display:flex; align-items:center; justify-content:center; padding:16px;';
        modal.innerHTML =
      '<div style="position:relative; width:100%; max-width:500px; background:rgba(14,16,23,0.97); border:1px solid rgba(220,38,38,0.55); border-radius:10px; padding:22px 20px; text-align:center; box-shadow:0 20px 50px rgba(0,0,0,0.75);">' +
        '<span style="position:absolute; top:14px; right:14px; font-size:0.74rem; font-weight:800; color:#fcd34d; background:rgba(252,211,77,0.12); border:1px solid rgba(252,211,77,0.4); padding:3px 8px; border-radius:4px;">+3 / +13 / +26</span>' +
        '<div style="font-size:0.75rem; text-transform:uppercase; letter-spacing:1.2px; color:#f87171; font-weight:700; margin-bottom:4px;">Призрачный забег • ' + (lang === 'ko' ? 'KR' : 'GB') + '</div>' +
        '<h3 style="margin:0 0 16px 0; font-size:1.18rem; color:#fff;">Выберите персонажа</h3>' +
        '<div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px; margin-bottom:18px;">' +
          skins.map(s =>
            '<button type="button" id="ltModalSkin_' + s.id + '" onclick="GhostGame.pickModalSkin(\'' + s.id + '\')" style="padding:14px 8px; border-radius:8px; cursor:pointer; background:' + (this.skin === s.id ? 'rgba(220,38,38,0.16)' : 'rgba(255,255,255,0.04)') + '; border:2px solid ' + (this.skin === s.id ? '#dc2626' : 'rgba(255,255,255,0.14)') + '; color:#fff; transition:0.18s;">' +
              '<div style="margin-bottom:8px;">' + this.getGhostSvg(s.id) + '</div>' +
              '<div style="font-weight:800; font-size:0.95rem;">' + s.name + '</div>' +
              '<div style="font-size:0.74rem; color:#9ca3af; margin-top:3px;">' + s.desc + '</div>' +
            '</button>'
          ).join('') +
        '</div>' +
        '<div style="display:flex; justify-content:center; gap:10px;">' +
          '<button type="button" class="lt-btn-secondary" style="padding:8px 16px;" onclick="document.getElementById(\'ltGhostCharModal\').remove()">Отмена</button>' +
          '<button type="button" class="lt-btn-primary" style="padding:8px 22px; font-weight:700;" onclick="GhostGame.confirmCharacter()">Начать игру →</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);
  },

  pickModalSkin(skinId) {
    this.skin = skinId;
    ['green', 'orange', 'ninja'].forEach(id => {
      const el = document.getElementById('ltModalSkin_' + id);
      if (el) {
        el.style.borderColor = id === skinId ? '#dc2626' : 'rgba(255,255,255,0.14)';
        el.style.background = id === skinId ? 'rgba(220,38,38,0.16)' : 'rgba(255,255,255,0.04)';
      }
    });
  },

  confirmCharacter() {
    const modal = document.getElementById('ltGhostCharModal');
    if (modal) modal.remove();
    const root = document.getElementById('appRoot');
    if (root) this.render(root, this.lang);
  },
  render(root, lang = 'ko') {
    this.stop();
    this.lang = lang;
    this.renderModes(root);
  },

  renderHeader(title, sub, backOnclick) {
    return '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:16px; background:rgba(12,14,20,0.9); backdrop-filter:blur(12px); padding:12px 16px; border:1px solid rgba(220,38,38,0.5); border-radius:6px;">' +
      '<div>' +
        '<h2 style="font-size:1.12rem; margin:0;">' + title + '</h2>' +
        '<div style="font-size:0.78rem; color:#9ca3af; margin-top:2px;">' + sub + '</div>' +
      '</div>' +
      '<button class="lt-btn-secondary" style="padding:6px 12px;" onclick="' + backOnclick + '">← Назад</button>' +
    '</div>';
  },

  renderModes(root) {
    const items = [
         { id: 'random', title: 'Случайные слова', desc: 'Уровни с выбором сложности: слова (по 13) и предложения (по 1–2)' },
      { id: 'learned_words', title: 'Изученные слова', desc: 'Твои пройденные слова из курса, распределённые по 13 от коротких к длинным' },
      { id: 'learned_sentences', title: 'Изученные предложения', desc: 'Предложения из изученных тем: по 1 на уровень от простых к сложным' }
    ];

    root.innerHTML =
      '<div style="width:100%; max-width:660px; margin:0 auto;">' +
        this.renderHeader('Призрачный забег (' + (this.lang === 'ko' ? 'KR' : 'GB') + ')', 'Выберите режим тренировки', "GamesPage.render(document.getElementById('appRoot'), { lang: '" + this.lang + "' })") +
        '<div style="display:flex; flex-direction:column; gap:10px;">' +
          items.map(it =>
            '<button class="lt-glass-drop-item" style="background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); border:1px solid rgba(220,38,38,0.42); padding:16px 18px; display:flex; justify-content:space-between; align-items:center; gap:12px;" onclick="GhostGame.chooseMode(\'' + it.id + '\')">' +
              '<div>' +
                '<div class="lt-glass-drop-title" style="font-size:1.05rem;">' + it.title + '</div>' +
                '<div class="lt-glass-drop-sub" style="margin-top:4px;">' + it.desc + '</div>' +
              '</div>' +
              '<span style="font-size:0.82rem; color:#f87171; font-weight:700;">→</span>' +
            '</button>'
          ).join('') +
        '</div>' +
      '</div>';
  },

  chooseMode(modeId) {
    this.mode = modeId;
    this.levelIdx = 0;
    const root = document.getElementById('appRoot');
    if (!root) return;
    if (modeId === 'random') this.renderDiffs(root);
    else this.renderLevels(root);
  },

    renderDiffs(root) {
    const diffs = [
            { id: 'easy', title: 'Лёгкий уровень', desc: 'Отдельные слова по 13 в группе — от самых коротких к длинным' },
      { id: 'medium', title: 'Средний уровень', desc: 'По 1 предложению на уровень — от коротких к более длинным' },
      { id: 'hard', title: 'Сложный уровень', desc: 'По 2 длинных предложения на уровень — двойная дистанция' }
    ];
    const badge = '<span style="font-size:0.72rem; font-weight:800; color:#fcd34d; background:rgba(252,211,77,0.12); border:1px solid rgba(252,211,77,0.4); padding:3px 8px; border-radius:4px; white-space:nowrap;">+3 / +13 / +26</span>';

    root.innerHTML =
      '<div style="width:100%; max-width:660px; margin:0 auto;">' +
        this.renderHeader('Случайные слова — сложность', 'Выберите подходящий уровень сложности', "GhostGame.renderModes(document.getElementById('appRoot'))") +
        '<div style="display:flex; flex-direction:column; gap:10px;">' +
          diffs.map(d =>
            '<button class="lt-glass-drop-item" style="background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.16); padding:15px 18px; display:flex; justify-content:space-between; align-items:flex-start; gap:12px;" onclick="GhostGame.chooseDiff(\'' + d.id + '\')">' +
              '<div>' +
                '<div class="lt-glass-drop-title" style="font-size:1.02rem;">' + d.title + '</div>' +
                '<div class="lt-glass-drop-sub" style="margin-top:4px;">' + d.desc + '</div>' +
              '</div>' +
              badge +
            '</button>'
          ).join('') +
        '</div>' +
      '</div>';
  },

  chooseDiff(diffId) {
    this.diff = diffId;
    this.levelIdx = 0;
    const root = document.getElementById('appRoot');
    if (root) this.renderLevels(root);
  },
   renderLevels(root) {
    const modeNames = {
      random: 'Случайные слова (' + (this.diff === 'easy' ? 'Лёгкий' : this.diff === 'medium' ? 'Средний' : 'Сложный') + ')',
      learned_words: 'Изученные слова',
      learned_sentences: 'Изученные предложения'
    };
    const backFn = this.mode === 'random'
      ? "GhostGame.renderDiffs(document.getElementById('appRoot'))"
      : "GhostGame.renderModes(document.getElementById('appRoot'))";
    const badge = '<span style="font-size:0.72rem; font-weight:800; color:#fcd34d; background:rgba(252,211,77,0.12); border:1px solid rgba(252,211,77,0.4); padding:3px 8px; border-radius:4px; white-space:nowrap;">+3 / +13 / +26</span>';

    const levels = this.getLevels();
    const levelsHtml = levels.length
      ? levels.map((lvl, idx) =>
          '<button type="button" class="lt-glass-drop-item" style="background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); border:1px solid rgba(220,38,38,0.4); padding:14px 16px; display:flex; justify-content:space-between; align-items:flex-start; gap:12px;" onclick="GhostGame.start(' + idx + ')">' +
            '<div>' +
              '<div class="lt-glass-drop-title">Уровень ' + (idx + 1) + ' <span style="color:#f87171; font-size:0.8rem;">(' + lvl.length + ' шт.)</span></div>' +
              '<div class="lt-glass-drop-sub" style="margin-top:3px;">' + lvl.slice(0, 3).map(x => x.word).join(', ') + (lvl.length > 3 ? '...' : '') + '</div>' +
            '</div>' +
            badge +
          '</button>'
        ).join('')
      : '<div style="padding:20px; text-align:center; background:rgba(12,14,20,0.84); border-radius:6px; color:#9ca3af;">В этом разделе пока нет изученных материалов. Отметьте слова в «Базе слов» как «Выучено»!</div>';

       const perLabel = (this.mode === 'learned_sentences' || (this.mode === 'random' && this.diff !== 'easy'))
      ? (this.diff === 'hard' ? 'по 2 предложения' : 'по 1 предложению')
      : 'по 13 слов';

    root.innerHTML =
      '<div style="width:100%; max-width:660px; margin:0 auto;">' +
        this.renderHeader(modeNames[this.mode] || 'Уровни', 'Выберите уровень (' + perLabel + ')', backFn) +
        '<div style="display:flex; flex-direction:column; gap:8px;">' + levelsHtml + '</div>' +
      '</div>';
  },

  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    if (!this.soundEnabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    const btn = document.getElementById('ltGhostSoundBtn');
    if (btn) btn.textContent = this.soundEnabled ? 'Звук: Вкл' : 'Звук: Выкл';
  },

  nextWord() {
      if (!this.wordQueue.length) {
      this.paused = true;
      this.stop();

      let rankName = 'Претендент';
      let rankColor = '#f87171';
      let ratingGain = 3;
      if (this.mistakesCount <= 3) {
        rankName = 'Титан';
        rankColor = '#34d399';
        ratingGain = 26;
      } else if (this.mistakesCount <= 12) {
        rankName = 'Чемпион';
        rankColor = '#60a5fa';
        ratingGain = 13;
      }

            if (AppState.user && window.fbDb) {
        const inc = firebase.firestore.FieldValue.increment(ratingGain);
        window.fbDb.collection('users').doc(AppState.user.uid).set({
          ratingPoints: inc
        }, { merge: true }).catch(() => {});
        window.fbDb.collection('publicProfiles').doc(AppState.user.uid).set({
          ratingPoints: inc,
          weekScore: inc,
          monthScore: inc
        }, { merge: true }).catch(() => {});
      }

      const ov = document.getElementById('ltGhostOverlay');
      if (ov) {
        ov.style.display = 'flex';
        ov.innerHTML =
          '<div style="font-size:0.78rem; text-transform:uppercase; letter-spacing:1.2px; color:' + rankColor + '; font-weight:800; margin-bottom:4px;">Ранг забега: ' + rankName + '</div>' +
          '<div style="font-size:1.28rem; font-weight:800; color:#fff; margin-bottom:6px;">Уровень ' + (this.levelIdx + 1) + ' пройден!</div>' +
          '<div style="font-size:0.86rem; color:#d1d5db; margin-bottom:4px;">Собрано: ' + this.wordsSolved + ' из ' + this.totalInRun + ' • Ошибок: ' + this.mistakesCount + '</div>' +
          '<div style="font-size:0.9rem; color:#fcd34d; margin-bottom:16px;">Опыт: +' + (this.wordsSolved * 15) + ' XP • Рейтинг: <b>+' + ratingGain + '</b></div>' +
          '<div style="display:flex; gap:10px; justify-content:center;">' +
            '<button class="lt-btn-primary" style="padding:9px 18px;" onclick="GhostGame.start(' + this.levelIdx + ')">Пройти ещё раз</button>' +
            '<button class="lt-btn-secondary" style="padding:9px 16px;" onclick="GhostGame.renderLevels(document.getElementById(\'appRoot\'))">К уровням</button>' +
          '</div>';
      }
      return;
    }

    const pick = this.wordQueue.shift();
    this.targetObj = { word: pick.word, mean: pick.mean };
    this.slots = this.splitToLetters(pick.word, this.lang);
    this.filled = this.slots.map(() => false);
    this.updateSlotsHud();
  },

  updateSlotsHud() {
    const meanEl = document.getElementById('ltGhostTargetMean');
    const slotsEl = document.getElementById('ltGhostSlots');
    const hudEl = document.getElementById('ltGhostHudLeft');
    if (meanEl && this.targetObj) {
      const safeW = (this.targetObj.word || '').replace(/'/g, "\\'");
      meanEl.innerHTML =
        '<span>' + this.targetObj.mean + '</span>' +
        '<span style="color:#fff; margin-left:10px; padding:2px 8px; background:rgba(220,38,38,0.22); border:1px solid rgba(220,38,38,0.5); border-radius:5px; font-size:1.1rem;">' + this.targetObj.word + '</span>' +
        '<button type="button" class="lt-icon-btn" style="padding:2px 8px; font-size:0.75rem; margin-left:8px; vertical-align:middle;" onclick="WordsPage.lang=\'' + this.lang + '\'; WordsPage.speak(\'' + safeW + '\')">Звук</button>';
    }
    if (hudEl) hudEl.textContent = 'Уровень ' + (this.levelIdx + 1) + ' • Собрано: ' + this.wordsSolved + ' из ' + this.totalInRun;
          if (slotsEl) {
      const nextIdx = this.filled.indexOf(false);
      slotsEl.innerHTML = this.slots.map((ch, i) => {
        const isDone = this.filled[i];
        const isNext = i === nextIdx;
        const border = isDone ? '#10b981' : isNext ? '#fcd34d' : 'rgba(220,38,38,0.45)';
        const bg = isDone ? 'rgba(16,185,129,0.22)' : isNext ? 'rgba(252,211,77,0.12)' : 'rgba(0,0,0,0.45)';
        const color = isDone ? '#6ee7b7' : isNext ? '#fcd34d' : '#9ca3af';
        return '<span style="min-width:28px; height:32px; padding:0 5px; display:inline-flex; align-items:center; justify-content:center; border-radius:5px; font-weight:800; font-size:0.95rem; border:1px solid ' + border + '; background:' + bg + '; color:' + color + ';">' + (isDone ? ch : '_') + '</span>';
      }).join('');
    }
  },


    beginRun() {
    this.paused = false;
    const ov = document.getElementById('ltGhostOverlay');
    if (ov) ov.style.display = 'none';
  },

   start(levelIdx = 0) {
    this.stop();
    const root = document.getElementById('appRoot');
    const levels = this.getLevels();
    const chosen = levels[levelIdx] || levels[0] || [];
    if (!chosen.length || !root) return;

    this.levelIdx = levelIdx;
    this.wordQueue = chosen.slice().sort(() => Math.random() - 0.5);
    this.totalInRun = this.wordQueue.length;

    root.innerHTML =
      '<div style="width:100%; max-width:720px; margin:0 auto;">' +
        '<div id="ltGhostArena" style="background:rgba(10,12,18,0.94); backdrop-filter:blur(14px); border:1px solid rgba(220,38,38,0.5); border-radius:8px; padding:14px;">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">' +
            '<div id="ltGhostHudLeft" style="font-size:0.88rem; font-weight:700; color:#6ee7b7;">Уровень ' + (levelIdx + 1) + '</div>' +
            '<div style="display:flex; gap:6px;">' +
              '<button type="button" id="ltGhostSoundBtn" class="lt-icon-btn" style="padding:4px 10px; font-size:0.78rem;" onclick="GhostGame.toggleSound()">' + (this.soundEnabled ? 'Звук: Вкл' : 'Звук: Выкл') + '</button>' +
              '<button type="button" class="lt-icon-btn" style="padding:4px 10px; font-weight:800;" onclick="GhostGame.togglePause()">|| Пауза</button>' +
              '<button type="button" class="lt-btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="GhostGame.stop(); GhostGame.renderLevels(document.getElementById(\'appRoot\'))">К уровням</button>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.1); border-radius:6px; padding:10px 14px; margin-bottom:10px;">' +
            '<div>' +
              '<div style="font-size:0.72rem; color:#9ca3af; text-transform:uppercase;">Соберите по буквам:</div>' +
              '<div id="ltGhostTargetMean" style="font-size:1.05rem; font-weight:800; color:#fcd34d;">—</div>' +
            '</div>' +
            '<div id="ltGhostSlots" style="display:flex; gap:5px; flex-wrap:wrap;"></div>' +
          '</div>' +
          '<div style="position:relative; width:100%; border-radius:6px; overflow:hidden; border:1px solid rgba(255,255,255,0.14);">' +
            '<canvas id="ltGhostCanvas" width="680" height="240" style="display:block; width:100%; height:240px; background:#090b10; cursor:pointer;"></canvas>' +
            '<div id="ltGhostOverlay" style="display:none; position:absolute; inset:0; background:rgba(10,12,18,0.9); align-items:center; justify-content:center; flex-direction:column; text-align:center; padding:16px;"></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    const ov = document.getElementById('ltGhostOverlay');
    this.paused = true;
    this.wordsSolved = 0;
    this.mistakesCount = 0;
    this.frame = 0;
    this.nextSpawnFrame = 45;
    this.speed = 4.3;
    this.obstacles = [];
    this.orbs = [];
    this.player = { x: 64, y: 172, w: 32, h: 36, vy: 0, grounded: true };

    this.nextWord();
    this.draw();
    if (ov) {
      ov.style.display = 'flex';
      ov.innerHTML =
        '<div style="font-size:1.2rem; font-weight:800; color:#fff; margin-bottom:6px;">Призрак готов к старту!</div>' +
        '<div style="font-size:0.84rem; color:#9ca3af; margin-bottom:14px;">Собирайте буквы слова сверху • Прыжок: Пробел, ↑ или клик</div>' +
        '<button class="lt-btn-primary" style="padding:9px 22px; font-size:0.95rem;" onclick="GhostGame.beginRun()">Начать забег</button>';
    }
    const jumpFn = () => {
      if (this.paused) return;
      if (this.player && this.player.grounded) {
        this.player.vy = -11.4;
        this.player.grounded = false;
      }
    };

        this._keyHandler = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (this.paused) this.beginRun();
        else jumpFn();
      }
    };
    this._visHandler = () => {
      if (document.hidden && !this.paused) this.togglePause();
    };

    window.addEventListener('keydown', this._keyHandler);
    document.addEventListener('visibilitychange', this._visHandler);
    const canvas = document.getElementById('ltGhostCanvas');
    if (canvas) canvas.onclick = jumpFn;
    if (ov) ov.onclick = () => this.beginRun();

    const loop = () => {
      this.update();
      this.draw();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  },

  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this._keyHandler) {
      window.removeEventListener('keydown', this._keyHandler);
      this._keyHandler = null;
    }
    if (this._visHandler) {
      document.removeEventListener('visibilitychange', this._visHandler);
      this._visHandler = null;
    }
  },

  togglePause() {
    this.paused = !this.paused;
    const ov = document.getElementById('ltGhostOverlay');
    if (!ov) return;
    if (this.paused) {
      ov.style.display = 'flex';
      ov.innerHTML =
        '<div style="font-size:1.25rem; font-weight:800; color:#fff; margin-bottom:8px;">Забег на паузе</div>' +
        '<button class="lt-btn-primary" style="padding:8px 18px;" onclick="GhostGame.togglePause()">Продолжить</button>';
    } else {
      ov.style.display = 'none';
    }
  },

  spawnEntities() {
    if (this.frame < this.nextSpawnFrame) return;

    /* Спавним ЛИБО шип, ЛИБО одну букву — никогда одновременно в одном месте */
    const spawnSpike = Math.random() < 0.35;
    if (spawnSpike) {
      this.obstacles.push({ x: 700, y: 184, w: 22, h: 24 });
      this.nextSpawnFrame = this.frame + 75;
    } else if (this.slots.length) {
      const nextIdx = this.filled.indexOf(false);
      const nextChar = nextIdx !== -1 ? this.slots[nextIdx] : '';
      const fakePool = this.lang === 'ko'
        ? ['ㄱ','ㄴ','ㄷ','ㄹ','ㅁ','ㅂ','ㅅ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ','ㅏ','ㅓ','ㅗ','ㅜ','ㅡ','ㅣ']
        : ['A','B','C','D','E','F','G','H','K','L','M','N','O','P','R','S','T','U','W'];
      const wantGood = Math.random() < 0.65 && nextChar;
      const char = wantGood
        ? nextChar
        : fakePool[Math.floor(Math.random() * fakePool.length)];
      const orbY = Math.random() < 0.5 ? 114 : 168;
      this.orbs.push({ x: 700, y: orbY, r: 16, char });
      this.nextSpawnFrame = this.frame + 68;
    }
  },

  update() {
    if (this.paused) return;
    this.frame += 1;
    if (this.flashTimer > 0) this.flashTimer -= 1;

    const p = this.player;
    p.y += p.vy;
    if (!p.grounded) p.vy += 0.58;
    if (p.y >= 172) {
      p.y = 172;
      p.vy = 0;
      p.grounded = true;
    }

    this.spawnEntities();

    this.obstacles.forEach(o => { o.x -= this.speed; });
    this.obstacles = this.obstacles.filter(o => o.x + o.w > -20);

    this.orbs.forEach(b => { b.x -= this.speed; });
    this.orbs = this.orbs.filter(b => b.x + b.r > -20);

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      if (p.x + 6 < o.x + o.w && p.x + p.w - 6 > o.x && p.y + p.h - 4 > o.y) {
        this.obstacles.splice(i, 1);
        this.flashColor = 'rgba(239,68,68,0.28)';
        this.flashTimer = 14;
      }
    }

    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const b = this.orbs[i];
      const dx = (p.x + p.w / 2) - b.x;
      const dy = (p.y + p.h / 2) - b.y;
      if (Math.hypot(dx, dy) < b.r + 16) {
      this.orbs.splice(i, 1);
      const nextIdx = this.filled.indexOf(false);
      const slotIdx = (nextIdx !== -1 && this.slots[nextIdx] === b.char) ? nextIdx : -1;
      if (slotIdx !== -1) {
          this.filled[slotIdx] = true;
          this.flashColor = 'rgba(16,185,129,0.22)';
          this.flashTimer = 10;
          this.updateSlotsHud();

                   if (this.filled.every(Boolean)) {
            this.wordsSolved += 1;
            this.speed = Math.min(7.2, this.speed + 0.2);
            if (window.WordsPage) {
              if (this.soundEnabled) {
                WordsPage.lang = this.lang;
                WordsPage.speak(this.targetObj.word);
              }
              WordsPage.showToast('Слово собрано: ' + this.targetObj.word + ' (+15 XP)!', true);
            }
            if (AppState.user && window.fbDb) {
              window.fbDb.collection('users').doc(AppState.user.uid).update({
                xp: firebase.firestore.FieldValue.increment(15)
              }).catch(() => {});
            }
            this.nextWord();
          } else if (this.soundEnabled && window.WordsPage) {
            WordsPage.lang = this.lang;
            WordsPage.speak(b.char);
          }
                     } else {
          this.mistakesCount += 1;
          this.flashColor = 'rgba(239,68,68,0.28)';
          this.flashTimer = 14;
        }
      }
    }
  },

  draw() {
    const canvas = document.getElementById('ltGhostCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (this.flashTimer > 0) {
      ctx.fillStyle = this.flashColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 208);
    ctx.lineTo(canvas.width, 208);
    ctx.stroke();

    const p = this.player;
    ctx.fillStyle = this.skin === 'green' ? '#34d399' : this.skin === 'orange' ? '#fb923c' : '#f3f4f6';
    ctx.beginPath();
    ctx.arc(p.x + 16, p.y + 16, 16, Math.PI, 0);
    ctx.lineTo(p.x + 32, p.y + 34);
    ctx.lineTo(p.x + 24, p.y + 29);
    ctx.lineTo(p.x + 16, p.y + 34);
    ctx.lineTo(p.x + 8, p.y + 29);
    ctx.lineTo(p.x, p.y + 34);
    ctx.closePath();
    ctx.fill();

    if (this.skin === 'ninja') {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(p.x + 2, p.y + 7, 28, 5);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(p.x + 20, p.y + 23, 4, 0, Math.PI);
      ctx.fill();
    }

    ctx.fillStyle = '#090b10';
    ctx.beginPath();
    ctx.arc(p.x + 13, p.y + 15, 3, 0, Math.PI * 2);
    ctx.arc(p.x + 23, p.y + 15, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ef4444';
    this.obstacles.forEach(o => {
      ctx.beginPath();
      ctx.moveTo(o.x, o.y + o.h);
      ctx.lineTo(o.x + o.w / 2, o.y);
      ctx.lineTo(o.x + o.w, o.y + o.h);
      ctx.closePath();
      ctx.fill();
    });

    this.orbs.forEach(b => {
      ctx.fillStyle = 'rgba(20,24,34,0.95)';
      ctx.strokeStyle = '#fcd34d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.char, b.x, b.y + 1);
    });
  }
};

