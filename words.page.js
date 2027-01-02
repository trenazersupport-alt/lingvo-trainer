/* --- ТРЕНАЖЕР БАЗЫ СЛОВ KR / GB (words.page.js) --- */
window.WordsPage = {
  lang: 'ko',
  activeCat: null,
  search: '',
  filterSub: '',
  filterLetter: '',
  filterSyllables: '',
  filterMorph: '',
  userProgress: { learned: [], dict: [], repeat: [] },

  getWeekKey() {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 1);
    const week = Math.ceil((((now - start) / 86400000) + start.getDay() + 1) / 7);
    return now.getFullYear() + '-W' + week;
  },

  getWeeklyGoalState() {
    try {
      const raw = JSON.parse(localStorage.getItem('lt_weekly_goal') || '{}');
      const wk = this.getWeekKey();
      if (raw.weekKey !== wk) return { weekKey: wk, target: 0, doneIds: [] };
      return raw;
    } catch (e) {
      return { weekKey: this.getWeekKey(), target: 0, doneIds: [] };
    }
  },

  saveWeeklyGoal(target) {
    const cur = this.getWeeklyGoalState();
    cur.target = Number(target) || 35;
    cur.weekKey = this.getWeekKey();
    localStorage.setItem('lt_weekly_goal', JSON.stringify(cur));
    const m = document.getElementById('ltWeeklyGoalModal');
    if (m) m.remove();
    const root = document.getElementById('appRoot');
    if (root && !this.activeCat) this.renderCategories(root);
  },

  openWeeklyGoalModal(force = false) {
    const state = this.getWeeklyGoalState();
    if (!force && state.target > 0) return;
    const old = document.getElementById('ltWeeklyGoalModal');
    if (old) old.remove();

    const modal = document.createElement('div');
    modal.id = 'ltWeeklyGoalModal';
    modal.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.78); backdrop-filter:blur(5px); z-index:9999; display:flex; align-items:center; justify-content:center; padding:16px;';
    modal.innerHTML =
      '<div class="lt-glass-modal" style="width:100%; max-width:460px; background:rgba(14,16,22,0.97); border:1px solid rgba(220,38,38,0.55); border-radius:0; padding:22px;">' +
        '<div style="font-size:0.72rem; text-transform:uppercase; letter-spacing:1.2px; color:#f87171; font-weight:700; margin-bottom:4px;">Ритуал новой недели</div>' +
        '<h3 style="margin:0 0 8px 0; font-size:1.18rem;">Сколько душ слов ты пробудишь на этой неделе?</h3>' +
        '<p style="font-size:0.82rem; color:#9ca3af; margin:0 0 16px 0; line-height:1.45;">Выбери реалистичный темп. Прогресс будет отображаться прямо на карте кладбища.</p>' +
        '<div style="display:flex; flex-direction:column; gap:8px;">' +
          '<button type="button" class="lt-glass-drop-item" style="border-radius:0; padding:12px 14px; border:1px solid rgba(255,255,255,0.16);" onclick="WordsPage.saveWeeklyGoal(15)">' +
            '<span class="lt-glass-drop-title">Спокойный шаг — 15 слов в неделю</span>' +
            '<span class="lt-glass-drop-sub">Примерно 2–3 слова в день без спешки</span>' +
          '</button>' +
          '<button type="button" class="lt-glass-drop-item" style="border-radius:0; padding:12px 14px; border:1px solid rgba(220,38,38,0.55); background:rgba(220,38,38,0.12);" onclick="WordsPage.saveWeeklyGoal(35)">' +
            '<span class="lt-glass-drop-title">Уверенный ритм — 35 слов в неделю (Рекомендуем)</span>' +
            '<span class="lt-glass-drop-sub">5 слов в день с примерами в предложениях</span>' +
          '</button>' +
          '<button type="button" class="lt-glass-drop-item" style="border-radius:0; padding:12px 14px; border:1px solid rgba(255,255,255,0.16);" onclick="WordsPage.saveWeeklyGoal(70)">' +
            '<span class="lt-glass-drop-title">Охотник за душами — 70 слов в неделю</span>' +
            '<span class="lt-glass-drop-sub">Интенсив по 10 слов ежедневно</span>' +
          '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);
  },

  recordGhostWord(wordObj, type) {
    if (!wordObj || !wordObj.id) return;
    try {
      const today = new Date().toISOString().slice(0, 10);
      const store = JSON.parse(localStorage.getItem('lt_ghost_words') || '{"date":"","today":[],"mistakes":{}}');
      if (store.date !== today) {
        store.date = today;
        store.today = [];
      }
      if (type === 'learned') {
        if (!store.today.some(x => x.id === wordObj.id)) {
          store.today.push({ id: wordObj.id, lang: this.lang, word: wordObj.word, tr: wordObj.tr, mean: wordObj.mean, ex: wordObj.ex, exTr: wordObj.exTr });
        }
        const wk = this.getWeeklyGoalState();
        if (!wk.doneIds.includes(wordObj.id)) {
          wk.doneIds.push(wordObj.id);
          localStorage.setItem('lt_weekly_goal', JSON.stringify(wk));
        }
      } else if (type === 'mistake') {
        const prev = store.mistakes[wordObj.id] || { id: wordObj.id, lang: this.lang, word: wordObj.word, tr: wordObj.tr, mean: wordObj.mean, ex: wordObj.ex, exTr: wordObj.exTr, count: 0 };
        prev.count += 1;
        store.mistakes[wordObj.id] = prev;
      }
      localStorage.setItem('lt_ghost_words', JSON.stringify(store));
    } catch (e) {}
  },

    openGhostHelperModal() {
    const bodyHtml =
      '<div style="font-size:0.84rem; color:#e5e7eb; line-height:1.5; margin-bottom:12px;">' +
        'Я помогаю пробуждать забытые слова. Начинай с <strong>Ворот Кладбища (Азбука и счёт)</strong> и двигайся по тропе вниз. Внутри каждой карточки нажимай на любое слово в примере, чтобы услышать его звучание!' +
      '</div>' +
      '<div style="display:flex; flex-direction:column; gap:8px;">' +
        '<button type="button" class="lt-btn-secondary" style="border-radius:0; text-align:left;" onclick="WordsPage.closeGhostHelper(); WordsPage.openWeeklyGoalModal(true);">Изменить цель на эту неделю</button>' +
        '<button type="button" class="lt-btn-primary" style="border-radius:0; text-align:left;" onclick="WordsPage.closeGhostHelper(); Router.go(\'messages\');">Задать сложный вопрос ИИ-помощнику →</button>' +
      '</div>';

    if (window.UI && typeof UI.openModal === 'function') {
      UI.openModal('Дух-Наставник Кладбища 👻', bodyHtml);
      return;
    }

    this.closeGhostHelper();
    const m = document.createElement('div');
    m.id = 'ltGhostHelperModal';
    m.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.78); backdrop-filter:blur(5px); z-index:9999; display:flex; align-items:center; justify-content:center; padding:16px;';
    m.innerHTML =
      '<div style="width:100%; max-width:440px; background:rgba(14,16,22,0.97); border:1px solid rgba(220,38,38,0.55); border-radius:0; padding:20px;">' +
        '<h3 style="margin:0 0 10px 0; font-size:1.1rem;">Дух-Наставник Кладбища 👻</h3>' +
        bodyHtml +
        '<div style="margin-top:14px; text-align:right;">' +
          '<button type="button" class="lt-btn-secondary" style="border-radius:0;" onclick="WordsPage.closeGhostHelper()">Спасибо, дух</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(m);
  },

  closeGhostHelper() {
    if (window.UI && typeof UI.closeModal === 'function') UI.closeModal();
    const m = document.getElementById('ltGhostHelperModal');
    if (m) m.remove();
  },
  async render(root, params = {}) {
    this.lang = params.lang || AppState.selectedLang || 'ko';
    AppState.selectedLang = this.lang;
    this.activeCat = params.cat || null;

    document.body.classList.remove('theme-ko', 'theme-en');
    document.body.classList.add(this.lang === 'ko' ? 'theme-ko' : 'theme-en');

    await this.loadUserProgress();
    if (!this.activeCat) {
      this.renderCategories(root);
      this.openWeeklyGoalModal(false);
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
    const wk = this.getWeeklyGoalState();
    const wkTarget = wk.target || 35;
    const wkDone = (wk.doneIds || []).length;
    const wkPct = Math.min(100, Math.round((wkDone / Math.max(1, wkTarget)) * 100));
           let bgCanvas = document.getElementById('ltCemeteryBgCanvas');
    if (!bgCanvas) {
      bgCanvas = document.createElement('canvas');
      bgCanvas.id = 'ltCemeteryBgCanvas';
      bgCanvas.style.cssText = 'position:fixed; inset:0; width:100vw; height:100vh; z-index:0; pointer-events:none; display:block;';
      document.body.appendChild(bgCanvas);
    }
    if (typeof this.initCemeteryBackdrop === 'function') {
      this.initCemeteryBackdrop();
    }
    const appRoot = document.getElementById('appRoot');
    if (appRoot) {
      appRoot.style.position = 'relative';
      appRoot.style.zIndex = '2';
    }
       const stoneShapes = [
      'border-radius: 56px 56px 6px 6px;',
      'border-radius: 18px 18px 4px 4px; clip-path: polygon(50% 0%, 100% 18%, 100% 100%, 0% 100%, 0% 18%);',
      'border-radius: 42px 12px 6px 6px;',
      'border-radius: 12px 42px 6px 6px;',
      'border-radius: 70px 70px 8px 8px;',
      'border-radius: 10px 10px 4px 4px; clip-path: polygon(12% 0%, 88% 0%, 100% 16%, 100% 100%, 0% 100%, 0% 16%);'
    ];
    const xShifts = ['-14%', '16%', '-18%', '13%', '-11%', '17%'];
    const tilts = ['-2.2deg', '2.5deg', '-1.8deg', '2.1deg', '-2.6deg', '1.7deg'];

    const mapNodesHtml = cats.map((c, idx) => {
      const catWords = allWords.filter(w => w.cat === c.id);
      const count = catWords.length;
      const doneInCat = catWords.filter(w => this.userProgress.learned.includes(w.id)).length;
      const pct = count > 0 ? Math.round((doneInCat / count) * 100) : 0;
      const isCompleted = count > 0 && doneInCat >= count;

      const shapeCss = stoneShapes[idx % stoneShapes.length];
      const shiftX = xShifts[idx % xShifts.length];
      const rot = tilts[idx % tilts.length];
      const borderCol = isCompleted ? 'rgba(52, 211, 153, 0.65)' : 'rgba(148, 163, 184, 0.32)';
      const glowCol = isCompleted ? 'rgba(16, 185, 129, 0.22)' : 'rgba(220, 38, 38, 0.18)';

      const hasCross = idx % 3 === 0;
      const crossHtml = hasCross
        ? `<div style="width:10px; height:24px; background:linear-gradient(180deg, #475569, #1e293b); margin:0 auto -4px; position:relative; border-radius:2px 2px 0 0; box-shadow:0 0 10px rgba(0,0,0,0.8);">
             <div style="position:absolute; top:6px; left:-8px; width:26px; height:7px; background:#334155; border-radius:2px;"></div>
           </div>`
        : '';

      return `
        <div class="lt-words-node" style="position:relative; z-index:3; width:310px; max-width:86%; margin:${idx === 0 ? '6px' : '22px'} auto 0; transform:translateX(${shiftX}) rotate(${rot}); transition:transform 0.25s ease;">
          ${crossHtml}
          <button type="button" onclick="WordsPage.openCategory('${c.id}')"
            onmouseenter="this.style.transform='translateY(-4px) scale(1.02)'; this.style.boxShadow='0 18px 36px rgba(0,0,0,0.9), 0 0 22px ${glowCol}';"
            onmouseleave="this.style.transform='none'; this.style.boxShadow='0 14px 28px rgba(0,0,0,0.85), inset 0 2px 12px rgba(255,255,255,0.06)';"
            style="width:100%; text-align:center; padding:${hasCross ? '24px' : '28px'} 20px 18px; cursor:pointer;
                   background:linear-gradient(180deg, rgba(38,43,56,0.94) 0%, rgba(18,21,30,0.97) 75%, rgba(10,12,18,0.99) 100%);
                   border:2px solid ${borderCol}; border-bottom:5px solid #090b10; ${shapeCss}
                   box-shadow:0 14px 28px rgba(0,0,0,0.85), inset 0 2px 12px rgba(255,255,255,0.06);
                   transition:all 0.22s ease; position:relative; overflow:hidden;">
            <div style="font-size:0.64rem; font-weight:800; letter-spacing:1.3px; text-transform:uppercase; color:${isCompleted ? '#6ee7b7' : '#f87171'}; margin-bottom:4px; text-shadow:0 1px 4px rgba(0,0,0,0.9);">
              ЭТАП ${c.stage || (idx + 1)} • ${doneInCat}/${count} СЛ.
            </div>
            <div style="font-size:1.04rem; font-weight:900; color:#f1f5f9; letter-spacing:0.3px; text-shadow:0 2px 6px rgba(0,0,0,0.95); margin-bottom:5px;">
              ${c.title}
            </div>
            <div style="font-size:0.75rem; color:#94a3b8; line-height:1.35; margin-bottom:10px;">
              ${c.desc}
            </div>
            <div style="width:72%; height:4px; margin:0 auto; background:rgba(0,0,0,0.55); border-radius:999px; overflow:hidden;">
              <div style="width:${pct}%; height:100%; background:${isCompleted ? '#10b981' : '#dc2626'}; box-shadow:0 0 8px ${isCompleted ? '#10b981' : '#dc2626'};"></div>
            </div>
          </button>
          <div style="width:108%; height:10px; margin:-2px 0 0 -4%; background:linear-gradient(180deg, #1e2430, #090b10); border-radius:4px; box-shadow:0 8px 16px rgba(0,0,0,0.9);"></div>
        </div>
      `;
    }).join('');

    const svgH = Math.max(420, cats.length * 145);
    const trailPts = cats.map((_, idx) => {
      const y = 75 + idx * 142;
      const x = idx % 2 === 0 ? 360 : 540;
      return { x, y };
    });
    let trailD = '';
    if (trailPts.length > 0) {
      trailD = `M ${trailPts[0].x} ${trailPts[0].y}`;
      for (let i = 1; i < trailPts.length; i++) {
        const p0 = trailPts[i - 1];
        const p1 = trailPts[i];
        const midY = (p0.y + p1.y) / 2;
        trailD += ` C ${p0.x} ${midY}, ${p1.x} ${midY}, ${p1.x} ${p1.y}`;
      }
    }

    root.innerHTML = `
      <div style="width:100%; max-width:900px; margin:0 auto; position:relative;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px; background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.12); padding:12px 16px;">
          <div>
            <div style="font-size:0.68rem; text-transform:uppercase; letter-spacing:1.2px; color:#f87171; font-weight:700; margin-bottom:2px;">Карта Призрачного Кладбища</div>
            <h2 style="font-size:1.15rem; margin:0;">База слов (${isKo ? 'KR Корейский' : 'GB Английский'})</h2>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="lt-btn-secondary" style="padding:6px 12px; border-radius:0; border-color:rgba(220,38,38,0.5); color:#fca5a5;" onclick="WordsPage.openGhostHelperModal()">👻 Дух-помощник</button>
            <button type="button" class="lt-btn-secondary" style="padding:6px 12px; border-radius:0;" onclick="Router.go('courses', { lang: '${this.lang}' })">← К курсу</button>
          </div>
        </div>

        <div style="margin-bottom:18px; background:rgba(220,38,38,0.1); backdrop-filter:blur(8px); border:1px solid rgba(220,38,38,0.38); padding:12px 16px;">
          <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.8rem; margin-bottom:6px;">
            <span style="font-weight:700; color:#fca5a5;">Цель недели: пробудить ${wkDone} из ${wkTarget} слов</span>
            <button type="button" style="background:none; border:none; color:#d1d5db; text-decoration:underline; cursor:pointer; font-size:0.75rem;" onclick="WordsPage.openWeeklyGoalModal(true)">Изменить цель</button>
          </div>
          <div style="width:100%; height:6px; background:rgba(0,0,0,0.45);">
            <div style="width:${wkPct}%; height:100%; background:#dc2626;"></div>
          </div>
        </div>

        <div style="position:relative; padding:10px 0 40px;">
          <svg viewBox="0 0 900 ${svgH}" preserveAspectRatio="none" style="position:absolute; inset:0; width:100%; height:100%; z-index:1; pointer-events:none; overflow:visible;">
            <path d="${trailD}" fill="none" stroke="rgba(15, 23, 42, 0.85)" stroke-width="26" stroke-linecap="round" />
            <path d="${trailD}" fill="none" stroke="rgba(220, 38, 38, 0.35)" stroke-width="4" stroke-dasharray="10 12" stroke-linecap="round" />
          </svg>
          ${mapNodesHtml}
        </div>
      </div>
    `;
  },
  initCemeteryBackdrop() {
    if (this._cemRaf) {
      cancelAnimationFrame(this._cemRaf);
      this._cemRaf = null;
    }
    const canvas = document.getElementById('ltCemeteryBgCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    let mx = 0, my = 0, tx = 0, ty = 0;

    const cleanup = () => {
      if (this._cemRaf) cancelAnimationFrame(this._cemRaf);
      this._cemRaf = null;
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMove);
      const el = document.getElementById('ltCemeteryBgCanvas');
      if (el) el.remove();
    };

    const onResize = () => {
      if (!document.getElementById('ltCemeteryBgCanvas')) { cleanup(); return; }
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    const onMove = (e) => {
      tx = (e.clientX / Math.max(1, w) - 0.5) * 2;
      ty = (e.clientY / Math.max(1, h) - 0.5) * 2;
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMove, { passive: true });

    const palettes = [
      { body: 'rgba(186, 230, 253, 0.26)', glow: 'rgba(56, 189, 248, 0.22)', eye: '#e0f2fe' },
      { body: 'rgba(226, 232, 240, 0.24)', glow: 'rgba(148, 163, 184, 0.2)', eye: '#ffffff' },
      { body: 'rgba(254, 202, 202, 0.24)', glow: 'rgba(239, 68, 68, 0.24)', eye: '#fca5a5' },
      { body: 'rgba(221, 214, 254, 0.24)', glow: 'rgba(139, 92, 246, 0.22)', eye: '#ede9fe' }
    ];

    const ghosts = Array.from({ length: 18 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h * 0.85,
      r: 14 + Math.random() * 20,
      type: i % 4,
      pal: palettes[i % palettes.length],
      vx: (Math.random() - 0.5) * 1.4,
      vy: (Math.random() - 0.5) * 0.9,
      ang: Math.random() * Math.PI * 2,
      turnSpeed: (Math.random() - 0.5) * 0.03,
      wavePh: Math.random() * Math.PI * 2,
      depth: 0.4 + Math.random() * 0.9
    }));

    const stones = [
      { xPct: 0.07, w: 46, h: 95, tilt: -0.06, cross: true },
      { xPct: 0.14, w: 38, h: 72, tilt: 0.05, cross: false },
      { xPct: 0.22, w: 52, h: 110, tilt: -0.03, cross: false },
      { xPct: 0.78, w: 48, h: 102, tilt: 0.04, cross: true },
      { xPct: 0.86, w: 40, h: 78, tilt: -0.07, cross: false },
      { xPct: 0.93, w: 54, h: 115, tilt: 0.03, cross: false }
    ];
    const drawGhost = (g, t) => {
      const gx = g.x + mx * 24 * g.depth;
      const gy = g.y + Math.sin(t * 2.2 + g.wavePh) * 10 + my * 16 * g.depth;
      const dir = g.vx >= 0 ? 1 : -1;
      const tilt = Math.max(-0.35, Math.min(0.35, g.vx * 0.22));

      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(tilt);

      const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, g.r * 2.1);
      aura.addColorStop(0, g.pal.glow);
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, g.r * 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = g.pal.body;
      const r = g.r;
      const wave = Math.sin(t * 5 + g.wavePh) * (r * 0.18);

      ctx.beginPath();
      if (g.type === 1) {
        ctx.arc(0, -r * 0.4, r * 0.72, Math.PI, 0);
        ctx.quadraticCurveTo(r * 0.8, r * 0.6, wave, r * 1.65);
        ctx.quadraticCurveTo(-r * 0.8, r * 0.6, -r * 0.72, -r * 0.4);
      } else if (g.type === 2) {
        ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2);
        ctx.moveTo(-r * 0.35, r * 0.55);
        ctx.quadraticCurveTo(wave, r * 1.35, r * 0.35, r * 0.55);
      } else {
        ctx.arc(0, -r * 0.2, r * 0.85, Math.PI, 0);
        if (g.type === 3) {
          ctx.lineTo(r * 0.95, -r * 0.85);
          ctx.lineTo(r * 0.55, -r * 0.55);
        }
        ctx.lineTo(r * 0.88, r * 0.85);
        ctx.quadraticCurveTo(r * 0.45, r * 0.55 + wave, 0, r * 0.88 - wave);
        ctx.quadraticCurveTo(-r * 0.45, r * 0.55 + wave, -r * 0.88, r * 0.85);
        if (g.type === 3) {
          ctx.lineTo(-r * 0.55, -r * 0.55);
          ctx.lineTo(-r * 0.95, -r * 0.85);
        }
      }
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = g.pal.eye;
      const eyeX = dir * r * 0.22;
      ctx.beginPath();
      ctx.arc(eyeX - r * 0.22, -r * 0.22, Math.max(1.6, r * 0.11), 0, Math.PI * 2);
      ctx.arc(eyeX + r * 0.22, -r * 0.22, Math.max(1.6, r * 0.11), 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    let t = 0;
    const renderFrame = () => {
      if (!document.getElementById('ltCemeteryBgCanvas') || this.activeCat) {
        cleanup();
        return;
      }
      t += 0.016;
      mx += (tx - mx) * 0.05;
      my += (ty - my) * 0.05;

      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#040509');
      sky.addColorStop(0.55, '#0a0d16');
      sky.addColorStop(1, '#05060a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      const moonX = w * 0.84 + mx * 8;
      const moonY = h * 0.17 + my * 6;
      const halo = ctx.createRadialGradient(moonX, moonY, 12, moonX, moonY, 160);
      halo.addColorStop(0, 'rgba(226, 232, 240, 0.2)');
      halo.addColorStop(0.5, 'rgba(148, 163, 184, 0.06)');
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 160, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 26, 0, Math.PI * 2);
      ctx.fill();

      for (const st of stones) {
        ctx.save();
        ctx.translate(st.xPct * w + mx * 12, h * 0.93 + my * 8);
        ctx.rotate(st.tilt);
        ctx.fillStyle = '#090b12';
        ctx.beginPath();
        ctx.roundRect(-st.w / 2, -st.h, st.w, st.h, [st.w / 2, st.w / 2, 0, 0]);
        ctx.fill();
        if (st.cross) {
          ctx.fillRect(-5, -st.h - 28, 10, 32);
          ctx.fillRect(-16, -st.h - 18, 32, 8);
        }
        ctx.restore();
      }

      const lx = w * 0.16 + mx * 16;
      const ly = h * 0.78 + my * 10;
      const lGlow = ctx.createRadialGradient(lx, ly - 48, 4, lx, ly - 48, 115);
      lGlow.addColorStop(0, 'rgba(239, 68, 68, 0.42)');
      lGlow.addColorStop(0.5, 'rgba(185, 28, 28, 0.14)');
      lGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = lGlow;
      ctx.beginPath();
      ctx.arc(lx, ly - 48, 115, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0b0d14';
      ctx.fillRect(lx - 14, ly - 32, 28, 55);
      ctx.fillRect(lx - 22, ly + 23, 44, 14);
      ctx.beginPath();
      ctx.moveTo(lx - 26, ly - 58);
      ctx.lineTo(lx, ly - 78);
      ctx.lineTo(lx + 26, ly - 58);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fca5a5';
      ctx.fillRect(lx - 7, ly - 54, 14, 18);

      for (const g of ghosts) {
        g.ang += g.turnSpeed + (Math.random() - 0.5) * 0.04;
        g.vx += Math.cos(g.ang) * 0.035;
        g.vy += Math.sin(g.ang) * 0.025;
        const spd = Math.hypot(g.vx, g.vy);
        const maxSpd = 1.35 * g.depth;
        if (spd > maxSpd) {
          g.vx = (g.vx / spd) * maxSpd;
          g.vy = (g.vy / spd) * maxSpd;
        }
        g.x += g.vx;
        g.y += g.vy;

        if (g.x < -50) g.x = w + 50;
        if (g.x > w + 50) g.x = -50;
        if (g.y < -50) g.y = h * 0.85;
        if (g.y > h * 0.9) g.vy -= 0.08;

        drawGhost(g, t);
      }

      const fog = ctx.createLinearGradient(0, h * 0.78, 0, h);
      fog.addColorStop(0, 'rgba(15, 23, 42, 0)');
      fog.addColorStop(0.6, 'rgba(30, 41, 59, 0.34)');
      fog.addColorStop(1, 'rgba(4, 5, 9, 0.92)');
      ctx.fillStyle = fog;
      ctx.fillRect(0, h * 0.78, w, h * 0.22);

      this._cemRaf = requestAnimationFrame(renderFrame);
    };

    this._cemRaf = requestAnimationFrame(renderFrame);
  },
 openCategory(catId) {
  document.body.style.backgroundImage = '';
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
    let answered = false;
    rec.onresult = (e) => {
      if (answered) return;
      answered = true;
      try { rec.stop(); } catch (err) {}

      const said = (e.results?.[0]?.[0]?.transcript || '').trim();
      const cleanExp = String(expected || '').replace(/[.,!?]/g, '').toLowerCase().trim();
      const cleanSaid = said.replace(/[.,!?]/g, '').toLowerCase().trim();

      const letterAliases = {
        a: ['a', 'hey', 'ay', 'en'], b: ['b', 'be', 'bee'], c: ['c', 'see', 'sea'],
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

      const box = document.getElementById('ltSpeechBox');
      const status = document.getElementById('ltSpeechStatus');
      const sub = document.getElementById('ltSpeechSub');
      const actions = document.getElementById('ltSpeechActions');
      const safeExp = String(expected || '').replace(/'/g, "\\'");

      if (isMatch) {
        if (box) box.style.borderColor = '#10b981';
        if (status) {
          status.textContent = 'Верно!';
          status.style.color = '#34d399';
        }
        if (sub) sub.textContent = 'Распознано: «' + said + '»';
        if (actions) {
          actions.innerHTML = `<button class="lt-btn-primary" style="padding:6px 14px;" onclick="document.getElementById('ltSpeechModal')?.remove()">Отлично</button>`;
        }
        setTimeout(() => {
          document.getElementById('ltSpeechModal')?.remove();
        }, 1200);
      } else {
        const wObj = (window.WordsDataBase?.words?.[this.lang] || []).find(w => w.word === expected);
        if (wObj) this.recordGhostWord(wObj, 'mistake');
        this.speechFails = this.speechFails || {};
        this.speechFails[expected] = (this.speechFails[expected] || 0) + 1;

        if (box) box.style.borderColor = '#ef4444';
        if (status) status.textContent = 'Не совсем точно';
        if (sub) {
          let html = 'Услышано: «' + (said || 'тишина') + '»';
          if (this.speechFails[expected] >= 2 && wObj) {
            html += `<div style="margin-top:8px; padding:8px 10px; background:rgba(220,38,38,0.14); border:1px solid rgba(220,38,38,0.45); font-size:0.78rem; color:#fca5a5;">
              <strong>Подсказка:</strong> произноси как <strong>[${wObj.tr || ''}]</strong>
            </div>`;
          }
          sub.innerHTML = html;
        }
        if (actions) {
          actions.innerHTML =
            `<button class="lt-btn-primary" style="padding:6px 14px;" onclick="WordsPage.checkSpeech('${safeExp}')">Повторить</button>` +
            `<button class="lt-btn-secondary" style="padding:6px 14px;" onclick="document.getElementById('ltSpeechModal')?.remove()">Закрыть</button>`;
        }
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
    if (localKey === 'learned') this.recordGhostWord(wordObj, 'learned');
    if (localKey === 'repeat') this.recordGhostWord(wordObj, 'mistake');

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
