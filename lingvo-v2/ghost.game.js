/* --- АРКАДА «ПРИЗРАЧНЫЙ ЗАБЕГ» (ghost.game.js) --- */
window.GhostGame = {
  lang: 'ko',
  skin: 'green', // 'green' | 'orange' | 'ninja'
  rafId: null,
  paused: false,
  soundEnabled: true,
  wordsSolved: 0,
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

  splitToLetters(word, lang) {
    const clean = (word || '').replace(/\s+/g, '');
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

  render(root, lang = 'ko') {
    this.stop();
    this.lang = lang;
    const skins = [
      { id: 'green', name: 'Неон', color: '#34d399', desc: 'Быстрый зелёный призрак' },
      { id: 'orange', name: 'Огонёк', color: '#fb923c', desc: 'Оранжевый призрак со звёздами' },
      { id: 'ninja', name: 'Шиноби', color: '#f3f4f6', desc: 'Белый призрак с повязкой' }
    ];

    root.innerHTML =
      '<div style="width:100%; max-width:720px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:14px; background:rgba(12,14,20,0.9); backdrop-filter:blur(12px); padding:12px 16px; border:1px solid rgba(220,38,38,0.5); border-radius:6px;">' +
          '<div>' +
            '<h2 style="font-size:1.12rem; margin:0;">Призрачный забег (' + (lang === 'ko' ? 'KR' : 'GB') + ')</h2>' +
            '<div style="font-size:0.78rem; color:#9ca3af; margin-top:2px;">Прыгай (Пробел / ↑ / Клик) и собирай слово по буквам</div>' +
          '</div>' +
          '<button class="lt-btn-secondary" style="padding:6px 12px;" onclick="GamesPage.render(document.getElementById(\'appRoot\'), { lang: \'' + lang + '\' })">← К играм</button>' +
        '</div>' +

        '<div id="ltGhostLobby" style="background:rgba(12,14,20,0.9); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.15); border-radius:8px; padding:18px; text-align:center;">' +
          '<div style="font-size:0.84rem; font-weight:700; color:#fcd34d; margin-bottom:12px;">Выберите привидение для забега:</div>' +
          '<div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px; margin-bottom:16px;">' +
            skins.map(s =>
              '<button type="button" id="ltSkin_' + s.id + '" onclick="GhostGame.pickSkin(\'' + s.id + '\')" style="padding:12px 8px; border-radius:8px; cursor:pointer; background:rgba(255,255,255,0.04); border:2px solid ' + (this.skin === s.id ? '#dc2626' : 'rgba(255,255,255,0.12)') + '; color:#fff;">' +
                '<div style="width:28px; height:28px; border-radius:50% 50% 4px 4px; background:' + s.color + '; margin:0 auto 8px auto;"></div>' +
                '<div style="font-weight:800; font-size:0.92rem;">' + s.name + '</div>' +
                '<div style="font-size:0.74rem; color:#9ca3af; margin-top:3px;">' + s.desc + '</div>' +
              '</button>'
            ).join('') +
          '</div>' +
          '<button class="lt-btn-primary" style="padding:10px 24px; font-size:0.96rem;" onclick="GhostGame.start()">Начать забег →</button>' +
        '</div>' +

        '<div id="ltGhostArena" style="display:none; background:rgba(10,12,18,0.94); backdrop-filter:blur(14px); border:1px solid rgba(220,38,38,0.5); border-radius:8px; padding:14px;">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">' +
            '<div id="ltGhostHudLeft" style="font-size:0.88rem; font-weight:700; color:#6ee7b7;">Собрано слов: 0</div>' +
                        '<div style="display:flex; gap:6px;">' +
              '<button type="button" id="ltGhostSoundBtn" class="lt-icon-btn" style="padding:4px 10px; font-size:0.78rem;" onclick="GhostGame.toggleSound()">' + (this.soundEnabled ? 'Звук: Вкл' : 'Звук: Выкл') + '</button>' +
              '<button type="button" class="lt-icon-btn" style="padding:4px 10px; font-weight:800;" onclick="GhostGame.togglePause()">|| Пауза</button>' +
              '<button type="button" class="lt-btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="GhostGame.render(document.getElementById(\'appRoot\'), \'' + lang + '\')">Сменить призрака</button>' +
            '</div>' +
          '</div>' +

          '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.1); border-radius:6px; padding:10px 14px; margin-bottom:10px;">' +
            '<div>' +
              '<div style="font-size:0.72rem; color:#9ca3af; text-transform:uppercase;">Соберите слово по буквам:</div>' +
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
  },

  pickSkin(skinId) {
    this.skin = skinId;
    ['green', 'orange', 'ninja'].forEach(id => {
      const el = document.getElementById('ltSkin_' + id);
      if (el) el.style.borderColor = id === skinId ? '#dc2626' : 'rgba(255,255,255,0.12)';
    });
  },
  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    if (!this.soundEnabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    const btn = document.getElementById('ltGhostSoundBtn');
    if (btn) btn.textContent = this.soundEnabled ? 'Звук: Вкл' : 'Звук: Выкл';
  },
  nextWord() {
    const pool = (window.WordsDatabase?.words?.[this.lang] || []).filter(w => w.word.length >= 2 && w.word.length <= 6);
    const pick = pool[Math.floor(Math.random() * pool.length)] || { word: this.lang === 'ko' ? '친구' : 'CAT', mean: this.lang === 'ko' ? 'Друг' : 'Кошка' };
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
    if (hudEl) hudEl.textContent = 'Собрано слов: ' + this.wordsSolved;
    if (slotsEl) {
      slotsEl.innerHTML = this.slots.map((ch, i) =>
        '<span style="min-width:28px; height:32px; padding:0 5px; display:inline-flex; align-items:center; justify-content:center; border-radius:5px; font-weight:800; font-size:0.95rem; border:1px solid ' +
          (this.filled[i] ? '#10b981' : 'rgba(220,38,38,0.55)') + '; background:' +
          (this.filled[i] ? 'rgba(16,185,129,0.22)' : 'rgba(0,0,0,0.45)') + '; color:' +
          (this.filled[i] ? '#6ee7b7' : '#9ca3af') + ';">' + (this.filled[i] ? ch : '_') + '</span>'
      ).join('');
    }
  },
    beginRun() {
    this.paused = false;
    const ov = document.getElementById('ltGhostOverlay');
    if (ov) ov.style.display = 'none';
  },
   start() {
    this.stop();
    const lobby = document.getElementById('ltGhostLobby');
    const arena = document.getElementById('ltGhostArena');
    const ov = document.getElementById('ltGhostOverlay');
    if (lobby) lobby.style.display = 'none';
    if (arena) arena.style.display = 'block';

    this.paused = true;
    this.wordsSolved = 0;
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
      const missing = this.slots.filter((_, i) => !this.filled[i]);
      const fakePool = this.lang === 'ko'
        ? ['ㄱ','ㄴ','ㄷ','ㄹ','ㅁ','ㅂ','ㅅ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ','ㅏ','ㅓ','ㅗ','ㅜ','ㅡ','ㅣ']
        : ['A','B','C','D','E','F','G','H','K','L','M','N','O','P','R','S','T','U','W'];
      const wantGood = Math.random() < 0.68 && missing.length > 0;
      const char = wantGood
        ? missing[Math.floor(Math.random() * missing.length)]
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
        const slotIdx = this.slots.findIndex((ch, idx) => ch === b.char && !this.filled[idx]);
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

