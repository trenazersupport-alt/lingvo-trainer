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
      if (window.WordsPage) WordsPage.showToast('Дверь раздела отворилась!', true);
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
        onmouseenter="this.querySelector('.lt-door-leaf').style.transform='perspective(600px) rotateY(-28deg)'; this.querySelector('.lt-door-glow').style.opacity='1';"
        onmouseleave="this.querySelector('.lt-door-leaf').style.transform='perspective(600px) rotateY(0deg)'; this.querySelector('.lt-door-glow').style.opacity='0.18';"
        style="position:absolute; left:${d.left}%; bottom:11%; transform:translateX(-50%); width:128px; height:236px; background:#030407; border:3px solid #1e242d; box-shadow:0 14px 32px rgba(0,0,0,0.95), inset 0 0 25px rgba(220,38,38,0.45); cursor:pointer; z-index:10; overflow:hidden;">
        <div class="lt-door-glow" style="position:absolute; inset:0; background:radial-gradient(circle at 80% 50%, rgba(220,38,38,0.75), rgba(127,29,29,0.2) 60%, transparent 85%); opacity:0.18; transition:opacity 0.3s ease; pointer-events:none;"></div>
        <div class="lt-door-leaf" style="position:relative; width:100%; height:100%; transform-origin:left center; transition:transform 0.35s cubic-bezier(0.22, 1, 0.36, 1); background:linear-gradient(180deg, #1f1412 0%, #120b0a 52%, #080505 100%); border-right:2px solid #78350f; display:flex; flex-direction:column; justify-content:space-between; padding:10px 8px; text-align:center;">
          <div style="position:absolute; left:0; top:26px; width:18px; height:6px; background:#090b10; border:1px solid #475569;"></div>
          <div style="position:absolute; left:0; bottom:32px; width:18px; height:6px; background:#090b10; border:1px solid #475569;"></div>
          <div style="border:1px solid rgba(220,38,38,0.4); padding:6px 4px; background:rgba(10,12,18,0.9); box-shadow:0 2px 10px rgba(0,0,0,0.8);">
            <div style="font-size:0.76rem; font-weight:800; color:#f8fafc; text-transform:uppercase; letter-spacing:0.6px;">${d.title}</div>
            <div style="font-size:0.62rem; color:#fca5a5; margin-top:2px;">${d.sub}</div>
          </div>
          <div style="flex:1; margin:8px 5px; border:1px solid rgba(146,64,14,0.45); background:repeating-linear-gradient(90deg, rgba(0,0,0,0.3) 0px, rgba(0,0,0,0.3) 2px, transparent 2px, transparent 13px); display:flex; align-items:center; justify-content:flex-end; padding-right:6px;">
            <div style="width:11px; height:11px; border-radius:50%; background:radial-gradient(circle, #fef08a, #b45309); box-shadow:0 0 12px #f59e0b;"></div>
          </div>
          <div style="font-size:0.62rem; font-weight:800; color:#f87171; letter-spacing:1.1px; background:rgba(0,0,0,0.72); padding:3px 0; border-top:1px solid rgba(220,38,38,0.3);">ОТКРЫТЬ</div>
        </div>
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
      <div id="ltVestibuleStage" style="position:relative; width:100%; height:680px; background:#040609; border:1px solid rgba(220,38,38,0.45); overflow:hidden;">
        <canvas id="ltVestibuleCanvas" style="position:absolute; inset:0; width:100%; height:100%; display:block;"></canvas>
        <div onclick="if(window.WordsPage) WordsPage.showToast('🔒 Второй этаж запечатан до следующего обновления!', false);"
          style="position:absolute; right:6%; top:8.5%; width:188px; height:162px; background:linear-gradient(180deg, #151218, #070609); border:2px solid rgba(100,116,139,0.45); box-shadow:0 14px 34px rgba(0,0,0,0.95); z-index:10; cursor:not-allowed; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:10px; text-align:center;">
          <div style="position:absolute; inset:0; background:repeating-linear-gradient(24deg, transparent, transparent 17px, rgba(148,163,184,0.16) 18px, rgba(148,163,184,0.16) 21px), repeating-linear-gradient(-24deg, transparent, transparent 17px, rgba(148,163,184,0.16) 18px, rgba(148,163,184,0.16) 21px); pointer-events:none;"></div>
          <div style="font-size:1.35rem; margin-bottom:4px; position:relative; z-index:2;">🔒</div>
          <div style="font-size:0.74rem; font-weight:800; color:#cbd5e1; text-transform:uppercase; letter-spacing:0.8px; position:relative; z-index:2;">2-й Этаж</div>
          <div style="font-size:0.64rem; color:#94a3b8; margin-top:4px; position:relative; z-index:2;">Откроется в следующих обновлениях</div>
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

    const wall = c.createRadialGradient(w * 0.44, h * 0.36, 40, w * 0.5, h * 0.5, w * 0.78);
    wall.addColorStop(0, '#182229');
    wall.addColorStop(0.52, '#0b1016');
    wall.addColorStop(1, '#030508');
    c.fillStyle = wall;
    c.fillRect(0, 0, w, h);

    c.strokeStyle = '#040609';
    c.lineWidth = 14;
    c.beginPath();
    c.moveTo(0, h * 0.22); c.quadraticCurveTo(w * 0.5, -h * 0.06, w, h * 0.22);
    c.moveTo(w * 0.14, 0); c.quadraticCurveTo(w * 0.5, h * 0.18, w * 0.86, 0);
    c.stroke();

    c.fillStyle = '#080b10';
    c.fillRect(0, h * 0.52, w, h * 0.36);
    for (let x = 10; x < w; x += 54) {
      c.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      c.lineWidth = 1.5;
      c.strokeRect(x, h * 0.54, 42, h * 0.31);
      c.strokeStyle = 'rgba(0, 0, 0, 0.8)';
      c.strokeRect(x + 3, h * 0.54 + 3, 36, h * 0.31 - 6);
    }

    const drawPortrait = (px, py, pw, ph) => {
      c.fillStyle = '#1c140d';
      c.fillRect(px - 5, py - 5, pw + 10, ph + 10);
      c.strokeStyle = '#78350f';
      c.lineWidth = 2;
      c.strokeRect(px - 5, py - 5, pw + 10, ph + 10);
      c.fillStyle = '#090b10';
      c.fillRect(px, py, pw, ph);
      c.fillStyle = '#141820';
      c.beginPath();
      c.arc(px + pw / 2, py + ph * 0.38, pw * 0.2, 0, Math.PI * 2);
      c.moveTo(px + pw * 0.2, py + ph);
      c.quadraticCurveTo(px + pw / 2, py + ph * 0.52, px + pw * 0.8, py + ph);
      c.fill();
    };
    drawPortrait(w * 0.34, h * 0.17, 56, 76);
    drawPortrait(w * 0.56, h * 0.17, 56, 76);

    const wx = w * 0.18, wy = h * 0.08, ww = 132, wh = 242;
    const winAura = c.createRadialGradient(wx + ww / 2, wy + wh / 2, 12, wx + ww / 2, wy + wh / 2, 275);
    winAura.addColorStop(0, 'rgba(103, 232, 249, 0.32)');
    winAura.addColorStop(0.55, 'rgba(22, 78, 99, 0.14)');
    winAura.addColorStop(1, 'rgba(4, 6, 9, 0)');
    c.fillStyle = winAura;
    c.fillRect(0, 0, w * 0.65, h * 0.82);

    c.save();
    c.beginPath();
    c.moveTo(wx, wy + wh); c.lineTo(wx, wy + 58);
    c.quadraticCurveTo(wx, wy, wx + ww / 2, wy - 12);
    c.quadraticCurveTo(wx + ww, wy, wx + ww, wy + 58);
    c.lineTo(wx + ww, wy + wh);
    c.closePath();
    const glassG = c.createLinearGradient(wx, wy, wx, wy + wh);
    glassG.addColorStop(0, '#0c2d3a');
    glassG.addColorStop(0.5, '#155e75');
    glassG.addColorStop(1, '#081c24');
    c.fillStyle = glassG;
    c.fill();
    c.clip();

    c.fillStyle = 'rgba(224, 242, 254, 0.82)';
    c.beginPath(); c.arc(wx + ww * 0.68, wy + 52, 19, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#030608';
    c.lineWidth = 4.5;
    c.beginPath();
    c.moveTo(wx - 10, wy + 135); c.quadraticCurveTo(wx + 48, wy + 96, wx + 98, wy + 58);
    c.moveTo(wx + 42, wy + 102); c.lineTo(wx + 78, wy + 128);
    c.stroke();

    c.strokeStyle = '#04070a';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(wx + ww / 2, wy - 12); c.lineTo(wx + ww / 2, wy + wh);
    c.moveTo(wx + ww * 0.26, wy + 25); c.lineTo(wx + ww * 0.26, wy + wh);
    c.moveTo(wx + ww * 0.74, wy + 25); c.lineTo(wx + ww * 0.74, wy + wh);
    for (let bar = 55; bar < wh; bar += 45) {
      c.moveTo(wx, wy + bar); c.lineTo(wx + ww, wy + bar);
    }
    c.stroke();
    c.restore();

    c.fillStyle = 'rgba(103, 232, 249, 0.07)';
    c.beginPath();
    c.moveTo(wx, wy + wh); c.lineTo(wx + ww, wy + wh);
    c.lineTo(wx + ww + 190, h * 0.96); c.lineTo(wx - 50, h * 0.96);
    c.closePath();
    c.fill();

    [0.015, 0.985].forEach(rx => {
      const cx = w * rx;
      const cg = c.createLinearGradient(cx - 26, 0, cx + 26, 0);
      cg.addColorStop(0, '#040609');
      cg.addColorStop(0.5, '#141a23');
      cg.addColorStop(1, '#040609');
      c.fillStyle = cg;
      c.fillRect(cx - 26, 0, 52, h * 0.89);
    });

    const floor = c.createLinearGradient(0, h * 0.88, 0, h);
    floor.addColorStop(0, '#05070b');
    floor.addColorStop(1, '#131822');
    c.fillStyle = floor;
    c.fillRect(0, h * 0.88, w, h * 0.12);

    c.strokeStyle = 'rgba(0, 0, 0, 0.65)';
    c.lineWidth = 1.5;
    for (let px = -w * 0.35; px < w * 1.35; px += 44) {
      c.beginPath();
      c.moveTo(w * 0.5 + (px - w * 0.5) * 0.7, h * 0.88);
      c.lineTo(px, h);
      c.stroke();
    }

    c.fillStyle = '#07090e';
    c.fillRect(w * 0.65, h * 0.32, w * 0.35, 16);
    for (let b = w * 0.67; b < w; b += 20) {
      c.fillRect(b, h * 0.22, 5, h * 0.1);
    }
    c.fillRect(w * 0.65, h * 0.21, w * 0.35, 7);

    for (let st = 0; st < 15; st++) {
      const sx = w * 0.96 - st * 18;
      const sy = h * 0.88 - st * 24;
      c.fillStyle = st % 2 === 0 ? '#11161f' : '#090c12';
      c.fillRect(sx - 125, sy, 145, 25);
      c.strokeStyle = 'rgba(220, 38, 38, 0.16)';
      c.lineWidth = 1;
      c.strokeRect(sx - 125, sy, 145, 25);
    }

    c.strokeStyle = '#1e293b';
    c.lineWidth = 5;
    c.beginPath(); c.moveTo(w * 0.84, h * 0.88); c.lineTo(w * 0.66, h * 0.32); c.stroke();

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

    const mist = Array.from({ length: 18 }, (_, i) => ({
      x: (w / 9) * i, y: h * (0.75 + (i % 4) * 0.05),
      rx: 185 + Math.random() * 150, ry: 24 + Math.random() * 18,
      speed: (0.22 + Math.random() * 0.25) * (i % 2 === 0 ? 1 : -1), alpha: 0.09 + Math.random() * 0.08
    }));

    const dust = Array.from({ length: 46 }, () => ({
      x: Math.random() * w, y: Math.random() * h * 0.87,
      r: 1 + Math.random() * 1.7, vx: (Math.random() - 0.5) * 0.2,
      vy: -0.08 - Math.random() * 0.2, alpha: 0.2 + Math.random() * 0.55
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
      const px = this.mouse.x * 14;
      const py = this.mouse.y * 8;

      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(backdrop, -15 - px, -10 - py);

      [0.34, 0.56].forEach(rx => {
        const ex = w * rx + 28 - px + this.mouse.x * 6;
        const ey = h * 0.17 + 28 - py + this.mouse.y * 4;
        ctx.fillStyle = 'rgba(220, 38, 38, 0.72)';
        ctx.beginPath(); ctx.arc(ex - 4, ey, 1.4, 0, Math.PI * 2); ctx.arc(ex + 4, ey, 1.4, 0, Math.PI * 2); ctx.fill();
      });

      [0.032, 0.968].forEach((rx, idx) => {
        const fx = w * rx - px * 1.1;
        const fy = h * 0.42 - py;
        const fl = 0.8 + 0.2 * Math.sin(tick * 8 + idx * 2);
        const fg = ctx.createRadialGradient(fx, fy, 2, fx, fy, 68 * fl);
        fg.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
        fg.addColorStop(0.35, 'rgba(220, 38, 38, 0.35)');
        fg.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.arc(fx, fy, 68 * fl, 0, Math.PI * 2); ctx.fill();
      });

      const lx = w * 0.48 - px * 0.8;
      const ly = 95 + Math.sin(tick * 1.2) * 4;
      ctx.strokeStyle = '#090b10';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, ly); ctx.moveTo(lx - 58, ly); ctx.lineTo(lx + 58, ly); ctx.stroke();
      [-52, -26, 0, 26, 52].forEach((cx, idx) => {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(lx + cx - 2.5, ly - 14, 5, 14);
        const fl = 0.75 + 0.25 * Math.sin(tick * 7 + idx * 1.7);
        const cg = ctx.createRadialGradient(lx + cx, ly - 18, 1, lx + cx, ly - 18, 28 * fl);
        cg.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
        cg.addColorStop(0.45, 'rgba(245, 158, 11, 0.38)');
        cg.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.arc(lx + cx, ly - 18, 28 * fl, 0, Math.PI * 2); ctx.fill();
      });

      const gx = w * 0.77 - px + Math.sin(tick * 0.9) * 14;
      const gy = h * 0.56 + Math.cos(tick * 1.3) * 10;
      const gg = ctx.createLinearGradient(gx, gy - 35, gx, gy + 55);
      gg.addColorStop(0, 'rgba(203, 213, 225, 0.3)');
      gg.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.moveTo(gx, gy - 35);
      ctx.quadraticCurveTo(gx - 24, gy + 5, gx - 18, gy + 50);
      ctx.quadraticCurveTo(gx, gy + 38, gx + 18, gy + 52);
      ctx.quadraticCurveTo(gx + 24, gy + 5, gx, gy - 35);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(gx - 5, gy - 16, 2, 0, Math.PI * 2); ctx.arc(gx + 5, gy - 16, 2, 0, Math.PI * 2); ctx.fill();

      dust.forEach(p => {
        p.x += p.vx + Math.sin(tick + p.y * 0.01) * 0.15;
        p.y += p.vy;
        if (p.y < 10) { p.y = h * 0.87; p.x = Math.random() * w; }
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
  ,
  chunkBy11(arr) {
    const res = [];
    for (let i = 0; i < arr.length; i += 11) {
      res.push(arr.slice(i, i + 11));
    }
    return res;
  },

  getCategoryList() {
    const db = window.WordsDataBase?.[this.lang] || window.WordsDataBase?.ko || {};
    const rawCats = Array.isArray(db.categories) ? db.categories : Object.values(db.categories || {});
    return rawCats.map(c => ({ id: c.id || c.key || c.name, title: c.title || c.name || c.id }));
  },

  buildGroupsForCurrentMode() {
    const allDict = [];
    const db = window.WordsDataBase?.[this.lang] || {};
    const wordsSource = Array.isArray(db.words) ? db.words : Object.values(db.words || {}).flat();
    wordsSource.forEach(w => { if (w && w.word) allDict.push(w); });

    let pool = [];
    if (this.mode === 'repeat') {
      const ghostStore = JSON.parse(localStorage.getItem('lt_ghost_words') || '{"today":[],"mistakes":{}}');
      const ghostList = [...(ghostStore.today || []), ...Object.values(ghostStore.mistakes || {})].filter(x => !x.lang || x.lang === this.lang);
      const repSet = new Set(this.userData.repeat || []);
      const lrnSet = new Set(this.userData.learned || []);
      const map = new Map();

      ghostList.forEach(g => map.set(g.word, { id: g.id || g.word, prompt: g.mean || g.tr || g.word, target: g.word, tr: g.tr || '', hint: g.exTr || '' }));
      allDict.forEach(w => {
        if ((repSet.has(w.id) || repSet.has(w.word) || lrnSet.has(w.id) || lrnSet.has(w.word)) && !map.has(w.word)) {
          map.set(w.word, { id: w.id || w.word, prompt: w.mean, target: w.word, tr: w.tr || '', hint: w.ex || '' });
        }
      });
      if (map.size === 0) {
        allDict.slice(0, 33).forEach(w => map.set(w.word, { id: w.id || w.word, prompt: w.mean, target: w.word, tr: w.tr || '', hint: w.ex || '' }));
      }
      pool = Array.from(map.values()).sort((a, b) => (this.priorityIds.has(b.id) ? 1 : 0) - (this.priorityIds.has(a.id) ? 1 : 0));
    } else if (this.mode === 'categories') {
      const cats = this.getCategoryList();
      if (!this.selectedCat && cats.length) this.selectedCat = cats[0].id;
      pool = allDict.filter(w => !this.selectedCat || w.cat === this.selectedCat).map(w => ({
        id: w.id || w.word, prompt: w.mean, target: w.word, tr: w.tr || '', hint: w.ex || ''
      }));
    } else if (this.mode === 'alphabet') {
      const arr = window.VoiceDataBase?.alphabet?.[this.lang] || [];
      pool = arr.map((item, i) => ({
        id: 'alpha_' + i, prompt: item.name || item.tr || item.char, target: item.char, tr: item.tr || '', hint: item.hint || '', isLetter: true
      }));
    } else if (this.mode === 'numbers') {
      if (this.lang === 'ko' && !this.numSystem) this.numSystem = 'koNative';
      if (this.lang !== 'ko') this.numSystem = 'enNum';
      const arr = window.VoiceDataBase?.numbers?.[this.numSystem] || [];
      pool = arr.map((item, i) => ({
        id: 'num_' + this.numSystem + '_' + i, prompt: String(item.num) + (item.hint ? ' (' + item.hint + ')' : ''), target: item.word, tr: item.tr || '', hint: item.hint || ''
      }));
    } else if (this.mode === 'custom') {
      pool = (this.userData.customVoice || []).map((c, i) => ({
        id: c.id || ('cust_' + i), prompt: c.prompt, target: c.target, tr: c.tr || '', hint: c.hint || ''
      }));
    }

    return this.chunkBy11(pool);
  },

  openCorridorDoor(groupIdx, isUnlocked) {
    if (!isUnlocked) {
      if (window.WordsPage) WordsPage.showToast('🔒 Эта дверь заперта! Сначала пройдите предыдущую группу из 11 слов.', false);
      return;
    }
    this.activeGroupIdx = groupIdx;
    if (typeof this.renderRoom === 'function') {
      this.scene = 'room';
      const r = document.getElementById('appRoot');
      if (r) this.render(r);
    } else {
      if (window.WordsPage) WordsPage.showToast('Дверь №' + (groupIdx + 1) + ' открыта! Готовим Этап 4 — Комнату с Призраком...', true);
    }
  },

      renderCorridor(root) {
    const groups = this.buildGroupsForCurrentMode();
    const modeNames = { repeat: 'Повторение', categories: 'Категории', alphabet: 'Фонетика и буквы', numbers: 'Числа', custom: 'Личные карточки' };
    const keyPrefix = `${this.lang}_${this.mode}_${this.selectedCat || this.numSystem || 'main'}_`;

    let unlockedLimit = 1;
    for (let i = 0; i < groups.length - 1; i++) {
      const clears = Number(localStorage.getItem('lt_voice_clears_' + keyPrefix + i) || 0);
      if (clears >= 1) unlockedLimit++;
      else break;
    }

    let subBarHtml = '';
    if (this.mode === 'categories') {
      const cats = this.getCategoryList();
      subBarHtml = `<div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:10px;">${cats.map(c => {
        const act = c.id === this.selectedCat;
        return `<button type="button" onclick="VoicePage.render(document.getElementById('appRoot'), { scene:'corridor', cat:'${c.id}' })" style="padding:5px 11px; border-radius:0; font-size:0.74rem; font-weight:700; cursor:pointer; border:1px solid ${act ? '#dc2626' : 'rgba(255,255,255,0.15)'}; background:${act ? 'rgba(220,38,38,0.28)' : 'rgba(12,14,20,0.88)'}; color:${act ? '#fff' : '#9ca3af'};">${c.title}</button>`;
      }).join('')}</div>`;
    } else if (this.mode === 'numbers' && this.lang === 'ko') {
      subBarHtml = `<div style="display:flex; gap:8px; margin-bottom:10px;">
        <button type="button" onclick="VoicePage.render(document.getElementById('appRoot'), { scene:'corridor', numSystem:'koNative' })" style="padding:5px 12px; border-radius:0; font-size:0.75rem; font-weight:700; cursor:pointer; border:1px solid ${this.numSystem === 'koNative' ? '#dc2626' : 'rgba(255,255,255,0.15)'}; background:${this.numSystem === 'koNative' ? 'rgba(220,38,38,0.28)' : 'rgba(12,14,20,0.88)'}; color:#fff;">Исконно-корейские (하나, 둘...)</button>
        <button type="button" onclick="VoicePage.render(document.getElementById('appRoot'), { scene:'corridor', numSystem:'koSino' })" style="padding:5px 12px; border-radius:0; font-size:0.75rem; font-weight:700; cursor:pointer; border:1px solid ${this.numSystem === 'koSino' ? '#dc2626' : 'rgba(255,255,255,0.15)'}; background:${this.numSystem === 'koSino' ? 'rgba(220,38,38,0.28)' : 'rgba(12,14,20,0.88)'}; color:#fff;">Китайско-корейские (일, 이...)</button>
      </div>`;
    }

    const doorSpots = [
      { left: 10, bottom: 11.5, scale: 1.12, skew: -21 },
      { left: 90, bottom: 11.5, scale: 1.12, skew: 21 },
      { left: 25, bottom: 25.5, scale: 0.78, skew: -18 },
      { left: 75, bottom: 25.5, scale: 0.78, skew: 18 },
      { left: 35, bottom: 34.5, scale: 0.56, skew: -15 },
      { left: 65, bottom: 34.5, scale: 0.56, skew: 15 },
      { left: 42, bottom: 40.5, scale: 0.42, skew: -12 },
      { left: 58, bottom: 40.5, scale: 0.42, skew: 12 }
    ];

    const corridorDoorsHtml = groups.slice(0, doorSpots.length).map((grp, idx) => {
      const sp = doorSpots[idx];
      const isUnlocked = idx < unlockedLimit;
      const clears = Number(localStorage.getItem('lt_voice_clears_' + keyPrefix + idx) || 0);
      const hasPriority = grp.some(w => this.priorityIds.has(w.id));
      const borderCol = !isUnlocked ? '#334155' : (clears >= 3 ? '#10b981' : '#dc2626');

      return `<div onclick="VoicePage.openCorridorDoor(${idx}, ${isUnlocked})"
        onmouseenter="if(${isUnlocked}) this.style.filter='brightness(1.25)';"
        onmouseleave="this.style.filter='brightness(1)';"
        style="position:absolute; left:${sp.left}%; bottom:${sp.bottom}%; transform:translateX(-50%) scale(${sp.scale}) skewY(${sp.skew}deg); transform-origin:bottom center; width:126px; height:282px; background:linear-gradient(180deg, #241614 0%, #120b0a 60%, #070404 100%); border:3px solid ${borderCol}; box-shadow:0 16px 35px rgba(0,0,0,0.95), 0 0 ${isUnlocked ? '28px' : '0px'} ${borderCol}88, inset 0 0 22px rgba(0,0,0,0.9); cursor:${isUnlocked ? 'pointer' : 'not-allowed'}; z-index:${20 - idx}; display:flex; flex-direction:column; justify-content:space-between; padding:10px 8px; text-align:center; transition:filter 0.2s ease;">
        ${!isUnlocked ? '<div style="position:absolute; inset:0; background:repeating-linear-gradient(25deg, rgba(4,6,10,0.84), rgba(4,6,10,0.84) 14px, rgba(71,85,105,0.28) 15px, rgba(71,85,105,0.28) 18px); display:flex; align-items:center; justify-content:center; font-size:1.7rem; z-index:4;">🔒</div>' : ''}
        <div style="background:rgba(10,12,18,0.94); border:1px solid ${borderCol}; padding:6px 4px;">
          <div style="font-size:0.82rem; font-weight:900; color:#fff; letter-spacing:0.6px;">ДВЕРЬ №${idx + 1}</div>
          <div style="font-size:0.66rem; color:#fca5a5; margin-top:2px;">${grp.length} слов · ${Math.min(3, clears)}/3</div>
        </div>
        <div style="flex:1; margin:8px 4px; border:1px solid rgba(146,64,14,0.45); background:rgba(0,0,0,0.4); display:flex; flex-direction:column; align-items:center; justify-content:center; padding:4px;">
          <div style="font-size:0.66rem; color:${hasPriority ? '#f87171' : '#cbd5e1'}; font-weight:700;">
            ${hasPriority ? '⚠ Сложные слова' : (clears >= 3 ? '✦ Запечатано' : 'От простого к сложному')}
          </div>
        </div>
        <div style="font-size:0.66rem; font-weight:800; color:${isUnlocked ? '#fde047' : '#64748b'}; background:rgba(0,0,0,0.82); padding:5px 0; border-top:1px solid ${borderCol};">
          ${isUnlocked ? 'ВОЙТИ В КОМНАТУ' : 'ЗАПЕРТО'}
        </div>
        ${isUnlocked ? `<div style="position:absolute; left:2px; right:2px; bottom:-7px; height:7px; background:${borderCol}; filter:blur(4px); opacity:0.9;"></div>` : ''}
      </div>`;
    }).join('');

    root.innerHTML = `<div style="width:100%; max-width:1440px; margin:0 auto;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:10px; padding:12px 18px; background:rgba(12,14,20,0.92); backdrop-filter:blur(12px); border:1px solid rgba(220,38,38,0.45); border-radius:0;">
        <div>
          <div style="font-size:0.7rem; text-transform:uppercase; letter-spacing:1.3px; color:#f87171; font-weight:700;">ЖУТКИЙ КОРИДОР · ${modeNames[this.mode] || 'ЗАЛ'}</div>
          <h2 style="font-size:1.18rem; margin:2px 0 0 0; letter-spacing:0.5px;">ОТКРЫТО ДВЕРЕЙ: ${unlockedLimit} ИЗ ${Math.max(1, groups.length)} (ПО 11 СЛОВ)</h2>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="lt-btn-secondary" style="padding:7px 14px; border-radius:0;" onclick="VoicePage.render(document.getElementById('appRoot'), { scene: 'vestibule' })">← В вестибюль</button>
        </div>
      </div>
      ${subBarHtml}
      <div id="ltCorridorStage" style="position:relative; width:100%; height:680px; background:#070a0f; border:1px solid rgba(220,38,38,0.45); overflow:hidden;">
        <canvas id="ltCorridorCanvas" style="position:absolute; inset:0; width:100%; height:100%; display:block;"></canvas>
        <div id="ltCorridorDoorsLayer" style="position:absolute; inset:0; z-index:10;"></div>
      </div>
    </div>`;

    const layer = document.getElementById('ltCorridorDoorsLayer');
    if (layer) {
      layer.innerHTML = groups.length === 0
        ? '<div style="position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); background:rgba(12,14,20,0.92); border:1px solid #dc2626; padding:22px; color:#e5e7eb; text-align:center;">В этом разделе пока нет слов. Добавьте карточки или изучите слова в Базе!</div>'
        : corridorDoorsHtml;
    }
    this.initCorridorEngine();
  },
  initCorridorEngine() {
    const stage = document.getElementById('ltCorridorStage');
    const canvas = document.getElementById('ltCorridorCanvas');
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    const w = (canvas.width = stage.clientWidth);
    const h = (canvas.height = stage.clientHeight);

    const mist = Array.from({ length: 14 }, (_, i) => ({
      x: (w / 7) * i, y: h * (0.66 + (i % 4) * 0.07),
      rx: 175 + Math.random() * 145, ry: 20 + Math.random() * 15,
      speed: (0.2 + Math.random() * 0.25) * (i % 2 === 0 ? 1 : -1), alpha: 0.09 + Math.random() * 0.08
    }));

    let tick = 0;
    const loop = () => {
      if (!document.getElementById('ltCorridorCanvas')) return;
      tick += 0.025;
      const vx = w * 0.5, vy = h * 0.46;
      const boxW = 180, boxH = 140;

      // Багрово-бордовые стены (верхний ярус)
      const leftWall = ctx.createLinearGradient(0, 0, vx - boxW / 2, 0);
      leftWall.addColorStop(0, '#2d0c12'); leftWall.addColorStop(0.55, '#17070b'); leftWall.addColorStop(1, '#060305');
      ctx.fillStyle = leftWall;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(vx - boxW / 2, vy - boxH / 2); ctx.lineTo(vx - boxW / 2, vy + boxH / 2); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

      const rightWall = ctx.createLinearGradient(w, 0, vx + boxW / 2, 0);
      rightWall.addColorStop(0, '#2d0c12'); rightWall.addColorStop(0.55, '#17070b'); rightWall.addColorStop(1, '#060305');
      ctx.fillStyle = rightWall;
      ctx.beginPath(); ctx.moveTo(w, 0); ctx.lineTo(vx + boxW / 2, vy - boxH / 2); ctx.lineTo(vx + boxW / 2, vy + boxH / 2); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();

      // Деревянные панели (буазери) на нижней половине стен
      const leftWood = ctx.createLinearGradient(0, h * 0.5, vx - boxW / 2, vy);
      leftWood.addColorStop(0, '#1e140e'); leftWood.addColorStop(0.6, '#110b08'); leftWood.addColorStop(1, '#050302');
      ctx.fillStyle = leftWood;
      ctx.beginPath(); ctx.moveTo(0, h * 0.52); ctx.lineTo(vx - boxW / 2, vy + 4); ctx.lineTo(vx - boxW / 2, vy + boxH / 2); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

      const rightWood = ctx.createLinearGradient(w, h * 0.5, vx + boxW / 2, vy);
      rightWood.addColorStop(0, '#1e140e'); rightWood.addColorStop(0.6, '#110b08'); rightWood.addColorStop(1, '#050302');
      ctx.fillStyle = rightWood;
      ctx.beginPath(); ctx.moveTo(w, h * 0.52); ctx.lineTo(vx + boxW / 2, vy + 4); ctx.lineTo(vx + boxW / 2, vy + boxH / 2); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();

      // Деревянный молдинг (разделитель обоев и панелей)
      ctx.strokeStyle = '#3b261a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.52); ctx.lineTo(vx - boxW / 2, vy + 4);
      ctx.moveTo(w, h * 0.52); ctx.lineTo(vx + boxW / 2, vy + 4);
      ctx.stroke();

      // Филёнки на деревянных панелях и настенные бра в перспективе
      [0.06, 0.16, 0.26, 0.34, 0.40].forEach((p, idx) => {
        const t = p / 0.45;
        const lx = (vx - boxW / 2) * t;
        const rx = w - lx;
        const topY = (vy - boxH / 2) * t;
        const midY = h * 0.52 + (vy + 4 - h * 0.52) * t;
        const botY = h - (h - (vy + boxH / 2)) * t;

        ctx.strokeStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(lx, midY); ctx.lineTo(lx, botY); ctx.moveTo(rx, midY); ctx.lineTo(rx, botY); ctx.stroke();

        // Настенные бра на каждой второй секции
        if (idx % 2 === 1) {
          const lampY = topY + (midY - topY) * 0.52;
          const flicker = (idx === 3 && Math.sin(tick * 15) > 0.72) ? 0.2 : (0.85 + 0.15 * Math.sin(tick * 6 + idx));
          const rad = 75 * (1 - t * 0.6) * flicker;
          [lx + 8 * (1 - t * 0.5), rx - 8 * (1 - t * 0.5)].forEach(bx => {
            const bg = ctx.createRadialGradient(bx, lampY, 2, bx, lampY, rad);
            bg.addColorStop(0, `rgba(254, 240, 138, ${0.9 * flicker})`);
            bg.addColorStop(0.4, `rgba(245, 158, 11, ${0.28 * flicker})`);
            bg.addColorStop(1, 'rgba(20, 8, 10, 0)');
            ctx.fillStyle = bg;
            ctx.beginPath(); ctx.arc(bx, lampY, rad, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(bx - 2, lampY - 5, 4, 8);
          });
        }
      });

      // Фоновые двери в перспективе (по левой и правой стенам)
      [0.24, 0.34, 0.40].forEach(p => {
        const t = p / 0.45;
        const dw = 84 * (1 - t * 0.65);
        const dh = 235 * (1 - t * 0.65);
        const lx = (vx - boxW / 2) * t;
        const rx = w - lx;
        const botY = h - (h - (vy + boxH / 2)) * t;
        ctx.fillStyle = '#090708';
        ctx.strokeStyle = '#291c16';
        ctx.lineWidth = 2;
        ctx.fillRect(lx, botY - dh, dw, dh); ctx.strokeRect(lx, botY - dh, dw, dh);
        ctx.fillRect(rx - dw, botY - dh, dw, dh); ctx.strokeRect(rx - dw, botY - dh, dw, dh);
      });

      // Потолок с балками
      const ceilG = ctx.createLinearGradient(0, 0, 0, vy - boxH / 2);
      ceilG.addColorStop(0, '#120b0e'); ceilG.addColorStop(1, '#040508');
      ctx.fillStyle = ceilG;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(vx + boxW / 2, vy - boxH / 2); ctx.lineTo(vx - boxW / 2, vy - boxH / 2); ctx.closePath(); ctx.fill();

      // Пол с ковровой дорожкой и геометрическим узором
      const floorG = ctx.createLinearGradient(0, vy + boxH / 2, 0, h);
      floorG.addColorStop(0, '#06080c'); floorG.addColorStop(0.5, '#12161e'); floorG.addColorStop(1, '#1b202b');
      ctx.fillStyle = floorG;
      ctx.beginPath(); ctx.moveTo(vx - boxW / 2, vy + boxH / 2); ctx.lineTo(vx + boxW / 2, vy + boxH / 2); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

      ctx.strokeStyle = 'rgba(0, 0, 0, 0.68)';
      ctx.lineWidth = 1.4;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath(); ctx.moveTo(vx + i * 10, vy + boxH / 2); ctx.lineTo(vx + i * 95, h); ctx.stroke();
      }
      [0.54, 0.64, 0.76, 0.90].forEach(fy => {
        ctx.beginPath(); ctx.moveTo(0, h * fy); ctx.lineTo(w, h * fy); ctx.stroke();
      });

      // Паутина в углах
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.16)';
      ctx.lineWidth = 1;
      for (let r = 24; r <= 120; r += 24) {
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI / 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(w, 0, r, Math.PI / 2, Math.PI); ctx.stroke();
      }

      // Готическая арка с лунным светом и призраком в конце коридора
      ctx.fillStyle = '#06080c'; ctx.fillRect(vx - boxW / 2, vy - boxH / 2, boxW, boxH);
      const archG = ctx.createRadialGradient(vx, vy - 6, 6, vx, vy - 6, 85);
      archG.addColorStop(0, 'rgba(186, 230, 253, 0.55)'); archG.addColorStop(0.5, 'rgba(22, 78, 99, 0.25)'); archG.addColorStop(1, 'rgba(6, 8, 12, 0)');
      ctx.fillStyle = archG; ctx.fillRect(vx - 75, vy - 62, 150, 120);

      ctx.fillStyle = '#164e63';
      ctx.beginPath();
      ctx.moveTo(vx - 26, vy + 45); ctx.lineTo(vx - 26, vy - 25);
      ctx.quadraticCurveTo(vx - 26, vy - 50, vx, vy - 54);
      ctx.quadraticCurveTo(vx + 26, vy - 50, vx + 26, vy - 25);
      ctx.lineTo(vx + 26, vy + 45); ctx.closePath(); ctx.fill();

      const gx = vx + Math.sin(tick) * 10;
      const gAlpha = 0.35 + 0.22 * Math.sin(tick * 1.8);
      ctx.fillStyle = `rgba(226, 232, 240, ${gAlpha})`;
      ctx.beginPath(); ctx.arc(gx, vy + 8, 10, Math.PI, 0); ctx.lineTo(gx + 16, vy + 52); ctx.lineTo(gx - 16, vy + 52); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(gx - 3.5, vy + 7, 1.5, 0, Math.PI * 2); ctx.arc(gx + 3.5, vy + 7, 1.5, 0, Math.PI * 2); ctx.fill();

      mist.forEach(f => {
        f.x += f.speed;
        if (f.x - f.rx > w) f.x = -f.rx;
        if (f.x + f.rx < 0) f.x = w + f.rx;
        const fg = ctx.createRadialGradient(f.x, f.y, 10, f.x, f.y, f.rx);
        fg.addColorStop(0, `rgba(148, 163, 184, ${f.alpha})`); fg.addColorStop(1, 'rgba(5, 7, 11, 0)');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.rx, f.ry, 0, 0, Math.PI * 2); ctx.fill();
      });

      this.animFrameId = requestAnimationFrame(loop);
    };
    this.animFrameId = requestAnimationFrame(loop);
  }
};
