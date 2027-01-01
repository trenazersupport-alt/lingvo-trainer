/* --- СТУДИЯ ТРЕНИРОВКИ ГОЛОСА · ОСОБНЯК ШЁПОТА (voice.page.js) --- */
window.VoicePage = {
  lang: 'ko',
  scene: 'castle', // 'castle' | 'vestibule' | 'corridor' | 'room'
  mode: null,      // 'repeat' | 'categories' | 'alphabet' | 'numbers' | 'custom'
  selectedCat: null,
  numSystem: null,
  activeGroupIdx: 0,
  userData: { repeat: [], learned: [], customVoice: [], overrides: {} },
  clearedGroups: new Set(JSON.parse(localStorage.getItem('lt_voice_cleared') || '[]')),
  priorityIds: new Set(JSON.parse(localStorage.getItem('lt_voice_priority') || '[]')),
  session: null,
  timerId: null,
  recObj: null,
  animFrameId: null,
  mouse: { x: 0, y: 0, targetX: 0, targetY: 0 },
  gateHovered: false,

  async render(root, params = {}) {
    this.stopAudio();
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    this.lang = params.lang || AppState.selectedLang || 'ko';
    AppState.selectedLang = this.lang;
    if (params.scene) this.scene = params.scene;
    if (params.mode !== undefined) this.mode = params.mode;
    if (params.cat !== undefined) this.selectedCat = params.cat;
    if (params.numSystem !== undefined) this.numSystem = params.numSystem;

    document.body.classList.remove('theme-ko', 'theme-en');
    document.body.classList.add(this.lang === 'ko' ? 'theme-ko' : 'theme-en');

    await this.loadUserData();

    if (this.scene === 'castle') {
      this.renderCastle(root);
    } else if (this.scene === 'vestibule' && typeof this.renderVestibule === 'function') {
      this.renderVestibule(root);
    } else if (this.scene === 'corridor' && typeof this.renderCorridor === 'function') {
      this.renderCorridor(root);
    } else if (this.scene === 'room' && typeof this.renderRoom === 'function') {
      this.renderRoom(root);
    } else {
      this.scene = 'castle';
      this.renderCastle(root);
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

  enterCastle() {
    const stage = document.getElementById('ltCastleStage');
    if (stage) {
      stage.style.transition = 'transform 0.75s ease-in, filter 0.75s ease-in';
      stage.style.transform = 'scale(1.18)';
      stage.style.filter = 'brightness(0.15)';
    }
    setTimeout(() => {
      if (typeof this.renderVestibule === 'function') {
        this.scene = 'vestibule';
        const r = document.getElementById('appRoot');
        if (r) this.render(r);
      } else {
        if (window.WordsPage) WordsPage.showToast('Врата распахнулись! Готовим Этап 2 — Вестибюль особняка...', true);
        if (stage) {
          stage.style.transform = 'scale(1)';
          stage.style.filter = 'brightness(1)';
        }
      }
    }, 680);
  },

  renderCastle(root) {
    const isKo = this.lang === 'ko';
    root.innerHTML = `<div style="width:100%; max-width:1440px; margin:0 auto;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:12px; padding:12px 18px; background:rgba(12,14,20,0.92); backdrop-filter:blur(12px); border:1px solid rgba(220,38,38,0.45); border-radius:0;">
        <div>
          <div style="font-size:0.7rem; text-transform:uppercase; letter-spacing:1.3px; color:#f87171; font-weight:700;">ФОНЕТИЧЕСКИЙ ТЕРМИНАЛ · ${isKo ? 'KR' : 'GB'}</div>
          <h2 style="font-size:1.18rem; margin:2px 0 0 0; letter-spacing:0.5px;">ОСОБНЯК ШЁПОТА · ТРЕНИРОВКА ГОЛОСА</h2>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="lt-btn-secondary" style="padding:7px 14px; border-radius:0;" onclick="Router.go('\\/courses\\/', { lang: '${this.lang}' })">← К курсу</button>
        </div>
      </div>
      <div id="ltCastleStage" style="position:relative; width:100%; height:680px; background:#05070c; border:1px solid rgba(220,38,38,0.45); overflow:hidden;">
        <canvas id="ltCastleCanvas" style="position:absolute; inset:0; width:100%; height:100%; display:block;"></canvas>
        <div id="ltCastleGateHitbox" onclick="VoicePage.enterCastle()"
          onmouseenter="VoicePage.gateHovered = true; this.style.borderColor='#ef4444'; this.style.boxShadow='0 0 36px rgba(220,38,38,0.65), inset 0 0 24px rgba(220,38,38,0.35)';"
          onmouseleave="VoicePage.gateHovered = false; this.style.borderColor='rgba(220,38,38,0.45)'; this.style.boxShadow='0 0 18px rgba(220,38,38,0.25)';"
          title="Войти в Особняк Шёпота"
          style="position:absolute; left:50%; bottom:9.5%; transform:translateX(-50%); width:144px; height:186px; border:1px solid rgba(220,38,38,0.45); box-shadow:0 0 18px rgba(220,38,38,0.25); cursor:pointer; z-index:10; display:flex; flex-direction:column; align-items:center; justify-content:flex-end; padding-bottom:12px; transition:all 0.25s ease;">
          <span style="font-size:0.7rem; font-weight:800; letter-spacing:1.1px; text-transform:uppercase; color:#fca5a5; background:rgba(12,14,20,0.88); border:1px solid rgba(220,38,38,0.55); padding:4px 8px;">Войти в замок</span>
        </div>
      </div>
    </div>`;

    this.initCastleEngine();
  },
  buildCastleBackdrop(w, h) {
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const c = off.getContext('2d');

    const sky = c.createLinearGradient(0, 0, 0, h * 0.78);
    sky.addColorStop(0, '#04060b');
    sky.addColorStop(0.35, '#0c1322');
    sky.addColorStop(0.7, '#162133');
    sky.addColorStop(1, '#1e1b29');
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);

    for (let s = 0; s < 85; s++) {
      c.fillStyle = `rgba(226, 232, 240, ${0.15 + Math.random() * 0.6})`;
      c.fillRect(Math.random() * w, Math.random() * h * 0.42, 1.5, 1.5);
    }

    const mx = w * 0.24, my = h * 0.18;
    const moonHalo = c.createRadialGradient(mx, my, 12, mx, my, 175);
    moonHalo.addColorStop(0, 'rgba(254, 242, 242, 0.92)');
    moonHalo.addColorStop(0.28, 'rgba(220, 38, 38, 0.24)');
    moonHalo.addColorStop(0.65, 'rgba(30, 41, 59, 0.12)');
    moonHalo.addColorStop(1, 'rgba(15, 23, 42, 0)');
    c.fillStyle = moonHalo;
    c.beginPath(); c.arc(mx, my, 175, 0, Math.PI * 2); c.fill();

    c.fillStyle = '#f8fafc';
    c.beginPath(); c.arc(mx, my, 34, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(148, 163, 184, 0.28)';
    [[-10, -8, 9], [12, 10, 7], [-5, 14, 6], [14, -10, 5]].forEach(([dx, dy, r]) => {
      c.beginPath(); c.arc(mx + dx, my + dy, r, 0, Math.PI * 2); c.fill();
    });

    for (let i = 0; i < 28; i++) {
      const cx = Math.random() * w;
      const cy = h * (0.05 + Math.random() * 0.34);
      const rx = 85 + Math.random() * 160;
      const ry = 16 + Math.random() * 24;
      const cg = c.createRadialGradient(cx, cy, 6, cx, cy, rx);
      cg.addColorStop(0, 'rgba(51, 65, 85, 0.24)');
      cg.addColorStop(0.6, 'rgba(15, 23, 42, 0.16)');
      cg.addColorStop(1, 'rgba(5, 7, 12, 0)');
      c.fillStyle = cg;
      c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); c.fill();
    }

    c.fillStyle = '#070a10';
    c.beginPath();
    c.moveTo(0, h);
    c.lineTo(0, h * 0.76);
    c.lineTo(w * 0.22, h * 0.72);
    c.lineTo(w * 0.34, h * 0.84);
    c.lineTo(w * 0.66, h * 0.84);
    c.lineTo(w * 0.78, h * 0.72);
    c.lineTo(w, h * 0.78);
    c.lineTo(w, h);
    c.closePath();
    c.fill();

    const cx = w * 0.5;
    const baseY = h * 0.905;

    const drawGothicWindow = (wx, wy, ww, wh, isLit) => {
      c.save();
      c.beginPath();
      c.moveTo(wx - ww / 2, wy + wh);
      c.lineTo(wx - ww / 2, wy + wh * 0.35);
      c.quadraticCurveTo(wx - ww / 2, wy, wx, wy - wh * 0.12);
      c.quadraticCurveTo(wx + ww / 2, wy, wx + ww / 2, wy + wh * 0.35);
      c.lineTo(wx + ww / 2, wy + wh);
      c.closePath();

      if (isLit) {
        const wg = c.createRadialGradient(wx, wy + wh * 0.5, 2, wx, wy + wh * 0.5, wh * 0.8);
        wg.addColorStop(0, '#fef08a');
        wg.addColorStop(0.55, '#f59e0b');
        wg.addColorStop(1, '#991b1b');
        c.fillStyle = wg;
        c.shadowBlur = 16;
        c.shadowColor = '#f59e0b';
      } else {
        c.fillStyle = '#05070b';
      }
      c.fill();

      c.strokeStyle = '#090c12';
      c.lineWidth = 1.6;
      c.stroke();
      c.beginPath();
      c.moveTo(wx, wy - wh * 0.1); c.lineTo(wx, wy + wh);
      c.moveTo(wx - ww / 2, wy + wh * 0.45); c.lineTo(wx + ww / 2, wy + wh * 0.45);
      c.stroke();
      c.restore();
    };

    const drawTower = (tx, ty, tw, th, spireH) => {
      const tg = c.createLinearGradient(tx - tw / 2, ty, tx + tw / 2, ty);
      tg.addColorStop(0, '#18202c');
      tg.addColorStop(0.35, '#0f141d');
      tg.addColorStop(1, '#070a0f');
      c.fillStyle = tg;
      c.fillRect(tx - tw / 2, ty, tw, th);

      c.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(tx - tw / 2, ty); c.lineTo(tx - tw / 2, ty + th); c.stroke();

      c.fillStyle = '#090c12';
      for (let b = -tw / 2; b < tw / 2; b += 12) {
        c.fillRect(tx + b, ty - 7, 7, 7);
      }

      c.fillStyle = '#06080d';
      c.beginPath();
      c.moveTo(tx - tw * 0.58, ty - 6);
      c.lineTo(tx, ty - spireH);
      c.lineTo(tx + tw * 0.58, ty - 6);
      c.closePath();
      c.fill();

      c.strokeStyle = '#06080d';
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(tx, ty - spireH); c.lineTo(tx, ty - spireH - 22); c.stroke();
    };

    drawTower(cx - 210, baseY - 310, 64, 310, 125);
    drawTower(cx + 210, baseY - 300, 64, 300, 120);
    drawTower(cx - 125, baseY - 390, 78, 390, 155);
    drawTower(cx + 125, baseY - 385, 78, 385, 150);

    const mainG = c.createLinearGradient(cx - 170, baseY - 330, cx + 170, baseY);
    mainG.addColorStop(0, '#161d29');
    mainG.addColorStop(0.45, '#0d1119');
    mainG.addColorStop(1, '#06080d');
    c.fillStyle = mainG;
    c.fillRect(cx - 175, baseY - 320, 350, 320);

    c.fillStyle = '#06080d';
    c.beginPath();
    c.moveTo(cx - 190, baseY - 320);
    c.lineTo(cx, baseY - 465);
    c.lineTo(cx + 190, baseY - 320);
    c.closePath();
    c.fill();

    drawTower(cx, baseY - 495, 58, 110, 130);

    c.strokeStyle = 'rgba(0, 0, 0, 0.35)';
    c.lineWidth = 1;
    for (let row = 0; row < 18; row++) {
      const ry = baseY - row * 17;
      c.beginPath(); c.moveTo(cx - 172, ry); c.lineTo(cx + 172, ry); c.stroke();
    }

    drawGothicWindow(cx - 125, baseY - 310, 22, 46, true);
    drawGothicWindow(cx + 125, baseY - 305, 22, 46, false);
    drawGothicWindow(cx - 210, baseY - 230, 18, 38, true);
    drawGothicWindow(cx + 210, baseY - 225, 18, 38, true);
    drawGothicWindow(cx - 80, baseY - 255, 24, 52, true);
    drawGothicWindow(cx, baseY - 265, 28, 58, true);
    drawGothicWindow(cx + 80, baseY - 255, 24, 52, false);
    drawGothicWindow(cx - 115, baseY - 145, 22, 44, true);
    drawGothicWindow(cx + 115, baseY - 145, 22, 44, true);

    c.fillStyle = '#040508';
    c.beginPath();
    c.moveTo(cx - 68, baseY);
    c.lineTo(cx - 68, baseY - 135);
    c.quadraticCurveTo(cx - 68, baseY - 185, cx, baseY - 198);
    c.quadraticCurveTo(cx + 68, baseY - 185, cx + 68, baseY - 135);
    c.lineTo(cx + 68, baseY);
    c.closePath();
    c.fill();

    c.strokeStyle = '#1e293b';
    c.lineWidth = 3;
    c.stroke();
    for (let bar = -48; bar <= 48; bar += 16) {
      c.strokeStyle = '#111827';
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(cx + bar, baseY); c.lineTo(cx + bar, baseY - 175); c.stroke();
    }

    c.fillStyle = '#070a10';
    c.beginPath();
    c.moveTo(cx - 95, h);
    c.lineTo(cx - 65, baseY);
    c.lineTo(cx + 65, baseY);
    c.lineTo(cx + 95, h);
    c.closePath();
    c.fill();

    return off;
  },

  initCastleEngine() {
    const stage = document.getElementById('ltCastleStage');
    const canvas = document.getElementById('ltCastleCanvas');
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    const w = (canvas.width = stage.clientWidth);
    const h = (canvas.height = stage.clientHeight);
    const backdrop = this.buildCastleBackdrop(w + 40, h + 20);

    const bats = Array.from({ length: 11 }, (_, i) => ({
      x: w * (0.2 + Math.random() * 0.6),
      y: h * (0.1 + Math.random() * 0.32),
      speed: (0.7 + Math.random() * 0.9) * (i % 2 === 0 ? 1 : -1),
      size: 4 + Math.random() * 4,
      phase: Math.random() * Math.PI * 2
    }));

    const fog = Array.from({ length: 16 }, (_, i) => ({
      x: (w / 8) * i,
      y: h * (0.76 + (i % 4) * 0.055),
      rx: 190 + Math.random() * 170,
      ry: 28 + Math.random() * 20,
      speed: (0.25 + Math.random() * 0.3) * (i % 2 === 0 ? 1 : -1),
      alpha: 0.1 + Math.random() * 0.1
    }));

    stage.onmousemove = (e) => {
      const rect = stage.getBoundingClientRect();
      this.mouse.targetX = (e.clientX - rect.left) / rect.width - 0.5;
      this.mouse.targetY = (e.clientY - rect.top) / rect.height - 0.5;
    };

    let tick = 0;
    let lightningAlpha = 0;
    const loop = () => {
      if (!document.getElementById('ltCastleCanvas')) return;
      tick += 0.025;
      this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.07;
      this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.07;
      const px = this.mouse.x * 16;
      const py = this.mouse.y * 10;

      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(backdrop, -20 - px, -10 - py);

      if (Math.random() < 0.004) lightningAlpha = 0.28;
      if (lightningAlpha > 0.01) {
        ctx.fillStyle = `rgba(226, 232, 240, ${lightningAlpha})`;
        ctx.fillRect(0, 0, w, h * 0.65);
        lightningAlpha *= 0.86;
      }

      const cx = w * 0.5 - px;
      const gateY = h * 0.81 - py;
      const pulse = this.gateHovered ? 1.25 : (0.85 + 0.15 * Math.sin(tick * 3));
      const gateGlow = ctx.createRadialGradient(cx, gateY, 8, cx, gateY, 130 * pulse);
      gateGlow.addColorStop(0, this.gateHovered ? 'rgba(220, 38, 38, 0.52)' : 'rgba(220, 38, 38, 0.26)');
      gateGlow.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = gateGlow;
      ctx.beginPath(); ctx.arc(cx, gateY, 130 * pulse, 0, Math.PI * 2); ctx.fill();

      bats.forEach(b => {
        b.x += b.speed;
        const by = b.y + Math.sin(tick * 2.5 + b.phase) * 14;
        if (b.x > w + 30) b.x = -30;
        if (b.x < -30) b.x = w + 30;
        const flap = Math.sin(tick * 11 + b.phase) * b.size * 0.8;
        ctx.strokeStyle = '#040508';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(b.x - b.size * 2, by + flap);
        ctx.quadraticCurveTo(b.x - b.size, by - b.size, b.x, by);
        ctx.quadraticCurveTo(b.x + b.size, by - b.size, b.x + b.size * 2, by + flap);
        ctx.stroke();
      });

      fog.forEach(f => {
        f.x += f.speed;
        if (f.x - f.rx > w) f.x = -f.rx;
        if (f.x + f.rx < 0) f.x = w + f.rx;
        const fg = ctx.createRadialGradient(f.x, f.y, 10, f.x, f.y, f.rx);
        fg.addColorStop(0, `rgba(148, 163, 184, ${f.alpha})`);
        fg.addColorStop(1, 'rgba(5, 7, 12, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.ellipse(f.x, f.y, f.rx, f.ry, 0, 0, Math.PI * 2); ctx.fill();
      });

      this.animFrameId = requestAnimationFrame(loop);
    };
    this.animFrameId = requestAnimationFrame(loop);
  }
  ,
  selectMode(modeId) {
    this.mode = modeId;
    this.selectedCat = null;
    this.numSystem = null;
    if (typeof this.renderCorridor === 'function') {
      this.scene = 'corridor';
      const r = document.getElementById('appRoot');
      if (r) this.render(r);
    } else {
      if (window.WordsPage) WordsPage.showToast('Дверь раздела отворилась! Готовим Этап 3 — Жуткий Коридор...', true);
    }
  },

  renderVestibule(root) {
    const isKo = this.lang === 'ko';
    const doors = [
      { id: 'repeat', title: 'Повторение', sub: 'Группы по 11 слов', left: 10 },
      { id: 'categories', title: 'Категории', sub: 'Тематические залы', left: 26 },
      { id: 'alphabet', title: isKo ? 'Хангыль' : 'Алфавит', sub: 'Чтение и звуки', left: 42 },
      { id: 'numbers', title: 'Числа', sub: 'Счёт по 11', left: 58 },
      { id: 'custom', title: 'Личные', sub: 'Свои карточки', left: 74 }
    ];

    const doorsHtml = doors.map(d => {
      return `<div onclick="VoicePage.selectMode('${d.id}')"
        onmouseenter="this.style.borderColor='#ef4444'; this.style.boxShadow='0 0 26px rgba(220,38,38,0.55), inset 0 0 18px rgba(220,38,38,0.28)';"
        onmouseleave="this.style.borderColor='rgba(220,38,38,0.45)'; this.style.boxShadow='0 0 14px rgba(0,0,0,0.75)';"
        style="position:absolute; left:${d.left}%; bottom:12%; transform:translateX(-50%); width:124px; height:215px; background:linear-gradient(180deg, rgba(24,18,22,0.92), rgba(10,12,16,0.96)); border:1px solid rgba(220,38,38,0.45); box-shadow:0 0 14px rgba(0,0,0,0.75); cursor:pointer; z-index:10; display:flex; flex-direction:column; justify-content:space-between; padding:12px 8px; text-align:center; transition:all 0.22s ease;">
        <div style="border:1px solid rgba(255,255,255,0.08); padding:6px 4px; background:rgba(220,38,38,0.08);">
          <div style="font-size:0.78rem; font-weight:800; color:#fff; text-transform:uppercase; letter-spacing:0.6px;">${d.title}</div>
          <div style="font-size:0.65rem; color:#fca5a5; margin-top:2px;">${d.sub}</div>
        </div>
        <div style="width:10px; height:10px; border-radius:50%; background:#f59e0b; box-shadow:0 0 10px #f59e0b; align-self:flex-end; margin-right:8px;"></div>
        <div style="font-size:0.66rem; font-weight:700; color:#9ca3af; letter-spacing:0.8px;">ОТКРЫТО</div>
      </div>`;
    }).join('');

    root.innerHTML = `<div style="width:100%; max-width:1440px; margin:0 auto;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:12px; padding:12px 18px; background:rgba(12,14,20,0.92); backdrop-filter:blur(12px); border:1px solid rgba(220,38,38,0.45); border-radius:0;">
        <div>
          <div style="font-size:0.7rem; text-transform:uppercase; letter-spacing:1.3px; color:#f87171; font-weight:700;">ВЕСТИБЮЛЬ ОСОБНЯКА · 1-Й ЭТАЖ</div>
          <h2 style="font-size:1.18rem; margin:2px 0 0 0; letter-spacing:0.5px;">ВЫБЕРИТЕ ДВЕРЬ РАЗДЕЛА</h2>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="lt-btn-secondary" style="padding:7px 14px; border-radius:0;" onclick="VoicePage.render(document.getElementById('appRoot'), { scene: 'castle' })">← К вратам замка</button>
          <button class="lt-btn-secondary" style="padding:7px 14px; border-radius:0;" onclick="Router.go('\\/courses\\/', { lang: '${this.lang}' })">К курсу</button>
        </div>
      </div>
      <div id="ltVestibuleStage" style="position:relative; width:100%; height:680px; background:#06090d; border:1px solid rgba(220,38,38,0.45); overflow:hidden;">
        <canvas id="ltVestibuleCanvas" style="position:absolute; inset:0; width:100%; height:100%; display:block;"></canvas>
        <div onclick="if(window.WordsPage) WordsPage.showToast('🔒 Второй этаж запечатан до следующего обновления!', false);"
          style="position:absolute; right:7%; top:11%; width:190px; height:150px; background:rgba(10,12,18,0.88); border:1px solid rgba(148,163,184,0.3); z-index:10; cursor:not-allowed; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:10px; text-align:center;">
          <div style="font-size:1.3rem; margin-bottom:4px;">⛓️🔒⛓️</div>
          <div style="font-size:0.72rem; font-weight:800; color:#94a3b8; text-transform:uppercase; letter-spacing:0.7px;">2-й Этаж</div>
          <div style="font-size:0.65rem; color:#64748b; margin-top:3px;">Откроется в следующих обновлениях</div>
        </div>
        ${doorsHtml}
      </div>
    </div>`;

    this.initVestibuleEngine();
  },
  buildVestibuleBackdrop(w, h) {
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const c = off.getContext('2d');

    const wall = c.createLinearGradient(0, 0, 0, h * 0.88);
    wall.addColorStop(0, '#070b10');
    wall.addColorStop(0.5, '#0f1922');
    wall.addColorStop(1, '#090e14');
    c.fillStyle = wall;
    c.fillRect(0, 0, w, h);

    c.strokeStyle = 'rgba(0, 0, 0, 0.42)';
    c.lineWidth = 2;
    for (let x = 0; x < w; x += 38) {
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h * 0.88); c.stroke();
    }

    const wx = w * 0.22, wy = h * 0.12, ww = 110, wh = 210;
    const winGlow = c.createRadialGradient(wx + ww / 2, wy + wh / 2, 10, wx + ww / 2, wy + wh / 2, 230);
    winGlow.addColorStop(0, 'rgba(103, 232, 249, 0.36)');
    winGlow.addColorStop(0.5, 'rgba(34, 211, 238, 0.12)');
    winGlow.addColorStop(1, 'rgba(6, 12, 18, 0)');
    c.fillStyle = winGlow;
    c.fillRect(0, 0, w * 0.6, h * 0.7);

    c.fillStyle = '#164e63';
    c.beginPath();
    c.moveTo(wx, wy + wh);
    c.lineTo(wx, wy + 45);
    c.quadraticCurveTo(wx, wy, wx + ww / 2, wy);
    c.quadraticCurveTo(wx + ww, wy, wx + ww, wy + 45);
    c.lineTo(wx + ww, wy + wh);
    c.closePath();
    c.fill();
    c.strokeStyle = '#070b10';
    c.lineWidth = 4;
    c.stroke();

    c.fillStyle = 'rgba(103, 232, 249, 0.08)';
    c.beginPath();
    c.moveTo(wx, wy + wh);
    c.lineTo(wx + ww, wy + wh);
    c.lineTo(wx + ww + 160, h * 0.92);
    c.lineTo(wx - 40, h * 0.92);
    c.closePath();
    c.fill();

    const floor = c.createLinearGradient(0, h * 0.86, 0, h);
    floor.addColorStop(0, '#070a0f');
    floor.addColorStop(1, '#11161f');
    c.fillStyle = floor;
    c.fillRect(0, h * 0.86, w, h * 0.14);

    c.fillStyle = '#0a0d13';
    c.fillRect(w * 0.66, h * 0.34, w * 0.34, 14);
    for (let b = w * 0.68; b < w; b += 22) {
      c.fillRect(b, h * 0.25, 4, h * 0.09);
    }
    c.fillRect(w * 0.66, h * 0.24, w * 0.34, 6);

    for (let st = 0; st < 14; st++) {
      const sx = w * 0.96 - st * 18;
      const sy = h * 0.86 - st * 25;
      c.fillStyle = st % 2 === 0 ? '#111722' : '#0b0f17';
      c.fillRect(sx - 110, sy, 130, 26);
      c.strokeStyle = 'rgba(148, 163, 184, 0.15)';
      c.lineWidth = 1;
      c.strokeRect(sx - 110, sy, 130, 26);
    }

    c.strokeStyle = '#1e293b';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(w * 0.85, h * 0.86);
    c.lineTo(w * 0.67, h * 0.34);
    c.stroke();

    return off;
  },

  initVestibuleEngine() {
    const stage = document.getElementById('ltVestibuleStage');
    const canvas = document.getElementById('ltVestibuleCanvas');
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    const w = (canvas.width = stage.clientWidth);
    const h = (canvas.height = stage.clientHeight);
    const backdrop = this.buildVestibuleBackdrop(w + 30, h + 20);

    const mist = Array.from({ length: 16 }, (_, i) => ({
      x: (w / 8) * i,
      y: h * (0.72 + (i % 4) * 0.05),
      rx: 170 + Math.random() * 150,
      ry: 24 + Math.random() * 18,
      speed: (0.22 + Math.random() * 0.25) * (i % 2 === 0 ? 1 : -1),
      alpha: 0.08 + Math.random() * 0.08
    }));

    const dust = Array.from({ length: 36 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h * 0.85,
      r: 1 + Math.random() * 1.6,
      vx: (Math.random() - 0.5) * 0.2,
      vy: -0.08 - Math.random() * 0.2,
      alpha: 0.2 + Math.random() * 0.5
    }));

    stage.onmousemove = (e) => {
      const rect = stage.getBoundingClientRect();
      this.mouse.targetX = (e.clientX - rect.left) / rect.width - 0.5;
      this.mouse.targetY = (e.clientY - rect.top) / rect.height - 0.5;
    };

    let tick = 0;
    const loop = () => {
      if (!document.getElementById('ltVestibuleCanvas')) return;
      tick += 0.02;
      this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.07;
      this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.07;

      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(backdrop, -15 - this.mouse.x * 14, -10 - this.mouse.y * 8);

      dust.forEach(p => {
        p.x += p.vx + Math.sin(tick + p.y * 0.01) * 0.15;
        p.y += p.vy;
        if (p.y < 10) { p.y = h * 0.85; p.x = Math.random() * w; }
        ctx.fillStyle = `rgba(165, 243, 252, ${p.alpha})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      });

      mist.forEach(f => {
        f.x += f.speed;
        if (f.x - f.rx > w) f.x = -f.rx;
        if (f.x + f.rx < 0) f.x = w + f.rx;
        const fg = ctx.createRadialGradient(f.x, f.y, 10, f.x, f.y, f.rx);
        fg.addColorStop(0, `rgba(103, 232, 249, ${f.alpha})`);
        fg.addColorStop(1, 'rgba(6, 12, 18, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.ellipse(f.x, f.y, f.rx, f.ry, 0, 0, Math.PI * 2); ctx.fill();
      });

      this.animFrameId = requestAnimationFrame(loop);
    };
    this.animFrameId = requestAnimationFrame(loop);
  }
};
