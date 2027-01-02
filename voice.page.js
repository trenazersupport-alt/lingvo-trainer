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
      try {
        this.recObj.onresult = null;
        this.recObj.onerror = null;
        this.recObj.onend = null;
        this.recObj.abort();
      } catch (e) {}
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
    const voiceCats = window.VoiceDataBase?.categories2?.[this.lang] || [];
    const db = window.WordsDataBase?.[this.lang] || {};
    const rawCats = Array.isArray(db.categories) ? db.categories : Object.values(db.categories || {});

    const list = [];
    const seen = new Set();

    voiceCats.forEach(c => {
      if (!seen.has(c.id)) {
        seen.add(c.id);
        list.push({ id: c.id, title: c.title });
      }
    });

    rawCats.forEach(c => {
      const id = c.id || c.key;
      if (id && !seen.has(id)) {
        seen.add(id);
        list.push({ id, title: c.title || c.name || id });
      }
    });

    return list;
  },

   getCustomGroupsForLang() {
    try {
      const all = JSON.parse(localStorage.getItem('lt_voice_custom_groups') || '{}');
      return Array.isArray(all[this.lang]) ? all[this.lang] : [];
    } catch (e) {
      return [];
    }
  },

  saveCustomGroupForDoor(doorIdx, groupObj) {
    try {
      const all = JSON.parse(localStorage.getItem('lt_voice_custom_groups') || '{}');
      if (!Array.isArray(all[this.lang])) all[this.lang] = [];
      all[this.lang][doorIdx] = groupObj;
      localStorage.setItem('lt_voice_custom_groups', JSON.stringify(all));
    } catch (e) {}
  },

  buildGroupsForCurrentMode() {
    const allDict = [];
    const db = window.WordsDataBase?.[this.lang] || {};
    const wordsSource = Array.isArray(db.words) ? db.words : Object.values(db.words || {}).flat();
    wordsSource.forEach(w => { if (w && w.word) allDict.push(w); });

    if (this.mode === 'custom') {
      const customGroups = this.getCustomGroupsForLang();
      return customGroups.map((g, gIdx) => {
        if (!g || !Array.isArray(g.items) || !g.items.length) return [];
        const items = g.items.map((c, i) => ({
          id: c.id || `cust_${this.lang}_${gIdx}_${i}`,
          prompt: c.prompt,
          target: c.target,
          tr: c.tr || '',
          hint: c.hint || ''
        }));
        const limit = Number(g.sessionSize) || 0;
        if (limit > 0 && items.length > limit) {
          const offset = (Number(g.cursor) || 0) % items.length;
          const rotated = [...items.slice(offset), ...items.slice(0, offset)];
          return rotated.slice(0, limit);
        }
        return items;
      });
    }

    let pool = [];
    if (this.mode === 'repeat') {
      const ghostStore = JSON.parse(localStorage.getItem('lt_ghost_words') || '{"today":[],"mistakes":{}}');
      const ghostList = [...(ghostStore.today || []), ...Object.values(ghostStore.mistakes || {})].filter(x => x && x.lang === this.lang);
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

      const voiceCatObj = (window.VoiceDataBase?.categories2?.[this.lang] || []).find(c => c.id === this.selectedCat);
      if (voiceCatObj && Array.isArray(voiceCatObj.items)) {
        pool = voiceCatObj.items.map((w, i) => ({
          id: w.id || `vcat_${this.selectedCat}_${i}`,
          prompt: w.mean,
          target: w.word,
          tr: w.tr || '',
          hint: w.hint || ''
        }));
      } else {
        pool = allDict.filter(w => !this.selectedCat || w.cat === this.selectedCat).map(w => ({
          id: w.id || w.word, prompt: w.mean, target: w.word, tr: w.tr || '', hint: w.ex || ''
        }));
      }
    } else if (this.mode === 'alphabet') {
      const arr = window.VoiceDataBase?.alphabet2?.[this.lang] || window.VoiceDataBase?.alphabet?.[this.lang] || [];
      pool = arr.map((item, i) => ({
        id: item.id || ('alpha_' + i),
        prompt: item.name || item.tr || item.char,
        target: item.char || item.word,
        tr: item.tr || '',
        hint: item.hint || '',
        isLetter: true
      }));
    } else if (this.mode === 'numbers') {
      if (this.lang === 'ko' && !this.numSystem) this.numSystem = 'koNative';
      if (this.lang !== 'ko') this.numSystem = 'en';
      const arr = window.VoiceDataBase?.numbers?.[this.numSystem] || [];
      pool = arr.map((item, i) => ({
        id: item.id || ('num_' + this.numSystem + '_' + i),
        prompt: item.mean || String(item.num || ''),
        target: item.word,
        tr: item.tr || '',
        hint: item.hint || ''
      }));
    }

    if (this.mode === 'numbers') {
      const res = [];
      for (let i = 0; i < pool.length; i += 10) res.push(pool.slice(i, i + 10));
      return res;
    }
    return this.chunkBy11(pool);
  },

  openCorridorDoor(groupIdx, isUnlocked) {
    if (!isUnlocked) {
      const msg = this.mode === 'custom'
        ? '🔒 Эта дверь заперта! Сначала создайте группу в предыдущей двери.'
        : '🔒 Эта дверь заперта! Сначала пройдите предыдущую группу.';
      if (window.WordsPage) WordsPage.showToast(msg, false);
      return;
    }
    this.activeGroupIdx = groupIdx;
    if (typeof this.renderRoom === 'function') {
      this.scene = 'room';
      const r = document.getElementById('appRoot');
      if (r) this.render(r);
    }
  },
    renderCorridor(root) {
    const groups = this.buildGroupsForCurrentMode();
    const keyPrefix = this.lang + '_' + this.mode + '_' + (this.selectedCat || this.numSystem || 'main') + '_';
    const customGroups = this.mode === 'custom' ? this.getCustomGroupsForLang() : [];
    let unlockedLimit = 1;
    if (this.mode === 'custom') {
      for (let i = 0; i < 7; i++) {
        if (customGroups[i] && Array.isArray(customGroups[i].items) && customGroups[i].items.length > 0) unlockedLimit++;
        else break;
      }
    } else {
      for (let i = 0; i < groups.length - 1; i++) {
        const clears = Number(localStorage.getItem('lt_voice_clears_' + keyPrefix + i) || 0);
        if (clears >= 1) unlockedLimit++;
        else break;
      }
    }
    const corridorDoorsHtml = doorRects.map((dr, idx) => {
      const grp = groups[idx] || null;
      const customMeta = this.mode === 'custom' ? customGroups[idx] : null;
      const hasContent = grp && grp.length > 0;
      const isUnlocked = this.mode === 'custom' ? (idx < unlockedLimit) : (hasContent && idx < unlockedLimit);
      const clears = Number(localStorage.getItem('lt_voice_clears_' + keyPrefix + idx) || 0);
      const borderCol = !isUnlocked ? 'rgba(148,163,184,0.35)' : (!hasContent ? '#38bdf8' : (clears >= 3 ? '#10b981' : '#dc2626'));
            <div style="font-size:${(0.86 * fontScale).toFixed(2)}rem; font-weight:900; color:#fff;">
              ${isUnlocked ? (customMeta?.title || `ДВЕРЬ №${idx + 1}`) : `🔒 №${idx + 1}`}
            </div>
            <div style="font-size:${(0.66 * fontScale).toFixed(2)}rem; color:${isUnlocked ? '#fde047' : '#94a3b8'}; margin-top:2px; font-weight:700;">
              ${!isUnlocked ? 'ЗАПЕРТО' : (hasContent ? `${grp.length} слов • ${Math.min(clears, 3)}/3` : '✨ СОЗДАТЬ ГРУППУ')}
            </div>
    const layer = document.getElementById('ltCorridorDoorsLayer');
    if (layer) {
      layer.innerHTML = (groups.length === 0 && this.mode !== 'custom')
        ? `<div style="position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); background:rgba(12,14,20,0.92); border:1px solid #dc2626; padding:22px; color:#e5e7eb; text-align:center;">В этом разделе пока нет слов</div>`
        : corridorDoorsHtml;
    }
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

    // Точные координаты 8 дверей в перспективе левой и правой стен (совпадают с нарисованными на Canvas)
    const doorRects = [
      { side: 'left',  t1: 0.14, t2: 0.34 },
      { side: 'right', t1: 0.14, t2: 0.34 },
      { side: 'left',  t1: 0.44, t2: 0.59 },
      { side: 'right', t1: 0.44, t2: 0.59 },
      { side: 'left',  t1: 0.67, t2: 0.78 },
      { side: 'right', t1: 0.67, t2: 0.78 },
      { side: 'left',  t1: 0.83, t2: 0.90 },
      { side: 'right', t1: 0.83, t2: 0.90 }
    ];

    const corridorDoorsHtml = doorRects.map((dr, idx) => {
      const grp = groups[idx] || null;
      const isUnlocked = grp && idx < unlockedLimit;
      const clears = Number(localStorage.getItem('lt_voice_clears_' + keyPrefix + idx) || 0);
      const borderCol = !isUnlocked ? 'rgba(148,163,184,0.35)' : (clears >= 3 ? '#10b981' : '#dc2626');

      // Расчёт точных процентов перспективы коридора (vx=50%, vy=46%, boxW~14%, boxH~22%)
      const xL = 43;
      const yT = 35;
      const yB = 57;
      const getPts = (t) => {
        const x = dr.side === 'left' ? xL * t : 100 - xL * t;
        const topWall = yT * t;
        const botWall = 100 - (100 - yB) * t;
        const wallH = botWall - topWall;
        return { x, top: botWall - wallH * 0.80, bot: botWall };
      };
      const p1 = getPts(dr.t1);
      const p2 = getPts(dr.t2);
      const leftPct = Math.min(p1.x, p2.x);
      const widthPct = Math.abs(p2.x - p1.x);
      const topPct = Math.min(p1.top, p2.top);
      const heightPct = Math.max(p1.bot, p2.bot) - topPct;

      // Ровный трапециевидный клип с вертикальными косяками, точно повторяющий перспективу стены
      const clipPoly = dr.side === 'left'
        ? `polygon(0% 0%, 100% ${((p2.top - topPct) / heightPct * 100).toFixed(1)}%, 100% ${((p2.bot - topPct) / heightPct * 100).toFixed(1)}%, 0% 100%)`
        : `polygon(0% ${((p2.top - topPct) / heightPct * 100).toFixed(1)}%, 100% 0%, 100% 100%, 0% ${((p2.bot - topPct) / heightPct * 100).toFixed(1)}%)`;

      const fontScale = Math.max(0.55, 1 - idx * 0.08);

      return `<div onclick="VoicePage.openCorridorDoor(${idx}, ${Boolean(isUnlocked)})"
        onmouseenter="this.querySelector('.lt-door-lock-badge').style.opacity='1';"
        onmouseleave="this.querySelector('.lt-door-lock-badge').style.opacity='${isUnlocked ? '1' : '0.45'}';"
        style="position:absolute; left:${leftPct.toFixed(2)}%; top:${topPct.toFixed(2)}%; width:${widthPct.toFixed(2)}%; height:${heightPct.toFixed(2)}%; clip-path:${clipPoly}; background:${isUnlocked ? 'linear-gradient(180deg, rgba(220,38,38,0.22), rgba(10,12,18,0.65))' : 'rgba(4,6,10,0.48)'}; cursor:${isUnlocked ? 'pointer' : 'not-allowed'}; z-index:${20 - idx}; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:6px; transition:background 0.2s ease;">
        <div class="lt-door-lock-badge" style="opacity:${isUnlocked ? '1' : '0.45'}; transition:opacity 0.2s ease; background:rgba(10,12,18,0.92); border:1px solid ${borderCol}; padding:${Math.round(6 * fontScale)}px ${Math.round(8 * fontScale)}px; box-shadow:0 0 18px ${isUnlocked ? 'rgba(220,38,38,0.55)' : 'rgba(0,0,0,0.85)'};">
          <div style="font-size:${(0.86 * fontScale).toFixed(2)}rem; font-weight:900; color:#fff;">
            ${isUnlocked ? `ДВЕРЬ №${idx + 1}` : `🔒 №${idx + 1}`}
          </div>
          <div style="font-size:${(0.66 * fontScale).toFixed(2)}rem; color:${isUnlocked ? '#fde047' : '#94a3b8'}; margin-top:2px; font-weight:700;">
            ${isUnlocked ? `${grp.length} слов · ${Math.min(3, clears)}/3` : 'ЗАПЕРТО'}
          </div>
        </div>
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
      <div id="ltCorridorStage" style="position:relative; width:100%; height:680px; background:#05070b; border:1px solid rgba(220,38,38,0.45); overflow:hidden;">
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
  buildCorridorBackdrop(w, h) {
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const c = off.getContext('2d');
    const vx = w * 0.5, vy = h * 0.46;
    const boxW = 190, boxH = 148;
    const xL = vx - boxW / 2, xR = vx + boxW / 2;
    const yT = vy - boxH / 2, yB = vy + boxH / 2;

    // 1. Багрово-бордовые стены (верхний ярус)
    const lw = c.createLinearGradient(0, 0, xL, 0);
    lw.addColorStop(0, '#320d14'); lw.addColorStop(0.55, '#18070b'); lw.addColorStop(1, '#050204');
    c.fillStyle = lw;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(xL, yT); c.lineTo(xL, yB); c.lineTo(0, h); c.closePath(); c.fill();

    const rw = c.createLinearGradient(w, 0, xR, 0);
    rw.addColorStop(0, '#320d14'); rw.addColorStop(0.55, '#18070b'); rw.addColorStop(1, '#050204');
    c.fillStyle = rw;
    c.beginPath(); c.moveTo(w, 0); c.lineTo(xR, yT); c.lineTo(xR, yB); c.lineTo(w, h); c.closePath(); c.fill();

    // Тёмные подтёки сырости и вертикальные полосы обоев
    for (let i = 1; i <= 14; i++) {
      const t = i / 15;
      const lx = xL * t, rx = w - lx;
      const ty = yT * t, by = h - (h - yB) * t;
      c.strokeStyle = 'rgba(0, 0, 0, 0.52)';
      c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(lx, ty); c.lineTo(lx, by); c.moveTo(rx, ty); c.lineTo(rx, by); c.stroke();
      if (i % 3 === 0) {
        c.fillStyle = 'rgba(5, 3, 5, 0.45)';
        c.beginPath(); c.moveTo(lx, ty); c.lineTo(lx + 18 * (1 - t * 0.6), ty + 20); c.lineTo(lx + 4, ty + 95 * (1 - t * 0.5)); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(rx, ty); c.lineTo(rx - 18 * (1 - t * 0.6), ty + 20); c.lineTo(rx - 4, ty + 95 * (1 - t * 0.5)); c.closePath(); c.fill();
      }
    }

    // 2. Деревянные панели буазери (нижний ярус стены)
    const midLeftY = h * 0.54, midEndY = vy + 6;
    const lWood = c.createLinearGradient(0, midLeftY, xL, midEndY);
    lWood.addColorStop(0, '#241710'); lWood.addColorStop(0.6, '#130c08'); lWood.addColorStop(1, '#050302');
    c.fillStyle = lWood;
    c.beginPath(); c.moveTo(0, midLeftY); c.lineTo(xL, midEndY); c.lineTo(xL, yB); c.lineTo(0, h); c.closePath(); c.fill();

    const rWood = c.createLinearGradient(w, midLeftY, xR, midEndY);
    rWood.addColorStop(0, '#241710'); rWood.addColorStop(0.6, '#130c08'); rWood.addColorStop(1, '#050302');
    c.fillStyle = rWood;
    c.beginPath(); c.moveTo(w, midLeftY); c.lineTo(xR, midEndY); c.lineTo(xR, yB); c.lineTo(w, h); c.closePath(); c.fill();

    // Объёмный молдинг (карниз) между обоями и панелями
    c.strokeStyle = '#472d1f'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(0, midLeftY); c.lineTo(xL, midEndY); c.moveTo(w, midLeftY); c.lineTo(xR, midEndY); c.stroke();
    c.strokeStyle = '#070403'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, midLeftY + 4); c.lineTo(xL, midEndY + 3); c.moveTo(w, midLeftY + 4); c.lineTo(xR, midEndY + 3); c.stroke();

    // 3. Функция рисования ВЫСОКОЙ 3D-двери строго в перспективе стены (t1..t2 от 0 до 1)
    const drawPerspectiveDoor = (side, t1, t2) => {
      const getWallPts = (t) => {
        const x = side === 'left' ? xL * t : w - xL * t;
        const yTopWall = yT * t;
        const yBotWall = h - (h - yB) * t;
        const wallH = yBotWall - yTopWall;
        // Дверь занимает 80% высоты стены — высокая и величественная!
        return { x, yTop: yBotWall - wallH * 0.80, yBot: yBotWall };
      };
      const p1 = getWallPts(t1);
      const p2 = getWallPts(t2);

      // Наличник (рама двери)
      c.fillStyle = '#0d0706';
      c.beginPath();
      c.moveTo(p1.x, p1.yBot); c.lineTo(p1.x, p1.yTop - 6 * (1 - t1));
      c.lineTo(p2.x, p2.yTop - 6 * (1 - t2)); c.lineTo(p2.x, p2.yBot);
      c.closePath(); c.fill();
      c.strokeStyle = '#3b2318'; c.lineWidth = 2 * (1 - t1 * 0.5); c.stroke();

      // Полотно двери внутри наличника
      const inset = 0.14;
      const ti1 = t1 + (t2 - t1) * inset;
      const ti2 = t2 - (t2 - t1) * inset;
      const d1 = getWallPts(ti1);
      const d2 = getWallPts(ti2);
      const topPad = 8 * (1 - t1);

      const dg = c.createLinearGradient(d1.x, d1.yTop, d2.x, d2.yBot);
      dg.addColorStop(0, '#221410'); dg.addColorStop(1, '#0e0806');
      c.fillStyle = dg;
      c.beginPath();
      c.moveTo(d1.x, d1.yBot); c.lineTo(d1.x, d1.yTop + topPad);
      c.lineTo(d2.x, d2.yTop + topPad); c.lineTo(d2.x, d2.yBot);
      c.closePath(); c.fill();

      // Верхняя и нижняя резные филёнки двери в перспективе
      [[0.08, 0.44], [0.52, 0.90]].forEach(([fTop, fBot]) => {
        const ft1 = ti1 + (ti2 - ti1) * 0.18;
        const ft2 = ti2 - (ti2 - ti1) * 0.18;
        const fp1 = getWallPts(ft1);
        const fp2 = getWallPts(ft2);
        const h1 = fp1.yBot - (fp1.yTop + topPad);
        const h2 = fp2.yBot - (fp2.yTop + topPad);
        c.strokeStyle = 'rgba(71, 45, 31, 0.65)';
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(fp1.x, fp1.yTop + topPad + h1 * fTop);
        c.lineTo(fp2.x, fp2.yTop + topPad + h2 * fTop);
        c.lineTo(fp2.x, fp2.yTop + topPad + h2 * fBot);
        c.lineTo(fp1.x, fp1.yTop + topPad + h1 * fBot);
        c.closePath(); c.stroke();
      });

      // Полоска тёплого света из-под порога на полу
      const glowH = 14 * (1 - t1 * 0.6);
      const pg = c.createLinearGradient(0, p1.yBot, 0, p1.yBot + glowH);
      pg.addColorStop(0, 'rgba(220, 38, 38, 0.35)');
      pg.addColorStop(1, 'rgba(220, 38, 38, 0)');
      c.fillStyle = pg;
      c.beginPath();
      c.moveTo(p1.x, p1.yBot); c.lineTo(p2.x, p2.yBot);
      c.lineTo(p2.x + (side === 'left' ? 18 : -18) * (1 - t2), p2.yBot + glowH);
      c.lineTo(p1.x + (side === 'left' ? 24 : -24) * (1 - t1), p1.yBot + glowH);
      c.closePath(); c.fill();
    };

        // Рисуем высокие двери вдоль обеих стен уходящими в глубину!
    [[0.14, 0.34], [0.44, 0.59], [0.67, 0.78], [0.83, 0.90]].forEach(([t1, t2]) => {
      drawPerspectiveDoor('left', t1, t2);
      drawPerspectiveDoor('right', t1, t2);
    });

    // 4. Потолок с деревянными кессонами и балками
    const ceilG = c.createLinearGradient(0, 0, 0, yT);
    ceilG.addColorStop(0, '#160d11'); ceilG.addColorStop(1, '#040508');
    c.fillStyle = ceilG;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(xR, yT); c.lineTo(xL, yT); c.closePath(); c.fill();

    [0.18, 0.38, 0.56, 0.72, 0.85, 0.94].forEach(t => {
      const bx1 = xL * t, bx2 = w - bx1, by = yT * t;
      c.fillStyle = '#090608';
      c.fillRect(bx1, by, bx2 - bx1, 9 * (1 - t * 0.6));
      c.strokeStyle = '#261714'; c.lineWidth = 1;
      c.strokeRect(bx1, by, bx2 - bx1, 9 * (1 - t * 0.6));
    });

    // 5. Пол с паркетными досками и влажными пятнами
    const floorG = c.createLinearGradient(0, yB, 0, h);
    floorG.addColorStop(0, '#05070b'); floorG.addColorStop(0.45, '#11161f'); floorG.addColorStop(1, '#1a212d');
    c.fillStyle = floorG;
    c.beginPath(); c.moveTo(xL, yB); c.lineTo(xR, yB); c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fill();

    c.strokeStyle = 'rgba(0, 0, 0, 0.78)';
    c.lineWidth = 1.5;
    for (let i = -11; i <= 11; i++) {
      c.beginPath(); c.moveTo(vx + i * 8.5, yB); c.lineTo(vx + i * 82, h); c.stroke();
    }
    [0.62, 0.71, 0.81, 0.92].forEach(fy => {
      c.beginPath(); c.moveTo(0, h * fy); c.lineTo(w, h * fy); c.stroke();
    });

    // 6. Рваная паутина в углах и под потолком
    c.strokeStyle = 'rgba(203, 213, 225, 0.18)';
    c.lineWidth = 1;
    for (let r = 24; r <= 144; r += 24) {
      c.beginPath(); c.arc(0, 0, r, 0, Math.PI / 2); c.stroke();
      c.beginPath(); c.arc(w, 0, r, Math.PI / 2, Math.PI); c.stroke();
    }

    return off;
  },
    initCorridorEngine() {
    const stage = document.getElementById('ltCorridorStage');
    const canvas = document.getElementById('ltCorridorCanvas');
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    const w = (canvas.width = stage.clientWidth);
    const h = (canvas.height = stage.clientHeight);
    const backdrop = this.buildCorridorBackdrop(w, h);

    const mist = Array.from({ length: 14 }, (_, i) => ({
      x: (w / 7) * i, y: h * (0.64 + (i % 4) * 0.08),
      rx: 180 + Math.random() * 140, ry: 22 + Math.random() * 16,
      speed: (0.2 + Math.random() * 0.25) * (i % 2 === 0 ? 1 : -1), alpha: 0.09 + Math.random() * 0.08
    }));

    let tick = 0;
    const loop = () => {
      if (!document.getElementById('ltCorridorCanvas')) return;
      tick += 0.025;
      const vx = w * 0.5, vy = h * 0.46;
      const boxW = 190, boxH = 148;
      const xL = vx - boxW / 2, yT = vy - boxH / 2, yB = vy + boxH / 2;

      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(backdrop, 0, 0);

      ctx.fillStyle = '#05070b';
      ctx.fillRect(xL, yT, boxW, boxH);
      const archG = ctx.createRadialGradient(vx, vy - 6, 8, vx, vy - 6, 95);
      archG.addColorStop(0, 'rgba(186, 230, 253, 0.62)');
      archG.addColorStop(0.5, 'rgba(22, 78, 99, 0.28)');
      archG.addColorStop(1, 'rgba(5, 7, 11, 0)');
      ctx.fillStyle = archG;
      ctx.fillRect(xL + 8, yT + 6, boxW - 16, boxH - 12);

      const gx = vx + Math.sin(tick * 0.9) * 12;
      const gAlpha = 0.38 + 0.22 * Math.sin(tick * 1.8);
      ctx.fillStyle = `rgba(226, 232, 240, ${gAlpha})`;
      ctx.beginPath(); ctx.arc(gx, vy + 6, 11, Math.PI, 0); ctx.lineTo(gx + 18, yB - 10); ctx.lineTo(gx - 18, yB - 10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(gx - 4, vy + 5, 1.6, 0, Math.PI * 2); ctx.arc(gx + 4, vy + 5, 1.6, 0, Math.PI * 2); ctx.fill();

      [0.36, 0.64, 0.81, 0.91].forEach((t, idx) => {
        const lx = xL * t + 10 * (1 - t * 0.5);
        const rx = w - lx;
        const lampY = yT * t + (h * 0.54 + (vy + 6 - h * 0.54) * t - yT * t) * 0.45;
        const flicker = (idx === 1 && Math.sin(tick * 15) > 0.72) ? 0.18 : (0.85 + 0.15 * Math.sin(tick * 6 + idx));
        const rad = 85 * (1 - t * 0.55) * flicker;
        [lx, rx].forEach(bx => {
          const bg = ctx.createRadialGradient(bx, lampY, 2, bx, lampY, rad);
          bg.addColorStop(0, `rgba(254, 240, 138, ${0.92 * flicker})`);
          bg.addColorStop(0.4, `rgba(245, 158, 11, ${0.3 * flicker})`);
          bg.addColorStop(1, 'rgba(20, 8, 10, 0)');
          ctx.fillStyle = bg;
          ctx.beginPath(); ctx.arc(bx, lampY, rad, 0, Math.PI * 2); ctx.fill();
        });
      });

      mist.forEach(f => {
        f.x += f.speed;
        if (f.x - f.rx > w) f.x = -f.rx;
        if (f.x + f.rx < 0) f.x = w + f.rx;
        const fg = ctx.createRadialGradient(f.x, f.y, 10, f.x, f.y, f.rx);
        fg.addColorStop(0, `rgba(148, 163, 184, ${f.alpha})`);
        fg.addColorStop(1, 'rgba(5, 7, 11, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.ellipse(f.x, f.y, f.rx, f.ry, 0, 0, Math.PI * 2); ctx.fill();
      });

      this.animFrameId = requestAnimationFrame(loop);
    };
    this.animFrameId = requestAnimationFrame(loop);
  },
  playRoomBeep(type) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this._beepCtx) this._beepCtx = new AudioCtx();
      const ctx = this._beepCtx;
      if (ctx.state === 'suspended') ctx.resume();

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';

      if (type === 'start') {
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(780, now + 0.12);
      } else {
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.exponentialRampToValueAtTime(380, now + 0.14);
      }

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    } catch (e) {}
  },

    startRoomTurn() {
    this.stopAudio();
    clearTimeout(this.turnTimeoutId);
    const s = this.session;
    if (!s || s.finished) return;
    if (s.queue.length === 0) {
      this.finishRoomSession();
      return;
    }

    s.mood = 'neutral';
    s.revealTarget = false;
    s.revealReason = '';
    s.lastHeard = '';
    s.matchedTokens = new Set();
    this.updateRoomBubble();

    if (!s.textMode && s.autoFlow) {
      setTimeout(() => {
        if (this.session && !this.session.finished && !this.session.revealTarget && !this.session.textMode && !this.session.listening && this.session.autoFlow) {
          this.listenRoomWord(true);
        }
      }, 250);
    }
  },
     renderRoom(root) {
    const groups = this.buildGroupsForCurrentMode();
    const grp = groups[this.activeGroupIdx] || [];

    if (!grp.length) {
      if (this.mode === 'custom') {
        this.session = null;
        this.customBuilderOpen = false;
        this.drawRoomUI(root, true);
        return;
      }
      this.scene = 'corridor';
      this.renderCorridor(root);
      return;
    }

    const keyPrefix = this.lang + '_' + this.mode + '_' + (this.selectedCat || this.numSystem || 'main') + '_';
    this.session = {
      key: keyPrefix + this.activeGroupIdx,
      queue: grp.map(item => ({ ...item, fails: 0 })),
      total: grp.length,
      solved: 0,
      totalMistakes: 0,
      mood: 'neutral',
      revealTarget: false,
      revealReason: '',
      textMode: false,
      listening: false,
      lastHeard: '',
      finished: false
    };

    this.drawRoomUI(root, false);
    this.startRoomTurn();
  },
  normalizeSpeech(str) {
    let s = String(str || '').toLowerCase()
      .replace(/[.,!?;:"«»()\-]/g, ' ')
      .replace(/['’]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (this.lang === 'en') {
      const map = {
        "im": "i am", "youre": "you are", "hes": "he is", "shes": "she is",
        "its": "it is", "were": "we are", "theyre": "they are",
        "whats": "what is", "wheres": "where is", "whos": "who is", "hows": "how is",
        "thats": "that is", "theres": "there is", "dont": "do not", "doesnt": "does not",
        "didnt": "did not", "cant": "cannot", "wont": "will not", "isnt": "is not",
        "arent": "are not", "wasnt": "was not", "werent": "were not",
        "ive": "i have", "youve": "you have", "ill": "i will", "youll": "you will"
      };
      s = s.split(' ').map(w => map[w] || w).join(' ');
    }
    return s.replace(/['’]/g, '').replace(/\s+/g, ' ').trim();
  },

    checkPhraseMatch(spokenRaw, targetRaw) {
    const variants = String(targetRaw || '').split(/[/|]/).map(v => this.normalizeSpeech(v)).filter(Boolean);
    const spoken = this.normalizeSpeech(spokenRaw);
    if (!spoken) return false;

    const cur = this.session?.queue?.[0];
    if (cur && this.mode === 'numbers') {
      const numMatch = String(cur.prompt || '').match(/\d+/);
      if (numMatch && spoken.split(' ').includes(numMatch[0])) return true;
    }

    return variants.some(expected => {
      if (spoken === expected || spoken.includes(expected)) return true;
      if (expected.length > 2 && expected.includes(spoken) && spoken.length >= expected.length * 0.8) return true;
      const expWords = expected.split(' ');
      const spkWords = new Set(spoken.split(' '));
      return expWords.length > 0 && expWords.every(ew => spkWords.has(ew));
    });
  },

  updateLiveTokens(spokenRaw, targetRaw) {
    const s = this.session;
    if (!s) return;
    const spokenWords = new Set(this.normalizeSpeech(spokenRaw).split(' ').filter(Boolean));
    const rawWords = String(targetRaw || '').split(/\s+/);
    rawWords.forEach((rw, idx) => {
      const norm = this.normalizeSpeech(rw);
      if (norm && (spokenWords.has(norm) || [...spokenWords].some(sw => sw.includes(norm) && norm.length > 1))) {
        s.matchedTokens.add(idx);
      }
    });
  },

      listenRoomWord(isAuto = false) {
    const s = this.session;
    if (!s || s.finished || s.revealTarget || s.textMode) return;

    if (!isAuto && s.listening) {
      s.autoFlow = false;
      s.listening = false;
      this.stopAudio();
      clearTimeout(this.turnTimeoutId);
      this.playRoomBeep('stop');
      this.updateRoomBubble();
      return;
    }

    if (!isAuto) {
      s.autoFlow = true;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      if (!isAuto && window.WordsPage) WordsPage.showToast('Браузер не поддерживает голосовой ввод', false);
      s.textMode = true;
      s.autoFlow = false;
      this.updateRoomBubble();
      return;
    }

    const cur = s.queue[0];
    if (!cur) return;

    this.stopAudio();
    clearTimeout(this.turnTimeoutId);

    const rec = new SpeechRec();
    this.recObj = rec;
    rec.lang = this.lang === 'ko' ? 'ko-KR' : 'en-US';
    rec.interimResults = true;
    rec.maxAlternatives = 3;

    s.listening = true;
    this.playRoomBeep('start');
    this.updateRoomBubble();

    this.turnTimeoutId = setTimeout(() => {
      if (this.session && this.session.listening && !this.session.revealTarget && !this.session.finished) {
        this.handleRoomAttemptTimeout();
      }
    }, 10000);

    rec.onresult = (ev) => {
      if (!this.session || this.session.finished || this.session.revealTarget || this.session.textMode) return;
      let interimText = '';
      let hasFinal = false;
      const alts = [];

      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const res = ev.results[i];
        if (res.isFinal) hasFinal = true;
        for (let a = 0; a < res.length; a++) {
          alts.push(res[a].transcript);
        }
        interimText += res[0].transcript + ' ';
      }

      const heard = (alts[0] || interimText).trim();
      if (!heard) return;

      s.lastHeard = heard;
      this.updateLiveTokens(s.lastHeard, cur.target);

      const matched = alts.some(a => this.checkPhraseMatch(a, cur.target)) || this.checkPhraseMatch(interimText, cur.target);
      if (matched) {
        clearTimeout(this.turnTimeoutId);
        s.listening = false;
        this.playRoomBeep('stop');
        this.handleRoomSuccess();
        return;
      }

      if (hasFinal) {
        clearTimeout(this.turnTimeoutId);
        this.handleRoomAttemptTimeout();
        return;
      }

      this.updateRoomBubble();
    };

    rec.onerror = () => {
      if (s.listening) this.playRoomBeep('stop');
      s.listening = false;
      s.autoFlow = false;
      this.updateRoomBubble();
    };

    rec.onend = () => {
      if (this.session && !this.session.finished && !this.session.revealTarget && !this.session.textMode && this.session.queue.length > 0) {
        if (this.session.lastHeard) {
          this.handleRoomAttemptTimeout();
          return;
        }
        if (this.session.autoFlow) {
          this.session.listening = false;
          setTimeout(() => this.listenRoomWord(true), 150);
          return;
        }
      }
      if (this.session) {
        if (this.session.listening) this.playRoomBeep('stop');
        this.session.listening = false;
        this.updateRoomBubble();
      }
    };

    try {
      rec.start();
    } catch (e) {
      s.listening = false;
      s.autoFlow = false;
      this.updateRoomBubble();
    }
  },
     handleRoomAttemptTimeout() {
    this.stopAudio();
    clearTimeout(this.turnTimeoutId);
    const s = this.session;
    if (!s || !s.queue.length || s.finished || s.revealTarget) return;

    if (s.listening) this.playRoomBeep('stop');
    s.listening = false;
    s.autoFlow = false;

    const cur = s.queue.shift();
    cur.fails = (cur.fails || 0) + 1;
    s.totalMistakes++;
    s.mood = 'angry';
    s.revealTarget = true;
    s.revealedItem = cur;
    s.lastHeard = '';

    if (window.WordsPage) {
      WordsPage.lang = this.lang;
      WordsPage.speak(cur.target);
    }

    if (cur.fails >= 3) {
      s.unlearnedCount = (s.unlearnedCount || 0) + 1;
      s.revealReason = 'Попытки исчерпаны (3 из 3) — слово отмечено как невыученное';
      this.priorityIds.add(cur.id);
      localStorage.setItem('lt_voice_priority', JSON.stringify([...this.priorityIds]));
    } else {
      s.revealReason = `Попытка ${cur.fails} из 3 не удалась — слово уходит в конец списка`;
      s.queue.push(cur);
    }

    this.updateRoomBubble();
    setTimeout(() => this.startRoomTurn(), 2600);
  },
    toggleRoomInputMode() {
    const s = this.session;
    if (!s || s.finished || s.revealTarget) return;
    s.textMode = !s.textMode;
    s.autoFlow = false;
    if (s.textMode) {
      this.stopAudio();
      s.listening = false;
      this.updateRoomBubble();
      setTimeout(() => {
        const inp = document.getElementById('ltRoomTextInput');
        if (inp) inp.focus();
      }, 50);
    } else {
      this.updateRoomBubble();
    }
  },
  toggleRoomPause() {
    const s = this.session;
    if (!s || s.finished) return;
    s.paused = !s.paused;
    if (s.paused) {
      clearTimeout(this.turnTimeoutId);
      this.stopAudio();
      if (s.listening) this.playRoomBeep('stop');
      s.listening = false;
      this.updateRoomBubble();
    } else {
      this.startRoomTurn();
    }
  },

  exitRoomToCorridor() {
    clearTimeout(this.turnTimeoutId);
    if (this.session) {
      this.session.finished = true;
      this.session.listening = false;
    }
    this.stopAudio();
    this.render(document.getElementById('appRoot'), { scene: 'corridor' });
  },
    submitRoomText() {
    const s = this.session;
    if (!s || s.finished || s.revealTarget || !s.queue.length) return;
    const inp = document.getElementById('ltRoomTextInput');
    if (!inp) return;
    const val = inp.value.trim();
    if (!val) return;

    const cur = s.queue[0];
    s.lastHeard = val;
    this.updateLiveTokens(val, cur.target);

    if (this.checkPhraseMatch(val, cur.target)) {
      this.handleRoomSuccess();
    } else {
      inp.value = '';
      this.handleRoomAttemptTimeout();
    }
  },

  revealShadowHint() {
    this.handleRoomAttemptTimeout();
  },

  skipCannotSpeak() {
    this.stopAudio();
    const s = this.session;
    if (!s || !s.queue.length || s.finished) return;
    const cur = s.queue.shift();
    s.queue.push(cur);
    if (window.WordsPage) WordsPage.showToast('⏳ Слово отложено в конец очереди без штрафа', true);
    this.startRoomTurn();
  },

  handleRoomSuccess() {
    this.stopAudio();
    clearTimeout(this.turnTimeoutId);
    const s = this.session;
    if (!s || !s.queue.length) return;
    const cur = s.queue.shift();
    String(cur.target || '').split(/\s+/).forEach((_, idx) => s.matchedTokens.add(idx));
    s.solved++;
    s.mood = 'pleased';
    this.updateRoomBubble();
    setTimeout(() => this.startRoomTurn(), 900);
  },

    handleRoomSuccess() {
    this.stopAudio();
    clearTimeout(this.turnTimeoutId);
    const s = this.session;
    if (!s || !s.queue.length) return;
    const cur = s.queue.shift();
    String(cur.target || '').split(/\s+/).forEach((_, idx) => s.matchedTokens.add(idx));
    s.solved++;
    s.mood = 'pleased';
    this.updateRoomBubble();
    setTimeout(() => this.startRoomTurn(), 900);
  },

  async finishRoomSession() {
    this.stopAudio();
    const s = this.session;
    if (!s) return;
    s.finished = true;

    const prevClears = Number(localStorage.getItem('lt_voice_clears_' + s.key) || 0);
    const isPerfect = s.totalMistakes === 0;
    const nextClears = isPerfect ? prevClears + 1 : Math.max(1, prevClears);
    localStorage.setItem('lt_voice_clears_' + s.key, String(nextClears));

    const reward = isPerfect ? 10 : 5;
    if (AppState.user && window.fbDb) {
      await window.fbDb.collection('users').doc(AppState.user.uid).update({
        xp: firebase.firestore.FieldValue.increment(reward)
      }).catch(() => {});
    }

    this.updateRoomBubble();
  },
    drawRoomUI(root, isEmptyCustom = false) {
    if (window.WordsPage) WordsPage.lang = this.lang;
    const customMeta = this.mode === 'custom' ? this.getCustomGroupsForLang()[this.activeGroupIdx] : null;
    const doorTitle = customMeta?.title || `ДВЕРЬ №${this.activeGroupIdx + 1}`;
    const progressLabel = isEmptyCustom
      ? 'ПУСТАЯ КОМНАТА • НАЖМИ НА АЛТАРЬ С КНИГОЙ'
      : 'ПРОЙДЕНО: 0 ИЗ 0 • ОШИБОК: 0';

    const editBtnHtml = (this.mode === 'custom' && !isEmptyCustom)
      ? `<button class="lt-btn-secondary" style="padding:7px 14px; border-radius:0;" onclick="VoicePage.openCustomGrimoireModal()">📖 Изменить группу</button>`
      : '';

    const altarHtml = isEmptyCustom ? `
      <style>
        @keyframes ltBookFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes ltPageWaveL {
          0%, 100% { transform: skewY(0deg) scaleX(1); }
          50% { transform: skewY(-3deg) scaleX(0.96); }
        }
        @keyframes ltPageWaveR {
          0%, 100% { transform: skewY(0deg) scaleX(1); }
          50% { transform: skewY(3deg) scaleX(0.96); }
        }
        @keyframes ltMistPulse {
          0%, 100% { opacity: 0.72; transform: scale(1) translateY(0px); }
          50% { opacity: 1; transform: scale(1.05) translateY(-4px); }
        }
        @keyframes ltSparkRise {
          0% { opacity: 0; transform: translateY(10px) scale(0.6); }
          40% { opacity: 0.95; }
          100% { opacity: 0; transform: translateY(-34px) scale(1.1); }
        }
        .lt-altar-wrap {
          position: absolute;
          right: 11%;
          bottom: 9%;
          width: 250px;
          height: 310px;
          z-index: 16;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-end;
          transition: transform 0.25s ease, filter 0.25s ease;
        }
        .lt-altar-wrap:hover {
          transform: scale(1.04);
          filter: drop-shadow(0 0 22px rgba(148, 163, 184, 0.45));
        }
        .lt-altar-wrap:hover .lt-altar-label {
          color: #f8fafc !important;
          text-shadow: 0 0 14px rgba(226, 232, 240, 0.9) !important;
        }
      </style>
      <div class="lt-altar-wrap" onclick="VoicePage.openCustomGrimoireModal()" title="Нажмите, чтобы открыть гримуар и создать группу">
        <!-- Парящее облако тумана над книгой -->
        <div style="position:relative; width:230px; height:86px; margin-bottom:-8px; display:flex; align-items:center; justify-content:center; animation: ltMistPulse 4.2s ease-in-out infinite;">
          <svg viewBox="0 0 240 90" style="position:absolute; inset:0; width:100%; height:100%; overflow:visible; pointer-events:none;">
            <defs>
              <filter id="altarMistBlur" x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="7" />
              </filter>
              <radialGradient id="altarSmokeGrad" cx="50%" cy="50%" r="55%">
                <stop offset="0%" stop-color="#cbd5e1" stop-opacity="0.32" />
                <stop offset="55%" stop-color="#64748b" stop-opacity="0.18" />
                <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
              </radialGradient>
            </defs>
            <g filter="url(#altarMistBlur)">
              <ellipse cx="120" cy="44" rx="92" ry="30" fill="url(#altarSmokeGrad)" />
              <circle cx="76" cy="36" r="24" fill="url(#altarSmokeGrad)" />
              <circle cx="124" cy="28" r="28" fill="url(#altarSmokeGrad)" />
              <circle cx="166" cy="38" r="23" fill="url(#altarSmokeGrad)" />
              <ellipse cx="120" cy="74" rx="18" ry="8" fill="url(#altarSmokeGrad)" />
            </g>
          </svg>
          <span class="lt-altar-label" style="position:relative; z-index:2; font-size:14px; font-weight:700; letter-spacing:0.8px; color:rgba(226,232,240,0.68); text-shadow:0 2px 10px rgba(0,0,0,0.95); transition:all 0.25s;">
            Создать группу
          </span>
        </div>

        <!-- Анимированный каменный алтарь с раскрытым гримуаром -->
        <svg viewBox="0 0 220 220" style="width:210px; height:210px; overflow:visible; filter:drop-shadow(0 16px 24px rgba(0,0,0,0.85));">
          <defs>
            <linearGradient id="stonePillar" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#1e2433" />
              <stop offset="45%" stop-color="#333c4f" />
              <stop offset="100%" stop-color="#141824" />
            </linearGradient>
            <linearGradient id="stoneTop" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#475569" />
              <stop offset="100%" stop-color="#1e293b" />
            </linearGradient>
            <linearGradient id="pageParchment" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#fef3c7" />
              <stop offset="65%" stop-color="#d6c5a3" />
              <stop offset="100%" stop-color="#9c8968" />
            </linearGradient>
            <radialGradient id="bookAura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#94a3b8" stop-opacity="0.45" />
              <stop offset="100%" stop-color="#94a3b8" stop-opacity="0" />
            </radialGradient>
          </defs>

          <!-- Мягкое свечение от раскрытой книги -->
          <ellipse cx="110" cy="64" rx="68" ry="26" fill="url(#bookAura)" />

          <!-- Каменный постамент (основание, колонна, верхняя плита) -->
          <polygon points="44,210 176,210 166,192 54,192" fill="url(#stoneTop)" stroke="#0f172a" stroke-width="1.5" />
          <rect x="64" y="102" width="92" height="90" rx="3" fill="url(#stonePillar)" stroke="#0f172a" stroke-width="1.5" />
          <!-- Резные рунические линии на колонне -->
          <rect x="76" y="114" width="68" height="66" fill="none" stroke="rgba(148,163,184,0.2)" stroke-width="1.2" />
          <path d="M 110,126 L 110,168 M 96,142 L 124,142 M 101,154 L 119,154" stroke="rgba(148,163,184,0.28)" stroke-width="1.5" stroke-linecap="round" />
          <!-- Верхняя плита алтаря -->
          <polygon points="40,102 180,102 168,86 52,86" fill="url(#stoneTop)" stroke="#0f172a" stroke-width="1.5" />
          <rect x="40" y="98" width="140" height="6" rx="2" fill="#1e293b" />

          <!-- Левитирующий раскрытый гримуар -->
          <g style="animation: ltBookFloat 3.6s ease-in-out infinite;">
            <!-- Тёмная кожаная обложка -->
            <path d="M 56,76 Q 83,84 110,80 Q 137,84 164,76 L 168,82 Q 138,91 110,85 Q 82,91 52,82 Z" fill="#451a03" stroke="#1c0a00" stroke-width="1.2" />
            <!-- Левая страница -->
            <path d="M 60,73 Q 85,63 110,76 L 110,81 Q 85,72 58,78 Z" fill="url(#pageParchment)" style="transform-origin: 110px 76px; animation: ltPageWaveL 3.2s ease-in-out infinite;" />
            <!-- Правая страница -->
            <path d="M 160,73 Q 135,63 110,76 L 110,81 Q 135,72 162,78 Z" fill="url(#pageParchment)" style="transform-origin: 110px 76px; animation: ltPageWaveR 3.2s ease-in-out infinite;" />
            <!-- Строчки древнего текста на страницах -->
            <path d="M 70,71 Q 88,66 102,72 M 73,74 Q 88,70 101,75" stroke="rgba(69,26,3,0.45)" stroke-width="1" fill="none" />
            <path d="M 150,71 Q 132,66 118,72 M 147,74 Q 132,70 119,75" stroke="rgba(69,26,3,0.45)" stroke-width="1" fill="none" />
          </g>

          <!-- Поднимающиеся призрачные искры -->
          <circle cx="92" cy="56" r="2" fill="#e2e8f0" style="animation: ltSparkRise 2.8s ease-out infinite;" />
          <circle cx="114" cy="50" r="2.4" fill="#cbd5e1" style="animation: ltSparkRise 3.4s ease-out 0.9s infinite;" />
          <circle cx="130" cy="58" r="1.8" fill="#f8fafc" style="animation: ltSparkRise 2.5s ease-out 1.6s infinite;" />
        </svg>
      </div>
    ` : '';

    root.innerHTML = [
      '<div style="width:100%; max-width:1440px; margin:0 auto;">',
      '  <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:10px; padding:12px 18px; background:rgba(12,14,20,0.92); backdrop-filter:blur(12px); border:1px solid rgba(220,38,38,0.4);">',
      '    <div>',
      `      <div style="font-size:0.7rem; text-transform:uppercase; letter-spacing:1.3px; color:#f87171; font-weight:700;">КОМНАТА ПРИЗРАКА • ${doorTitle}</div>`,
      `      <h2 id="ltRoomProgressTitle" style="font-size:1.18rem; margin:2px 0 0; letter-spacing:0.5px;">${progressLabel}</h2>`,
      '    </div>',
      '    <div style="display:flex; gap:8px; flex-wrap:wrap;">',
      `      ${editBtnHtml}`,
      '      <button class="lt-btn-secondary" style="padding:7px 14px; border-radius:0;" onclick="VoicePage.exitRoomToCorridor()">← Выйти в коридор</button>',
      '    </div>',
      '  </div>',
      '  <div id="ltRoomStage" style="position:relative; width:100%; height:600px; background:#05070b; border:1px solid rgba(220,38,38,0.45); overflow:hidden;">',
      '    <canvas id="ltRoomCanvas" style="position:absolute; inset:0; width:100%; height:100%; display:block;"></canvas>',
      `    ${isEmptyCustom ? '' : '<div id="ltRoomBubbleHost" style="position:absolute; right:6%; top:12%; width:420px; max-width:90%; z-index:15;"></div>'}`,
      `    ${altarHtml}`,
      '    <div id="ltCustomCloudModal" style="display:none; position:absolute; inset:0; z-index:30; align-items:center; justify-content:center; padding:16px; background:rgba(5,7,11,0.58); backdrop-filter:blur(4px);"></div>',
      '  </div>',
      '</div>'
    ].join('\n');

    this.initRoomEngine();
  },
  openCustomGrimoireModal() {
    this.stopAudio();
    clearTimeout(this.turnTimeoutId);
    const modal = document.getElementById('ltCustomCloudModal');
    if (!modal) return;

    const existing = this.getCustomGroupsForLang()[this.activeGroupIdx] || null;
    const savedTitle = existing?.title || '';
    const savedSize = existing?.sessionSize !== undefined ? Number(existing.sessionSize) : 10;
    const savedLines = existing?.items?.map(it => it.prompt).join('\n') || '';
    const langLabel = this.lang === 'ko' ? 'Корейский' : 'Английский';

    modal.style.display = 'flex';
    modal.innerHTML = `
      <div style="position:relative; width:560px; max-width:96%; padding:52px 62px 56px; text-align:center;">
        <svg viewBox="0 0 600 560" preserveAspectRatio="none" style="position:absolute; inset:-18px; width:calc(100% + 36px); height:calc(100% + 36px); z-index:0; pointer-events:none; overflow:visible;">
          <defs>
            <filter id="bigCloudOuter" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="18" />
            </filter>
            <filter id="bigCloudSoft" x="-15%" y="-15%" width="130%" height="130%">
              <feGaussianBlur stdDeviation="8" />
            </filter>
            <radialGradient id="bigCloudPuff" cx="48%" cy="32%" r="65%">
              <stop offset="0%" stop-color="#cbd5e1" stop-opacity="0.24" />
              <stop offset="50%" stop-color="#64748b" stop-opacity="0.16" />
              <stop offset="85%" stop-color="#1e293b" stop-opacity="0.08" />
              <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
            </radialGradient>
            <radialGradient id="bigCloudCore" cx="50%" cy="50%" r="54%">
              <stop offset="0%" stop-color="#0b0f19" stop-opacity="0.86" />
              <stop offset="72%" stop-color="#111827" stop-opacity="0.62" />
              <stop offset="100%" stop-color="#1e293b" stop-opacity="0" />
            </radialGradient>
          </defs>

          <g filter="url(#bigCloudOuter)">
            <ellipse cx="300" cy="280" rx="260" ry="230" fill="rgba(148,163,184,0.22)" />
            <circle cx="175" cy="110" r="95" fill="rgba(203,213,225,0.16)" />
            <circle cx="315" cy="85" r="110" fill="rgba(203,213,225,0.18)" />
            <circle cx="445" cy="120" r="90" fill="rgba(203,213,225,0.15)" />
          </g>

          <g filter="url(#bigCloudSoft)">
            <circle cx="170" cy="110" r="92" fill="url(#bigCloudPuff)" />
            <circle cx="310" cy="86" r="108" fill="url(#bigCloudPuff)" />
            <circle cx="440" cy="116" r="88" fill="url(#bigCloudPuff)" />
            <circle cx="96" cy="220" r="96" fill="url(#bigCloudPuff)" />
            <circle cx="506" cy="226" r="96" fill="url(#bigCloudPuff)" />
            <circle cx="104" cy="355" r="94" fill="url(#bigCloudPuff)" />
            <circle cx="496" cy="358" r="94" fill="url(#bigCloudPuff)" />
            <circle cx="185" cy="462" r="92" fill="url(#bigCloudPuff)" />
            <circle cx="310" cy="476" r="104" fill="url(#bigCloudPuff)" />
            <circle cx="430" cy="458" r="88" fill="url(#bigCloudPuff)" />
            <ellipse cx="300" cy="280" rx="236" ry="205" fill="url(#bigCloudCore)" />
          </g>
        </svg>

        <div style="position:relative; z-index:2; text-align:left; color:#f8fafc;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
            <div>
              <div style="font-size:11px; letter-spacing:1.4px; text-transform:uppercase; color:#94a3b8; font-weight:700;">Гримуар • Дверь №${this.activeGroupIdx + 1} (${langLabel})</div>
              <div style="font-size:19px; font-weight:800; color:#f8fafc; text-shadow:0 2px 10px rgba(0,0,0,0.8);">Создание группы слов</div>
            </div>
            <button type="button" onclick="VoicePage.closeCustomGrimoireModal()" title="Закрыть" style="width:32px; height:32px; border-radius:50%; border:none; background:rgba(255,255,255,0.08); color:#cbd5e1; font-size:16px; cursor:pointer;">✕</button>
          </div>

          <div style="margin-bottom:12px;">
            <label style="display:block; font-size:11px; text-transform:uppercase; letter-spacing:0.8px; color:#cbd5e1; margin-bottom:5px; font-weight:700;">Название группы</label>
            <input id="ltCustomGroupTitle" type="text" value="${savedTitle.replace(/"/g, '&quot;')}" placeholder="Например: В кофейне / Слова из дорамы" style="width:100%; box-sizing:border-box; padding:10px 14px; border-radius:14px; border:1px solid rgba(255,255,255,0.14); background:rgba(15,23,42,0.52); color:#fff; font-size:14px; outline:none;" />
          </div>

          <div style="margin-bottom:12px;">
            <label style="display:block; font-size:11px; text-transform:uppercase; letter-spacing:0.8px; color:#cbd5e1; margin-bottom:6px; font-weight:700;">Слов за одну тренировку</label>
            <div id="ltCustomSizePills" style="display:flex; gap:8px;">
              ${[5, 10, 15, 0].map(sz => {
                const active = savedSize === sz;
                const label = sz === 0 ? 'Все' : `${sz} слов`;
                return `<button type="button" data-size="${sz}" onclick="VoicePage.selectCustomGroupSize(${sz})" style="flex:1; padding:8px 6px; border-radius:12px; border:1px solid ${active ? 'rgba(52,211,153,0.7)' : 'rgba(255,255,255,0.12)'}; background:${active ? 'rgba(16,185,129,0.24)' : 'rgba(15,23,42,0.45)'}; color:${active ? '#6ee7b7' : '#cbd5e1'}; font-size:12px; font-weight:700; cursor:pointer; transition:all 0.2s;">${label}</button>`;
              }).join('')}
            </div>
            <input type="hidden" id="ltCustomGroupSizeVal" value="${savedSize}" />
          </div>

          <div style="margin-bottom:14px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
              <label style="font-size:11px; text-transform:uppercase; letter-spacing:0.8px; color:#cbd5e1; font-weight:700;">Слова на русском (столбиком)</label>
              <span id="ltCustomLineCounter" style="font-size:11px; color:#94a3b8; font-weight:600;">Слов: ${savedLines ? savedLines.split('\n').filter(Boolean).length : 0}</span>
            </div>
            <textarea id="ltCustomWordsTextarea" rows="6" oninput="VoicePage.updateCustomLinesCount()" placeholder="яблоко&#10;горячий кофе&#10;сколько это стоит&#10;спасибо" style="width:100%; box-sizing:border-box; padding:11px 14px; border-radius:16px; border:1px solid rgba(255,255,255,0.14); background:rgba(15,23,42,0.52); color:#f8fafc; font-size:14px; line-height:1.45; resize:none; outline:none;">${savedLines}</textarea>
          </div>

          <button id="ltCustomGenerateBtn" type="button" onclick="VoicePage.generateCustomGroup()" style="width:100%; padding:13px 18px; border-radius:16px; border:none; background:linear-gradient(135deg, #10b981, #059669); color:#ffffff; font-size:14px; font-weight:800; letter-spacing:0.3px; cursor:pointer; box-shadow:0 8px 24px rgba(16,185,129,0.35); transition:all 0.2s;">
            ✨ Перевести и создать группу
          </button>
        </div>
      </div>
    `;
  },

  closeCustomGrimoireModal() {
    const modal = document.getElementById('ltCustomCloudModal');
    if (modal) modal.style.display = 'none';
  },

  selectCustomGroupSize(size) {
    const hidden = document.getElementById('ltCustomGroupSizeVal');
    if (hidden) hidden.value = String(size);
    const wrap = document.getElementById('ltCustomSizePills');
    if (!wrap) return;
    wrap.querySelectorAll('button').forEach(btn => {
      const isAct = Number(btn.getAttribute('data-size')) === Number(size);
      btn.style.borderColor = isAct ? 'rgba(52,211,153,0.7)' : 'rgba(255,255,255,0.12)';
      btn.style.background = isAct ? 'rgba(16,185,129,0.24)' : 'rgba(15,23,42,0.45)';
      btn.style.color = isAct ? '#6ee7b7' : '#cbd5e1';
    });
  },

  updateCustomLinesCount() {
    const ta = document.getElementById('ltCustomWordsTextarea');
    const cnt = document.getElementById('ltCustomLineCounter');
    if (!ta || !cnt) return;
    const lines = ta.value.split('\n').map(s => s.replace(/^\d+[\.\)\-\s]+/, '').trim()).filter(Boolean);
    cnt.textContent = `Слов: ${lines.length}`;
  },
  async translateSingleRuWord(ruText) {
    const clean = ruText.trim();
    const low = clean.toLowerCase();

    const vCats = window.VoiceDataBase?.categories2?.[this.lang] || [];
    for (const cat of vCats) {
      const found = (cat.items || []).find(it => String(it.mean || '').toLowerCase().trim() === low);
      if (found && found.word) return { target: found.word, tr: found.tr || '' };
    }

    const db = window.WordsDataBase?.[this.lang] || {};
    const dictArr = Array.isArray(db.words) ? db.words : Object.values(db.words || {}).flat();
    const dictHit = dictArr.find(w => w && String(w.mean || '').toLowerCase().trim() === low);
    if (dictHit && dictHit.word) return { target: dictHit.word, tr: dictHit.tr || '' };

    const tl = this.lang === 'ko' ? 'ko' : 'en';
    try {
      const gUrl = 'https://googleapis.com' + tl + '&dt=t&q=' + encodeURIComponent(clean);
      const res = await fetch(gUrl);
      if (res.ok) {
        const data = await res.json();
        const translated = Array.isArray(data && data[0])
          ? data[0].map(part => (part && part[0]) || '').join('').trim()
          : '';
        if (translated) return { target: translated, tr: '' };
      }
    } catch (e) {}

    try {
      const mmUrl = 'https://translated.net' + encodeURIComponent(clean) + '&langpair=ru|' + tl;
      const mmRes = await fetch(mmUrl);
      if (mmRes.ok) {
        const mmData = await mmRes.json();
        const translated = String(mmData?.responseData?.translatedText || '').trim();
        if (translated) return { target: translated, tr: '' };
      }
    } catch (e) {}

    return { target: clean, tr: '' };
  },

  async generateCustomGroup() {
    const titleInp = document.getElementById('ltCustomGroupTitle');
    const sizeInp = document.getElementById('ltCustomGroupSizeVal');
    const ta = document.getElementById('ltCustomWordsTextarea');
    const btn = document.getElementById('ltCustomGenerateBtn');
    if (!ta || !btn) return;

    const lines = ta.value
      .split('\n')
      .map(s => s.replace(/^\d+[.)-\s]+/, '').trim())
      .filter(Boolean);

    if (!lines.length) {
      if (window.WordsPage) WordsPage.showToast('Впиши хотя бы одно слово столбиком', false);
      return;
    }

    const title = (titleInp?.value || '').trim() || `Группа №${this.activeGroupIdx + 1}`;
    const sessionSize = Number(sizeInp?.value) || 0;

    btn.disabled = true;
    btn.style.opacity = '0.75';

    const items = [];
    for (let i = 0; i < lines.length; i++) {
      btn.textContent = `✨ Переводим... (${i + 1} из ${lines.length})`;
      const trRes = await this.translateSingleRuWord(lines[i]);
      items.push({
        id: `cust_${this.lang}_${this.activeGroupIdx}_${Date.now()}_${i}`,
        prompt: lines[i],
        target: trRes.target,
        tr: trRes.tr || ''
      });
    }

    this.saveCustomGroupForDoor(this.activeGroupIdx, {
      title,
      sessionSize,
      cursor: 0,
      items
    });

    if (window.WordsPage) WordsPage.showToast(`Группа «${title}» создана (${items.length} слов)!`, true);

    const root = document.getElementById('appRoot');
    if (root) this.renderRoom(root);
  },
     updateRoomBubble() {
    const box = document.getElementById('ltRoomBubbleHost');
    const titleEl = document.getElementById('ltRoomProgressTitle');
    const s = this.session;
    if (!box || !s) return;

    if (titleEl) {
      const unlearnedStr = s.unlearnedCount ? ` • НЕ ВЫУЧЕНО: ${s.unlearnedCount}` : '';
      titleEl.textContent = `ПРОЙДЕНО: ${s.solved} ИЗ ${s.total} • ОШИБОК: ${s.totalMistakes}${unlearnedStr}`;
    }

    if (s.finished) {
      const isPerfect = s.totalMistakes === 0 && !s.unlearnedCount;
      const reward = isPerfect ? 10 : 5;
      box.innerHTML = `
        <div style="position:relative; background:radial-gradient(ellipse at 50% 35%, rgba(30,41,59,0.92), rgba(10,12,20,0.96)); border:1px solid ${isPerfect ? 'rgba(16,185,129,0.5)' : 'rgba(245,158,11,0.5)'}; border-radius:32px; padding:26px 24px; text-align:center; box-shadow:0 20px 50px rgba(0,0,0,0.75);">
          <div style="font-size:0.74rem; text-transform:uppercase; letter-spacing:1.2px; color:#34d399; font-weight:800; margin-bottom:6px;">✨ ИСПЫТАНИЕ ЗАВЕРШЕНО</div>
          <div style="font-size:1.2rem; font-weight:900; color:#fff; margin-bottom:8px;">${isPerfect ? 'Безупречно! Призрак отступил!' : 'Дверь открыта!'}</div>
          ${s.unlearnedCount ? `<div style="font-size:0.84rem; color:#fca5a5; margin-bottom:8px;">Не выучено слов: <b>${s.unlearnedCount}</b></div>` : ''}
          <div style="font-size:0.9rem; color:#fcd34d; font-weight:700; margin-bottom:16px;">Награда: +${reward} ⚡</div>
          <div style="display:flex; gap:10px; justify-content:center;">
            <button class="lt-btn-primary" style="padding:10px 16px; border-radius:14px;" onclick="VoicePage.render(document.getElementById('appRoot'), { scene: 'corridor' })">В коридор</button>
            <button class="lt-btn-secondary" style="padding:10px 16px; border-radius:14px;" onclick="VoicePage.renderRoom(document.getElementById('appRoot'))">Повторить</button>
          </div>
        </div>
      `;
      return;
    }

    const cur = (s.revealTarget && s.revealedItem) ? s.revealedItem : s.queue[0];
    if (!cur) return;

    const fails = cur.fails || 0;
    const isFailed3 = s.revealTarget && fails >= 3;
    const isListening = s.listening && !s.revealTarget && !s.textMode;

    const tint = isFailed3 ? '#f87171' : (s.revealTarget ? '#fbbf24' : (isListening ? '#34d399' : '#e2e8f0'));
    const glow = isFailed3 ? 'rgba(239,68,68,0.32)' : (s.revealTarget ? 'rgba(245,158,11,0.28)' : (isListening ? 'rgba(16,185,129,0.32)' : 'rgba(203,213,225,0.22)'));
    const micBg = isListening ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #ef4444, #b91c1c)';
    const micShadow = isListening ? '0 0 20px rgba(16,185,129,0.5)' : '0 0 16px rgba(239,68,68,0.38)';

    let centerContent = '';
    if (s.revealTarget) {
      const targetColor = isFailed3 ? '#fca5a5' : '#ffffff';
      centerContent = `
        <div style="font-size:${cur.target.length > 22 ? '21px' : '28px'}; font-weight:900; color:${targetColor}; line-height:1.15; text-shadow:0 2px 14px rgba(0,0,0,0.95);">${cur.target}</div>
        ${cur.tr ? `<div style="font-size:13px; color:${isFailed3 ? '#fecaca' : '#e2e8f0'}; margin-top:4px; font-weight:600; text-shadow:0 1px 8px rgba(0,0,0,0.9);">[${cur.tr}]</div>` : ''}
      `;
    } else {
      centerContent = `
        <div style="font-size:${cur.prompt.length > 26 ? '19px' : '24px'}; font-weight:800; color:#ffffff; line-height:1.2; text-shadow:0 2px 14px rgba(0,0,0,0.95);">${cur.prompt}</div>
        <div style="margin-top:5px; min-height:17px; font-size:12px; color:${s.lastHeard ? '#6ee7b7' : '#e2e8f0'}; opacity:0.85; font-style:${s.lastHeard ? 'normal' : 'italic'}; text-shadow:0 1px 8px rgba(0,0,0,0.9);">
          ${s.lastHeard ? `«${s.lastHeard}»` : (isListening ? 'Слушаю...' : 'Нажми на микрофон')}
        </div>
      `;
    }

      const flipIconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>`;
    let controlsHtml = '';
    if (s.textMode) {
      controlsHtml = `
        <div style="display:flex; gap:6px; margin-top:12px; width:235px; max-width:100%;">
          <input id="ltRoomTextInput" type="text" placeholder="Ответ..." onkeydown="if(event.key==='Enter') VoicePage.submitRoomText()" style="flex:1; min-width:0; padding:8px 11px; border-radius:12px; border:1px solid rgba(96,165,250,0.6); background:rgba(15,23,42,0.75); color:#fff; font-size:13px; outline:none;" />
          <button onclick="VoicePage.submitRoomText()" style="padding:8px 12px; border-radius:12px; border:none; background:#3b82f6; color:#fff; font-weight:800; font-size:13px; cursor:pointer;">OK</button>
          <button onclick="VoicePage.revealShadowHint()" title="Показать и озвучить" style="width:36px; border-radius:12px; border:1px solid rgba(255,255,255,0.22); background:rgba(30,41,59,0.55); color:#e2e8f0; display:flex; align-items:center; justify-content:center; cursor:pointer;">${flipIconSvg}</button>
        </div>
      `;
    } else {
      controlsHtml = `
        <div style="display:flex; gap:8px; margin-top:12px; width:205px; max-width:100%; align-items:stretch;">
          <button onclick="VoicePage.listenRoomWord()" title="${isListening ? 'Остановить' : 'Говорить'}" style="flex:1; height:40px; border-radius:14px; border:none; background:${micBg}; color:#ffffff; font-size:18px; display:flex; align-items:center; justify-content:center; cursor:pointer; box-shadow:${micShadow}; transition:all 0.2s;">
            🎙
          </button>
          <button onclick="VoicePage.revealShadowHint()" title="Перевернуть и озвучить" style="width:44px; height:40px; border-radius:14px; border:1px solid rgba(255,255,255,0.22); background:rgba(30,41,59,0.55); backdrop-filter:blur(6px); color:#e2e8f0; display:flex; align-items:center; justify-content:center; cursor:pointer; transition:all 0.2s;">
            ${flipIconSvg}
          </button>
        </div>
      `;
    }

    box.innerHTML = `
      <div style="position:relative; padding:48px 56px 60px; text-align:center;">
        <svg viewBox="0 0 460 290" preserveAspectRatio="none" style="position:absolute; inset:0; width:100%; height:100%; z-index:0; pointer-events:none; overflow:visible;">
          <defs>
            <filter id="airyMistBlur" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="14" />
            </filter>
            <filter id="airyPuffBlur" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" />
            </filter>

            <radialGradient id="mistVapor" cx="45%" cy="30%" r="65%">
              <stop offset="0%" stop-color="${tint}" stop-opacity="0.26" />
              <stop offset="50%" stop-color="#94a3b8" stop-opacity="0.18" />
              <stop offset="85%" stop-color="#475569" stop-opacity="0.08" />
              <stop offset="100%" stop-color="#1e293b" stop-opacity="0" />
            </radialGradient>

            <radialGradient id="mistCenter" cx="50%" cy="48%" r="55%">
              <stop offset="0%" stop-color="#0f172a" stop-opacity="0.62" />
              <stop offset="65%" stop-color="#1e293b" stop-opacity="0.34" />
              <stop offset="100%" stop-color="#334155" stop-opacity="0" />
            </radialGradient>
          </defs>

          <!-- Внешнее воздушное свечение -->
          <g filter="url(#airyMistBlur)">
            <ellipse cx="230" cy="130" rx="190" ry="95" fill="${glow}" />
            <circle cx="155" cy="72" r="58" fill="${tint}" opacity="0.16" />
            <circle cx="242" cy="58" r="68" fill="${tint}" opacity="0.18" />
            <circle cx="326" cy="80" r="54" fill="${tint}" opacity="0.15" />
          </g>

          <!-- Полупрозрачные клубы дымки -->
          <g filter="url(#airyPuffBlur)">
            <circle cx="152" cy="74" r="54" fill="url(#mistVapor)" />
            <circle cx="236" cy="58" r="64" fill="url(#mistVapor)" />
            <circle cx="316" cy="78" r="52" fill="url(#mistVapor)" />
            <circle cx="96" cy="126" r="56" fill="url(#mistVapor)" />
            <circle cx="364" cy="128" r="56" fill="url(#mistVapor)" />
            <circle cx="136" cy="176" r="52" fill="url(#mistVapor)" />
            <circle cx="234" cy="184" r="60" fill="url(#mistVapor)" />
            <circle cx="328" cy="174" r="50" fill="url(#mistVapor)" />

            <!-- Полупрозрачная сердцевина для контраста текста -->
            <ellipse cx="230" cy="128" rx="165" ry="78" fill="url(#mistCenter)" />

            <!-- Тающий шлейф пара к призраку -->
            <ellipse cx="94" cy="234" rx="22" ry="13" fill="url(#mistVapor)" />
            <ellipse cx="64" cy="256" rx="14" ry="8.5" fill="url(#mistVapor)" />
            <ellipse cx="42" cy="272" rx="8" ry="5" fill="url(#mistVapor)" />
          </g>
        </svg>

        <div style="position:relative; z-index:1; display:flex; flex-direction:column; align-items:center; justify-content:center;">
          <div style="min-height:60px; display:flex; flex-direction:column; align-items:center; justify-content:center;">
            ${centerContent}
          </div>

          ${controlsHtml}
        </div>
      </div>

      <div style="text-align:center; margin-top:2px;">
        <button onclick="VoicePage.toggleRoomInputMode()" style="background:none; border:none; color:#94a3b8; font-size:11px; font-weight:700; letter-spacing:0.5px; cursor:pointer; text-transform:uppercase; padding:4px 10px;">
          ${s.textMode ? '🎙 Вернуться к голосу' : '⌨️ Вводить ответы'}
        </button>
      </div>
    `;
  },
    initRoomEngine() {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    const stage = document.getElementById('ltRoomStage');
    const canvas = document.getElementById('ltRoomCanvas');
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    const w = (canvas.width = stage.clientWidth);
    const h = (canvas.height = stage.clientHeight);

    const dust = Array.from({ length: 55 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: 1 + Math.random() * 1.8, vx: (Math.random() - 0.5) * 0.25, vy: -0.08 - Math.random() * 0.22,
      alpha: 0.2 + Math.random() * 0.6
    }));

    const mist = Array.from({ length: 14 }, (_, i) => ({
      x: (w / 7) * i, y: h * (0.72 + (i % 4) * 0.06),
      rx: 180 + Math.random() * 150, ry: 24 + Math.random() * 18,
      speed: (0.2 + Math.random() * 0.25) * (i % 2 === 0 ? 1 : -1), alpha: 0.09 + Math.random() * 0.08
    }));

    let tick = 0;
    const loop = () => {
      if (!document.getElementById('ltRoomCanvas')) return;
      tick += 0.025;

      // Стены пыльной комнаты с ободранными обоями
      const wallG = ctx.createRadialGradient(w * 0.25, h * 0.35, 30, w * 0.45, h * 0.5, w * 0.8);
      wallG.addColorStop(0, '#16222c');
      wallG.addColorStop(0.55, '#0b1016');
      wallG.addColorStop(1, '#040508');
      ctx.fillStyle = wallG;
      ctx.fillRect(0, 0, w, h);

      // Трещины и обрывки старых обоев на стенах
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.lineWidth = 1.5;
      for (let x = 40; x < w; x += 68) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h * 0.84); ctx.stroke();
      }

      // Деревянный пол комнаты
      const floorG = ctx.createLinearGradient(0, h * 0.84, 0, h);
      floorG.addColorStop(0, '#07090d');
      floorG.addColorStop(1, '#141923');
      ctx.fillStyle = floorG;
      ctx.fillRect(0, h * 0.84, w, h * 0.16);
      ctx.strokeStyle = 'rgba(0,0,0,0.75)';
      for (let px = -w * 0.2; px < w * 1.2; px += 52) {
        ctx.beginPath(); ctx.moveTo(w * 0.5 + (px - w * 0.5) * 0.78, h * 0.84); ctx.lineTo(px, h); ctx.stroke();
      }

      // Открытое окно слева с ночным небом, луной и косым лучом света
      const wx = w * 0.09, wy = h * 0.12, ww = 165, wh = 285;
      const winAura = ctx.createRadialGradient(wx + ww / 2, wy + wh / 2, 15, wx + ww / 2, wy + wh / 2, 290);
      winAura.addColorStop(0, 'rgba(186, 230, 253, 0.35)');
      winAura.addColorStop(0.55, 'rgba(22, 78, 99, 0.14)');
      winAura.addColorStop(1, 'rgba(4, 5, 8, 0)');
      ctx.fillStyle = winAura;
      ctx.fillRect(0, 0, w * 0.58, h * 0.88);

      ctx.fillStyle = '#0c2736';
      ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.arc(wx + 48, wy + 58, 22, 0, Math.PI * 2); ctx.fill();

      // Рама открытого окна и переплёт
      ctx.strokeStyle = '#070a0f';
      ctx.lineWidth = 7;
      ctx.strokeRect(wx, wy, ww, wh);
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh * 0.45); ctx.lineTo(wx + ww, wy + wh * 0.45); ctx.stroke();

      // Колышущиеся на ветру рваные занавески
      const sway = Math.sin(tick * 1.4) * 12;
      ctx.fillStyle = 'rgba(15, 23, 32, 0.86)';
      ctx.beginPath();
      ctx.moveTo(wx - 14, wy - 6); ctx.lineTo(wx + 34, wy - 6);
      ctx.quadraticCurveTo(wx + 18 + sway, wy + wh * 0.5, wx + 42 + sway * 1.4, wy + wh + 18);
      ctx.lineTo(wx - 16, wy + wh + 18); ctx.closePath(); ctx.fill();

      ctx.beginPath();
      ctx.moveTo(wx + ww - 34, wy - 6); ctx.lineTo(wx + ww + 14, wy - 6);
      ctx.lineTo(wx + ww + 16, wy + wh + 18);
      ctx.quadraticCurveTo(wx + ww - 18 + sway, wy + wh * 0.5, wx + ww - 34, wy - 6);
      ctx.closePath(); ctx.fill();

      // Косой луч лунного света на пол
      ctx.fillStyle = 'rgba(186, 230, 253, 0.07)';
      ctx.beginPath();
      ctx.moveTo(wx, wy + wh); ctx.lineTo(wx + ww, wy + wh);
      ctx.lineTo(wx + ww + 240, h * 0.96); ctx.lineTo(wx + 35, h * 0.96);
      ctx.closePath(); ctx.fill();

      // Густая паутина в углах комнаты и на окне
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.18)';
      ctx.lineWidth = 1;
      for (let r = 24; r <= 144; r += 24) {
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI / 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(w, 0, r, Math.PI / 2, Math.PI); ctx.stroke();
      }

      // ЖУТКИЙ ПРИЗРАК-ЭКЗАМЕНАТОР В ЦЕНТРЕ КОМНАТЫ
      const isAngry = this.session?.mood === 'angry';
      const isPleased = this.session?.mood === 'pleased';
      const gx = w * 0.42 + Math.sin(tick * 1.1) * 14 + (isAngry ? Math.sin(tick * 28) * 5 : 0);
      const gy = h * 0.48 + Math.cos(tick * 1.5) * 10;

      ctx.save();
      ctx.translate(gx, gy);

      // Призрачная аура (багровая в ярости, бирюзовая в покое)
      const gAura = ctx.createRadialGradient(0, 0, 12, 0, 10, 145);
      gAura.addColorStop(0, isAngry ? 'rgba(239, 68, 68, 0.45)' : (isPleased ? 'rgba(16, 185, 129, 0.35)' : 'rgba(148, 163, 184, 0.24)'));
      gAura.addColorStop(1, 'rgba(5, 7, 11, 0)');
      ctx.fillStyle = gAura;
      ctx.beginPath(); ctx.arc(0, 10, 145, 0, Math.PI * 2); ctx.fill();

      // Многослойное дымчатое тело призрака
      for (let layer = 0; layer < 3; layer++) {
        const wv = Math.sin(tick * 2.4 + layer) * 12;
        const bodyG = ctx.createLinearGradient(0, -85, 0, 125);
        bodyG.addColorStop(0, isAngry ? `rgba(254, 202, 202, ${0.42 - layer * 0.08})` : `rgba(226, 232, 240, ${0.42 - layer * 0.08})`);
        bodyG.addColorStop(0.6, `rgba(100, 116, 139, ${0.22 - layer * 0.04})`);
        bodyG.addColorStop(1, 'rgba(5, 7, 11, 0)');
        ctx.fillStyle = bodyG;
        ctx.beginPath();
        ctx.moveTo(0, -88);
        ctx.bezierCurveTo(-44 - layer * 5, -86, -48 + wv, -22, -68 + wv * 1.3, 35);
        ctx.quadraticCurveTo(-36, 36, -32 + wv, 115);
        ctx.quadraticCurveTo(-10, 92, 6 - wv, 128);
        ctx.quadraticCurveTo(24, 94, 36 - wv, 116);
        ctx.quadraticCurveTo(42, 38, 68 - wv * 1.3, 32);
        ctx.bezierCurveTo(48 - wv, -22, 44 + layer * 5, -86, 0, -88);
        ctx.fill();
      }

      // Светящиеся алые глаза призрака
      ctx.fillStyle = isAngry ? '#ff1e1e' : (isPleased ? '#34d399' : '#ef4444');
      ctx.shadowBlur = isAngry ? 22 : 12;
      ctx.shadowColor = isAngry ? '#ef4444' : '#dc2626';
      ctx.beginPath();
      ctx.ellipse(-15, -44, isAngry ? 7.5 : 5.5, isAngry ? 4.5 : 7.5, isAngry ? 0.25 : 0, 0, Math.PI * 2);
      ctx.ellipse(15, -44, isAngry ? 7.5 : 5.5, isAngry ? 4.5 : 7.5, isAngry ? -0.25 : 0, 0, Math.PI * 2);
      ctx.fill();

      // ЗЛОБНЫЙ ОСКАЛ при ошибке (или мрачный рот)
      if (isAngry) {
        ctx.fillStyle = '#090204';
        ctx.beginPath();
        ctx.moveTo(-24, -18);
        ctx.quadraticCurveTo(0, -6, 24, -18);
        ctx.quadraticCurveTo(18, 12, 0, 14);
        ctx.quadraticCurveTo(-18, 12, -24, -18);
        ctx.closePath();
        ctx.fill();

        // Острые зубы оскала
        ctx.fillStyle = '#f8fafc';
        [-16, -8, 0, 8, 16].forEach(tx => {
          ctx.beginPath();
          ctx.moveTo(tx - 3, -15); ctx.lineTo(tx, -5); ctx.lineTo(tx + 3, -15);
          ctx.closePath(); ctx.fill();
          ctx.beginPath();
          ctx.moveTo(tx - 2.5, 9); ctx.lineTo(tx, 1); ctx.lineTo(tx + 2.5, 9);
          ctx.closePath(); ctx.fill();
        });
      } else {
        ctx.fillStyle = 'rgba(9, 11, 16, 0.75)';
        ctx.beginPath(); ctx.ellipse(0, -16, 6, 9, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // Клубы пыли в лунном свете
      dust.forEach(p => {
        p.x += p.vx + Math.sin(tick + p.y * 0.01) * 0.16;
        p.y += p.vy;
        if (p.y < 10) { p.y = h * 0.84; p.x = Math.random() * w; }
        ctx.fillStyle = `rgba(224, 242, 254, ${p.alpha})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      });

      // Стелющийся туман по полу
      mist.forEach(f => {
        f.x += f.speed;
        if (f.x - f.rx > w) f.x = -f.rx;
        if (f.x + f.rx < 0) f.x = w + f.rx;
        const fg = ctx.createRadialGradient(f.x, f.y, 10, f.x, f.y, f.rx);
        fg.addColorStop(0, `rgba(148, 163, 184, ${f.alpha})`);
        fg.addColorStop(1, 'rgba(5, 7, 11, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.ellipse(f.x, f.y, f.rx, f.ry, 0, 0, Math.PI * 2); ctx.fill();
      });

      this.animFrameId = requestAnimationFrame(loop);
    };
    this.animFrameId = requestAnimationFrame(loop);
  }
};
