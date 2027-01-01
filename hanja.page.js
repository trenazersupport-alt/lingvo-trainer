/* --- РАЗДЕЛ «ЧАЩА ДРЕВНИХ КОРНЕЙ (ХАНЧА)» (hanja.page.js) --- */
window.HanjaPage = {
  topic: 'all',
  search: '',
  selectedRootId: null,
  sealedIds: new Set(JSON.parse(localStorage.getItem('lt_sealed_hanja') || '[]')),
  animFrameId: null,
  lanternPhysics: [],
  forestTrees: [],
  mouse: { x: 0, y: 0, targetX: 0, targetY: 0 },

  async render(root) {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    AppState.selectedLang = 'ko';
    document.body.classList.remove('theme-ko', 'theme-en');
    document.body.classList.add('theme-ko');

    if (!window.HanjaDataBase && !document.getElementById('ltHanjaDataScript')) {
      await new Promise(resolve => {
        const s = document.createElement('script');
        s.id = 'ltHanjaDataScript';
        s.src = 'hanja.data.js?v=' + Date.now();
        s.onload = resolve;
        s.onerror = resolve;
        document.head.appendChild(s);
      });
    }

    const topics = window.HanjaDataBase?.topics || [];
    const allRoots = window.HanjaDataBase?.roots || [];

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

    if (!this.selectedRootId || !filtered.some(r => r.id === this.selectedRootId)) {
      this.selectedRootId = filtered[0]?.id || null;
    }

    const activeRoot = filtered.find(r => r.id === this.selectedRootId) || null;
    const anchorPoints = [
      { x: 13, y: 20, rope: 44 }, { x: 27, y: 14, rope: 64 },
      { x: 42, y: 22, rope: 42 }, { x: 58, y: 13, rope: 68 },
      { x: 73, y: 21, rope: 48 }, { x: 87, y: 16, rope: 58 },
      { x: 18, y: 45, rope: 52 }, { x: 34, y: 40, rope: 62 },
      { x: 50, y: 47, rope: 44 }, { x: 66, y: 39, rope: 60 },
      { x: 82, y: 46, rope: 48 }, { x: 48, y: 67, rope: 40 }
    ];

    const topicsHtml = topics.map(t => {
      const isActive = this.topic === t.id;
      return `<button type="button" onclick="HanjaPage.setTopic('${t.id}')" style="padding:7px 14px; border-radius:0; font-size:0.78rem; font-weight:700; text-transform:uppercase; letter-spacing:0.8px; cursor:pointer; border:1px solid ${isActive ? '#dc2626' : 'rgba(255,255,255,0.14)'}; background:${isActive ? 'rgba(220,38,38,0.28)' : 'rgba(12,14,20,0.85)'}; color:${isActive ? '#fff' : '#9ca3af'}; box-shadow:${isActive ? '0 0 14px rgba(220,38,38,0.35)' : 'none'};">${t.title}</button>`;
    }).join('');

    const lanternsHtml = filtered.map((r, idx) => {
      const pt = anchorPoints[idx % anchorPoints.length];
      const isSelected = r.id === this.selectedRootId;
      const isSealed = this.sealedIds.has(r.id);
      const glow = isSelected ? '#dc2626' : (isSealed ? '#10b981' : '#f59e0b');
      const border = isSelected ? '#dc2626' : (isSealed ? 'rgba(16,185,129,0.75)' : 'rgba(220,38,38,0.5)');
      return `<div class="lt-forest-lantern" data-id="${r.id}" onclick="HanjaPage.selectRoot('${r.id}')" onmouseenter="HanjaPage.nudgeLantern(${idx}, 0.055)" style="position:absolute; left:${pt.x}%; top:${pt.y}%; transform:translate(-50%,0); z-index:${isSelected ? 15 : 9}; cursor:pointer; user-select:none;">
        <div class="lt-lantern-swing" id="lt-swing-${idx}" style="transform-origin:top center; display:flex; flex-direction:column; align-items:center;">
          <div style="width:2px; height:${pt.rope}px; background:linear-gradient(to bottom, rgba(15,17,23,0.9), ${border});"></div>
          <div style="width:28px; height:4px; background:#090a0f; border:1px solid ${border};"></div>
          <div style="width:42px; height:6px; background:#12151e; border:1px solid ${border};"></div>
          <div style="position:relative; width:64px; height:78px; background:radial-gradient(circle at 50% 45%, ${isSelected ? 'rgba(220,38,38,0.48)' : (isSealed ? 'rgba(16,185,129,0.32)' : 'rgba(245,158,11,0.18)')}, rgba(10,12,18,0.95)); border:1px solid ${border}; box-shadow:0 0 ${isSelected ? '34px' : '18px'} ${glow}66, inset 0 0 18px ${glow}44; display:flex; flex-direction:column; align-items:center; justify-content:center;">
            <div style="position:absolute; inset:0; background:linear-gradient(90deg, transparent 32%, rgba(0,0,0,0.45) 33%, transparent 35%, transparent 65%, rgba(0,0,0,0.45) 66%, transparent 68%); pointer-events:none;"></div>
            ${isSealed ? '<span style="position:absolute; top:3px; right:4px; font-size:0.65rem; color:#10b981;">✦</span>' : ''}
            <div style="font-size:2.05rem; font-weight:900; color:#fff; text-shadow:0 0 14px ${glow}; line-height:1; position:relative; z-index:2;">${r.hanja}</div>
            <div style="font-size:0.72rem; font-weight:700; color:#fca5a5; margin-top:4px; position:relative; z-index:2;">${r.hangul} · ${r.tr}</div>
          </div>
          <div style="width:44px; height:5px; background:#12151e; border:1px solid ${border};"></div>
          <div style="width:2px; height:16px; background:${glow}; box-shadow:0 0 10px ${glow};"></div>
        </div>
      </div>`;
    }).join('');
    const inspectorHtml = activeRoot ? (() => {
      const isSealed = this.sealedIds.has(activeRoot.id);
      const wordsHtml = (activeRoot.words || []).map(w => {
        const safeW = w.word.replace(/'/g, "\\'");
        return `<div style="padding:10px 12px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.1); border-left:2px solid #dc2626; display:flex; flex-direction:column; gap:6px;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
            <div>
              <span style="font-size:1.05rem; font-weight:800; color:#fff;">${w.word}</span>
              <span style="font-size:0.8rem; color:#f87171; margin-left:6px;">[${w.tr}]</span>
              <div style="font-size:0.86rem; color:#e5e7eb; margin-top:2px;">${w.mean}</div>
            </div>
            <div style="display:flex; gap:4px; flex-shrink:0;">
              <button class="lt-icon-btn" style="padding:4px 7px; font-size:0.72rem; border-radius:0;" onclick="HanjaPage.speak('${safeW}')">Звук</button>
              <button class="lt-icon-btn" style="padding:4px 7px; font-size:0.72rem; border-radius:0;" onclick="HanjaPage.checkSpeech('${safeW}')">Микр.</button>
              <button class="lt-icon-btn" style="padding:4px 7px; font-size:0.72rem; border-radius:0;" onclick="HanjaPage.saveToDict('${activeRoot.id}', '${safeW}')">+ Словарь</button>
            </div>
          </div>
          <div style="font-size:0.75rem; color:#9ca3af; background:rgba(12,14,20,0.7); padding:4px 8px; border:1px solid rgba(255,255,255,0.06);">
            Формула: <span style="color:#fcd34d; font-weight:600;">${w.formula}</span>
          </div>
        </div>`;
      }).join('');

      return `<div style="display:flex; flex-direction:column; gap:14px;">
        <div style="display:flex; align-items:center; gap:14px; padding-bottom:12px; border-bottom:1px solid rgba(220,38,38,0.35);">
          <div style="width:68px; height:68px; background:rgba(220,38,38,0.16); border:1px solid #dc2626; box-shadow:0 0 20px rgba(220,38,38,0.3); display:flex; align-items:center; justify-content:center; font-size:2.4rem; font-weight:900; color:#fff; flex-shrink:0;">${activeRoot.hanja}</div>
          <div style="min-width:0; flex:1;">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <span style="font-size:1.3rem; font-weight:800; color:#fff;">${activeRoot.hangul}</span>
              <span style="font-size:0.85rem; color:#f87171; font-weight:700;">[${activeRoot.tr}]</span>
              <span style="font-size:0.72rem; color:#9ca3af; background:rgba(255,255,255,0.06); padding:2px 6px; border:1px solid rgba(255,255,255,0.1);">Черт: ${activeRoot.strokes}</span>
            </div>
            <div style="font-size:0.98rem; font-weight:700; color:#fcd34d; margin-top:4px;">${activeRoot.meaning}</div>
          </div>
        </div>
        <div style="font-size:0.82rem; color:#cbd5e1; background:rgba(220,38,38,0.08); border-left:2px solid #dc2626; padding:8px 10px;">${activeRoot.hint}</div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="lt-btn-secondary" style="padding:7px 12px; border-radius:0; font-size:0.8rem;" onclick="HanjaPage.speak('${activeRoot.hangul}')">Озвучить слог</button>
          <button class="lt-btn-primary" style="padding:7px 12px; border-radius:0; font-size:0.8rem; ${isSealed ? 'background:rgba(16,185,129,0.22); border-color:#10b981;' : ''}" onclick="HanjaPage.sealRoot('${activeRoot.id}')">${isSealed ? '✦ Корень запечатан' : 'Запечатать (+5 👻)'}</button>
        </div>
        <div style="font-size:0.74rem; text-transform:uppercase; letter-spacing:0.8px; color:#9ca3af; font-weight:700;">Слова, проросшие из корня (${(activeRoot.words || []).length}):</div>
        <div style="display:flex; flex-direction:column; gap:8px; max-height:360px; overflow-y:auto; padding-right:4px;">${wordsHtml}</div>
      </div>`;
    })() : '<div style="padding:24px; text-align:center; color:#9ca3af;">В чаще не найдено корней по вашему запросу.</div>';

    const activeIdx = filtered.findIndex(r => r.id === this.selectedRootId);
    const activePt = activeIdx >= 0 ? anchorPoints[activeIdx % anchorPoints.length] : null;

    root.innerHTML = `<style>
      @keyframes ltGhostFloat { 0%,100% { transform: translateY(0px) rotate(-1deg); } 50% { transform: translateY(-16px) rotate(1.5deg); } }
      .lt-smoke-ghost { animation: ltGhostFloat 5.2s ease-in-out infinite; }
      @media (max-width: 960px) { .lt-hanja-grid { grid-template-columns: 1fr !important; } .lt-forest-stage { height: 480px !important; } }
    </style>
    <div style="width:100%; max-width:1280px; margin:0 auto;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:14px; padding:14px 18px; background:rgba(12,14,20,0.9); backdrop-filter:blur(12px); border:1px solid rgba(220,38,38,0.4); border-radius:0;">
        <div>
          <h2 style="font-size:1.15rem; margin:0; letter-spacing:0.6px;">ЧАЩА ДРЕВНИХ КОРНЕЙ · ХАНЧА (漢字)</h2>
          <div style="font-size:0.8rem; color:#9ca3af; margin-top:2px;">Изучено корней: <span style="color:#10b981; font-weight:700;">${this.sealedIds.size}</span> из ${allRoots.length}</div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="lt-btn-primary" style="padding:7px 14px; border-radius:0;" onclick="HanjaPage.openQuizModal()">👻 Ритуал слияния (+10 👻)</button>
          <button class="lt-btn-secondary" style="padding:7px 14px; border-radius:0;" onclick="Router.go('\\/courses\\/', { lang: 'ko' })">← К курсу</button>
        </div>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
        <div style="display:flex; flex-wrap:wrap; gap:6px;">${topicsHtml}</div>
        <input type="search" value="${this.search}" oninput="HanjaPage.setSearch(this.value)" placeholder="Поиск по иероглифу, слогу или слову..." class="lt-input" style="max-width:290px; border-radius:0;" />
      </div>
      <div class="lt-hanja-grid" style="display:grid; grid-template-columns:1.38fr 1fr; gap:16px; align-items:stretch;">
        <div id="ltForestStage" class="lt-forest-stage" style="position:relative; height:640px; background:#050609; border:1px solid rgba(220,38,38,0.5); overflow:hidden;">
          <canvas id="ltForestCanvas" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:2;"></canvas>
          <div class="lt-smoke-ghost" onclick="HanjaPage.openQuizModal()" title="Сразиться с Духом Чащи (+10 👻)" style="position:absolute; right:22px; bottom:30px; width:124px; height:158px; z-index:12; cursor:pointer;">
            <svg viewBox="0 0 160 200" style="width:100%; height:100%; overflow:visible;">
              <defs>
                <filter id="ltGhostSmoke" x="-35%" y="-35%" width="170%" height="170%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.02 0.045" numOctaves="4" seed="7">
                    <animate attributeName="baseFrequency" dur="6s" values="0.02 0.045; 0.035 0.07; 0.02 0.045" repeatCount="indefinite"/>
                  </feTurbulence>
                  <feDisplacementMap in="SourceGraphic" scale="16"/>
                </filter>
                <radialGradient id="ltGhostAura" cx="50%" cy="45%" r="50%">
                  <stop offset="0%" stop-color="#dc2626" stop-opacity="0.35"/><stop offset="100%" stop-color="#dc2626" stop-opacity="0"/>
                </radialGradient>
                <linearGradient id="ltGhostCloak" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#f1f5f9" stop-opacity="0.82"/><stop offset="55%" stop-color="#94a3b8" stop-opacity="0.38"/><stop offset="100%" stop-color="#dc2626" stop-opacity="0"/>
                </linearGradient>
              </defs>
              <circle cx="80" cy="85" r="72" fill="url(#ltGhostAura)"/>
              <path filter="url(#ltGhostSmoke)" fill="url(#ltGhostCloak)" d="M80,16 C48,16 32,48 34,88 C18,108 12,134 26,154 C36,138 42,164 56,178 C66,162 74,184 84,172 C96,186 108,164 118,176 C130,158 134,132 146,148 C152,126 138,102 126,86 C128,46 110,16 80,16 Z"/>
              <ellipse cx="64" cy="64" rx="5" ry="7" fill="#ef4444"/><ellipse cx="94" cy="64" rx="5" ry="7" fill="#ef4444"/>
            </svg>
            <div style="position:absolute; bottom:-6px; left:50%; transform:translateX(-50%); white-space:nowrap; font-size:0.68rem; font-weight:700; color:#fca5a5; background:rgba(12,14,20,0.88); border:1px solid rgba(220,38,38,0.55); padding:2px 7px;">Дух Чащи</div>
          </div>
          <div style="position:absolute; inset:0; z-index:9;">${lanternsHtml}</div>
        </div>
        <div style="background:rgba(12,14,20,0.92); backdrop-filter:blur(14px); border:1px solid rgba(220,38,38,0.45); border-radius:0; padding:18px; max-height:640px; display:flex; flex-direction:column;">
          ${inspectorHtml}
        </div>
      </div>
    </div>`;
    this.initForestEngine(filtered.length, activePt);
  },
  generateForestData(w, h) {
    const growTree = (x, y, len, angle, depth, width, layer) => {
      const endX = x + Math.cos(angle) * len;
      const endY = y + Math.sin(angle) * len;
      const cpX = (x + endX) / 2 + (Math.random() - 0.5) * len * 0.25;
      const cpY = (y + endY) / 2 + (Math.random() - 0.5) * len * 0.15;
      const branches = [{ x, y, cpX, cpY, endX, endY, width, layer }];
      if (depth > 0) {
        const count = depth > 3 ? 2 : (Math.random() > 0.35 ? 2 : 1);
        for (let i = 0; i < count; i++) {
          const spread = (i === 0 ? -1 : 1) * (0.28 + Math.random() * 0.26);
          branches.push(...growTree(endX, endY, len * (0.72 + Math.random() * 0.12), angle + spread, depth - 1, width * 0.66, layer));
        }
      }
      return branches;
    };
    const trees = [];
    [0.12, 0.32, 0.52, 0.72, 0.89].forEach(rx => {
      trees.push(...growTree(w * rx, h + 10, h * (0.18 + Math.random() * 0.05), -Math.PI / 2 + (Math.random() - 0.5) * 0.12, 4, 14, 0));
    });
    [0.06, 0.26, 0.48, 0.68, 0.93].forEach(rx => {
      trees.push(...growTree(w * rx, h + 15, h * (0.22 + Math.random() * 0.06), -Math.PI / 2 + (Math.random() - 0.5) * 0.15, 5, 22, 1));
    });
    const mushrooms = Array.from({ length: 18 }, () => ({
      x: Math.random() * w,
      y: h - 18 - Math.random() * 38,
      r: 2.5 + Math.random() * 3.5,
      color: Math.random() > 0.45 ? '#dc2626' : '#10b981',
      phase: Math.random() * Math.PI * 2
    }));
    const fogPuffs = Array.from({ length: 14 }, (_, i) => ({
      x: (w / 10) * i,
      y: h - 30 - Math.random() * 85,
      rx: 130 + Math.random() * 140,
      ry: 28 + Math.random() * 25,
      speed: (0.18 + Math.random() * 0.25) * (i % 2 === 0 ? 1 : -1),
      alpha: 0.06 + Math.random() * 0.08
    }));
    return { trees, mushrooms, fogPuffs };
  },

  initForestEngine(lanternCount, activePt) {
    const stage = document.getElementById('ltForestStage');
    const canvas = document.getElementById('ltForestCanvas');
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    const w = (canvas.width = stage.clientWidth);
    const h = (canvas.height = stage.clientHeight);
    const scene = this.generateForestData(w, h);
    this.lanternPhysics = Array.from({ length: lanternCount }, (_, i) => ({ angle: (Math.random() - 0.5) * 0.08, vel: 0, phase: i * 0.7 }));
    const particles = Array.from({ length: 55 }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.3, vy: -0.15 - Math.random() * 0.4,
      isCrimson: Math.random() > 0.35, alpha: 0.25 + Math.random() * 0.65
    }));
    stage.onmousemove = (e) => {
      const rect = stage.getBoundingClientRect();
      this.mouse.targetX = (e.clientX - rect.left) / rect.width - 0.5;
      this.mouse.targetY = (e.clientY - rect.top) / rect.height - 0.5;
    };
    let tick = 0;
    const loop = () => {
      if (!document.getElementById('ltForestCanvas')) return;
      tick += 0.018;
      this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.07;
      this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.07;
      const px = this.mouse.x * 24;
      const py = this.mouse.y * 14;
      const wind = Math.sin(tick * 0.9) * 0.00045;
      this.lanternPhysics.forEach((p, idx) => {
        const el = document.getElementById(`lt-swing-${idx}`);
        if (!el) return;
        p.vel = (p.vel - 0.018 * p.angle + wind * Math.cos(p.phase)) * 0.985;
        p.angle += p.vel;
        el.style.transform = `rotate(${p.angle}rad)`;
      });
      const sky = ctx.createRadialGradient(w * 0.5 - px * 0.4, h * 0.22 - py * 0.4, 20, w * 0.5, h * 0.3, h * 0.95);
      sky.addColorStop(0, '#3b0d16');
      sky.addColorStop(0.45, '#121520');
      sky.addColorStop(1, '#040508');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      const mx = w * 0.5 - px * 0.5;
      const my = h * 0.21 - py * 0.5;
      const moonHalo = ctx.createRadialGradient(mx, my, 15, mx, my, 150);
      moonHalo.addColorStop(0, 'rgba(254, 202, 202, 0.95)');
      moonHalo.addColorStop(0.28, 'rgba(220, 38, 38, 0.35)');
      moonHalo.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = moonHalo;
      ctx.beginPath(); ctx.arc(mx, my, 150, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fee2e2';
      ctx.beginPath(); ctx.arc(mx, my, 38, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      [-0.22, 0.04, 0.26].forEach((offset, i) => {
        const rayGrad = ctx.createLinearGradient(mx, my, mx + w * offset, h);
        rayGrad.addColorStop(0, 'rgba(220, 38, 38, 0.07)');
        rayGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(mx - 20, my);
        ctx.lineTo(mx + 20, my);
        ctx.lineTo(mx + w * offset + 95 + Math.sin(tick + i) * 18, h);
        ctx.lineTo(mx + w * offset - 95 + Math.sin(tick + i) * 18, h);
        ctx.closePath(); ctx.fill();
      });
      ctx.restore();
      scene.trees.forEach(b => {
        const shift = b.layer === 0 ? px * 0.55 : px * 1.1;
        ctx.strokeStyle = b.layer === 0 ? '#0c0f17' : '#050609';
        ctx.lineWidth = b.width;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(b.x - shift, b.y);
        ctx.quadraticCurveTo(b.cpX - shift, b.cpY, b.endX - shift, b.endY);
        ctx.stroke();
      });
      if (activePt) {
        const tx = (activePt.x / 100) * w;
        const ty = (activePt.y / 100) * h + 75;
        ctx.save();
        ctx.strokeStyle = 'rgba(220, 38, 38, 0.35)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(w * 0.5 - px, h);
        ctx.bezierCurveTo(w * 0.48 - px, h * 0.72, tx, ty + 110, tx, ty);
        ctx.stroke();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([14, 24]);
        ctx.lineDashOffset = -tick * 45;
        ctx.shadowBlur = 12;
        ctx.shadowColor = '#dc2626';
        ctx.stroke();
        ctx.restore();
      }
      scene.mushrooms.forEach(m => {
        const pulse = 0.5 + 0.5 * Math.sin(tick * 2 + m.phase);
        ctx.save();
        ctx.fillStyle = m.color;
        ctx.globalAlpha = 0.35 + pulse * 0.55;
        ctx.shadowBlur = 12;
        ctx.shadowColor = m.color;
        ctx.beginPath();
        ctx.arc(m.x - px * 1.1, m.y, m.r, Math.PI, 0);
        ctx.fill();
        ctx.restore();
      });
      scene.fogPuffs.forEach(f => {
        f.x += f.speed;
        if (f.x - f.rx > w) f.x = -f.rx;
        if (f.x + f.rx < 0) f.x = w + f.rx;
        const fg = ctx.createRadialGradient(f.x, f.y, 10, f.x, f.y, f.rx);
        fg.addColorStop(0, `rgba(148, 163, 184, ${f.alpha})`);
        fg.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.ellipse(f.x, f.y, f.rx, f.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      particles.forEach(pt => {
        pt.x += pt.vx + Math.sin(tick + pt.y * 0.01) * 0.22;
        pt.y += pt.vy;
        if (pt.y < -10) { pt.y = h + 10; pt.x = Math.random() * w; }
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = pt.isCrimson ? `rgba(220,38,38,${pt.alpha})` : `rgba(252,211,77,${pt.alpha})`;
        ctx.fill();
      });
      this.animFrameId = requestAnimationFrame(loop);
    };
    this.animFrameId = requestAnimationFrame(loop);
  },

  nudgeLantern(idx, force) { if (this.lanternPhysics[idx]) this.lanternPhysics[idx].vel += (Math.random() > 0.5 ? 1 : -1) * force; },
  selectRoot(id) { this.selectedRootId = id; const r = document.getElementById('appRoot'); if (r) this.render(r); },
  async sealRoot(id) {
    if (this.sealedIds.has(id)) return;
    this.sealedIds.add(id);
    localStorage.setItem('lt_sealed_hanja', JSON.stringify([...this.sealedIds]));
    if (window.WordsPage) WordsPage.showToast('✦ Корень запечатан! (+5 👻)', true);
    if (AppState.user && window.fbDb) await window.fbDb.collection('users').doc(AppState.user.uid).update({ xp: firebase.firestore.FieldValue.increment(5) }).catch(() => {});
    const r = document.getElementById('appRoot'); if (r) this.render(r);
  },
  setTopic(t) { this.topic = t; const r = document.getElementById('appRoot'); if (r) this.render(r); },
  setSearch(v) { this.search = v; const r = document.getElementById('appRoot'); if (r) this.render(r); },
  speak(t) { if (window.WordsPage) { WordsPage.lang = 'ko'; WordsPage.speak(t); } },
  checkSpeech(t) { if (window.WordsPage) { WordsPage.lang = 'ko'; WordsPage.checkSpeech(t); } },
  async saveToDict(rootId, wordText) {
    if (!AppState.user || !window.fbDb) { if (window.WordsPage) WordsPage.showToast('Войдите в аккаунт', false); return; }
    const rootObj = (window.HanjaDataBase?.roots || []).find(r => r.id === rootId);
    const wObj = (rootObj?.words || []).find(w => w.word === wordText);
    if (!wObj) return;
    const customObj = { id: 'hanja_' + wObj.word, lang: 'ko', cat: wObj.cat || 'abstract', sub: 'Ханча: ' + rootObj.hanja, word: wObj.word, tr: wObj.tr, mean: wObj.mean, ex: '', exTr: 'Формула: ' + wObj.formula, isCustom: true };
    await window.fbDb.collection('users').doc(AppState.user.uid).set({ customWords: firebase.firestore.FieldValue.arrayUnion(customObj), personalDict: firebase.firestore.FieldValue.arrayUnion(customObj.id) }, { merge: true });
    if (window.WordsPage) WordsPage.showToast('«' + wObj.word + '» добавлено в словарь!', true);
  },
  openQuizModal() {
    const pool = [];
    (window.HanjaDataBase?.roots || []).forEach(r => (r.words || []).forEach(w => pool.push(w)));
    if (pool.length < 4) return;
    const target = pool[Math.floor(Math.random() * pool.length)];
    const options = [target, ...pool.filter(x => x.word !== target.word).sort(() => Math.random() - 0.5).slice(0, 3)].sort(() => Math.random() - 0.5);
    document.getElementById('ltHanjaQuizModal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'ltHanjaQuizModal';
    modal.style.cssText = 'position:fixed; inset:0; background:rgba(7,8,12,0.85); backdrop-filter:blur(6px); z-index:9999; display:flex; align-items:center; justify-content:center; padding:16px;';
    const btnsHtml = options.map(o => `<button type="button" style="background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.14); border-radius:0; padding:10px; color:#fff; cursor:pointer; width:100%; margin-bottom:8px;" onclick="HanjaPage.answerQuiz(this, ${o.word === target.word}, '${target.word.replace(/'/g, "\\'")}')"><b>${o.word}</b> [${o.tr}] — ${o.mean}</button>`).join('');
    modal.innerHTML = `<div style="width:100%; max-width:440px; background:#0c0e14; border:1px solid #dc2626; border-radius:0; padding:22px; text-align:center;"><div style="font-size:0.72rem; color:#f87171; font-weight:700; margin-bottom:8px;">👻 РИТУАЛ СЛИЯНИЯ (+10 👻)</div><div style="font-size:1.05rem; font-weight:800; color:#fcd34d; background:rgba(220,38,38,0.1); border:1px solid rgba(220,38,38,0.35); padding:10px; margin-bottom:14px;">${target.formula}</div><div>${btnsHtml}</div><button class="lt-btn-secondary" style="padding:7px 16px; border-radius:0; margin-top:6px;" onclick="document.getElementById('ltHanjaQuizModal').remove()">Отступить</button></div>`;
    document.body.appendChild(modal);
  },
  async answerQuiz(btn, ok, word) {
    if (ok) {
      btn.style.borderColor = '#10b981'; btn.style.background = 'rgba(16,185,129,0.22)';
      if (window.WordsPage) WordsPage.showToast('Дух рассеян: ' + word + ' (+10 👻)', true);
      if (AppState.user && window.fbDb) await window.fbDb.collection('users').doc(AppState.user.uid).update({ xp: firebase.firestore.FieldValue.increment(10) }).catch(() => {});
      setTimeout(() => this.openQuizModal(), 1000);
    } else {
      btn.style.borderColor = '#ef4444'; btn.style.background = 'rgba(239,68,68,0.22)';
      if (window.WordsPage) WordsPage.showToast('Неверно, попробуй другую печать!', false);
    }
  }
};

