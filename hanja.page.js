/* --- РАЗДЕЛ «ЧАЩА ДРЕВНИХ КОРНЕЙ (ХАНЧА)» (hanja.page.js) --- */
window.HanjaPage = {
  topic: 'all',
  search: '',
  selectedRootId: null,
  sealedIds: new Set(JSON.parse(localStorage.getItem('lt_sealed_hanja') || '[]')),
  animFrameId: null,
  lanternPhysics: [],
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
      { x: 13, y: 18, rope: 46 }, { x: 28, y: 13, rope: 64 },
      { x: 43, y: 21, rope: 42 }, { x: 58, y: 12, rope: 68 },
      { x: 73, y: 20, rope: 48 }, { x: 87, y: 15, rope: 58 },
      { x: 17, y: 44, rope: 52 }, { x: 34, y: 39, rope: 62 },
      { x: 50, y: 46, rope: 44 }, { x: 66, y: 38, rope: 60 },
      { x: 83, y: 45, rope: 48 }, { x: 48, y: 66, rope: 40 }
    ];

    const topicsHtml = topics.map(t => {
      const isActive = this.topic === t.id;
      return `<button type="button" onclick="HanjaPage.setTopic('${t.id}')" style="padding:7px 14px; border-radius:0; font-size:0.78rem; font-weight:700; text-transform:uppercase; letter-spacing:0.8px; cursor:pointer; border:1px solid ${isActive ? '#dc2626' : 'rgba(255,255,255,0.14)'}; background:${isActive ? 'rgba(220,38,38,0.28)' : 'rgba(12,14,20,0.85)'}; color:${isActive ? '#fff' : '#9ca3af'}; box-shadow:${isActive ? '0 0 14px rgba(220,38,38,0.35)' : 'none'};">${t.title}</button>`;
    }).join('');

    const lanternsHtml = filtered.map((r, idx) => {
      const pt = anchorPoints[idx % anchorPoints.length];
      const isSelected = r.id === this.selectedRootId;
      const isSealed = this.sealedIds.has(r.id);
      const glow = isSelected ? '#dc2626' : (isSealed ? '#34d399' : '#f59e0b');
      const border = isSelected ? '#dc2626' : (isSealed ? 'rgba(52,211,153,0.8)' : 'rgba(220,38,38,0.55)');
      return `<div class="lt-forest-lantern" data-id="${r.id}" onclick="HanjaPage.selectRoot('${r.id}')" onmouseenter="HanjaPage.nudgeLantern(${idx}, 0.055)" style="position:absolute; left:${pt.x}%; top:${pt.y}%; transform:translate(-50%,0); z-index:${isSelected ? 15 : 9}; cursor:pointer; user-select:none;">
        <div class="lt-lantern-swing" id="lt-swing-${idx}" style="transform-origin:top center; display:flex; flex-direction:column; align-items:center;">
          <div style="width:2px; height:${pt.rope}px; background:linear-gradient(to bottom, rgba(10,16,18,0.95), ${border});"></div>
          <div style="width:28px; height:4px; background:#090d0f; border:1px solid ${border};"></div>
          <div style="width:42px; height:6px; background:#10181b; border:1px solid ${border};"></div>
          <div style="position:relative; width:64px; height:78px; background:radial-gradient(circle at 50% 45%, ${isSelected ? 'rgba(220,38,38,0.52)' : (isSealed ? 'rgba(16,185,129,0.35)' : 'rgba(245,158,11,0.22)')}, rgba(8,12,14,0.95)); border:1px solid ${border}; box-shadow:0 0 ${isSelected ? '36px' : '20px'} ${glow}77, inset 0 0 18px ${glow}44; display:flex; flex-direction:column; align-items:center; justify-content:center;">
            <div style="position:absolute; inset:0; background:linear-gradient(90deg, transparent 32%, rgba(0,0,0,0.45) 33%, transparent 35%, transparent 65%, rgba(0,0,0,0.45) 66%, transparent 68%); pointer-events:none;"></div>
            ${isSealed ? '<span style="position:absolute; top:3px; right:4px; font-size:0.65rem; color:#34d399;">✦</span>' : ''}
            <div style="font-size:2.05rem; font-weight:900; color:#fff; text-shadow:0 0 14px ${glow}; line-height:1; position:relative; z-index:2;">${r.hanja}</div>
            <div style="font-size:0.72rem; font-weight:700; color:#e2e8f0; margin-top:4px; position:relative; z-index:2;">${r.hangul} · ${r.tr}</div>
          </div>
          <div style="width:44px; height:5px; background:#10181b; border:1px solid ${border};"></div>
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
      @media (max-width: 960px) { .lt-hanja-grid { grid-template-columns: 1fr !important; } .lt-forest-stage { height: 480px !important; } }
    </style>
    <div style="width:100%; max-width:1280px; margin:0 auto;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:14px; padding:14px 18px; background:rgba(12,14,20,0.9); backdrop-filter:blur(12px); border:1px solid rgba(220,38,38,0.4); border-radius:0;">
        <div>
          <h2 style="font-size:1.15rem; margin:0; letter-spacing:0.6px;">ЧАЩА ДРЕВНИХ КОРНЕЙ · ХАНЧА (漢字)</h2>
          <div style="font-size:0.8rem; color:#9ca3af; margin-top:2px;">Изучено корней: <span style="color:#34d399; font-weight:700;">${this.sealedIds.size}</span> из ${allRoots.length}</div>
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
        <div id="ltForestStage" class="lt-forest-stage" style="position:relative; height:640px; background:#060c0e; border:1px solid rgba(52,211,153,0.35); overflow:hidden;">
          <canvas id="ltForestCanvas" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:2;"></canvas>
          <div onclick="HanjaPage.openQuizModal()" title="Сразиться с Духами Чащи (+10 👻)" style="position:absolute; right:18px; bottom:18px; z-index:12; cursor:pointer; font-size:0.72rem; font-weight:700; color:#a7f3d0; background:rgba(6,14,16,0.88); border:1px solid rgba(52,211,153,0.45); padding:5px 10px;">
            👻 Испытание Духов Чащи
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
      const cpX = (x + endX) / 2 + (Math.random() - 0.5) * len * 0.34;
      const cpY = (y + endY) / 2 + (Math.random() - 0.5) * len * 0.18;
      const branches = [{ x, y, cpX, cpY, endX, endY, width, layer }];
      if (depth > 0) {
        const count = depth > 3 ? 2 : (Math.random() > 0.3 ? 2 : 1);
        for (let i = 0; i < count; i++) {
          const spread = (i === 0 ? -1 : 1) * (0.26 + Math.random() * 0.28);
          branches.push(...growTree(endX, endY, len * (0.73 + Math.random() * 0.11), angle + spread, depth - 1, width * 0.65, layer));
        }
      }
      return branches;
    };
    const trees = [];
    [0.08, 0.22, 0.37, 0.53, 0.68, 0.82, 0.94].forEach(rx => {
      trees.push(...growTree(w * rx, h * 0.86, h * (0.16 + Math.random() * 0.04), -Math.PI / 2 + (Math.random() - 0.5) * 0.1, 4, 11, 0));
    });
    [0.04, 0.19, 0.41, 0.62, 0.81, 0.96].forEach(rx => {
      trees.push(...growTree(w * rx, h * 0.94, h * (0.21 + Math.random() * 0.05), -Math.PI / 2 + (Math.random() - 0.5) * 0.14, 5, 22, 1));
    });
    const fogPuffs = Array.from({ length: 16 }, (_, i) => ({
      x: (w / 10) * i, y: h * (0.68 + Math.random() * 0.25),
      rx: 140 + Math.random() * 150, ry: 30 + Math.random() * 24,
      speed: (0.16 + Math.random() * 0.22) * (i % 2 === 0 ? 1 : -1), alpha: 0.08 + Math.random() * 0.09
    }));
    const ghosts = [
      { x: w * 0.18, y: h * 0.62, scale: 0.95, speedX: 0.25, phase: 0.2 },
      { x: w * 0.78, y: h * 0.58, scale: 0.85, speedX: -0.22, phase: 1.8 },
      { x: w * 0.36, y: h * 0.54, scale: 0.48, speedX: 0.14, phase: 3.1 },
      { x: w * 0.64, y: h * 0.52, scale: 0.36, speedX: -0.12, phase: 4.5 }
    ];
    return { trees, fogPuffs, ghosts };
  },
  drawGhost(ctx, g, tick, px) {
    const gx = g.x - px * g.scale + Math.sin(tick * 0.8 + g.phase) * 18;
    const gy = g.y + Math.cos(tick * 1.3 + g.phase) * 10;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.scale(g.scale, g.scale);
    for (let layer = 0; layer < 3; layer++) {
      const wave = Math.sin(tick * 2.2 + g.phase + layer) * 9;
      const grad = ctx.createLinearGradient(0, -45, 0, 75);
      grad.addColorStop(0, `rgba(209, 250, 229, ${0.26 - layer * 0.06})`);
      grad.addColorStop(0.55, `rgba(110, 231, 183, ${0.14 - layer * 0.03})`);
      grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.bezierCurveTo(-24 - layer * 4, -46, -28 + wave, -5, -36 + wave * 1.4, 34);
      ctx.quadraticCurveTo(-18, 22, -14 + wave, 68);
      ctx.quadraticCurveTo(0, 48, 8 - wave, 74);
      ctx.quadraticCurveTo(18, 44, 34 - wave * 1.3, 32);
      ctx.bezierCurveTo(26 - wave, -5, 24 + layer * 4, -46, 0, -48);
      ctx.fill();
    }
    ctx.fillStyle = '#f87171';
    ctx.shadowBlur = 8;
    ctx.shadowColor = '#ef4444';
    ctx.beginPath(); ctx.ellipse(-7, -24, 2.4, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(7, -24, 2.4, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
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
    const particles = Array.from({ length: 55 }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.1, vx: (Math.random() - 0.5) * 0.28, vy: -0.14 - Math.random() * 0.35, isCrimson: Math.random() > 0.72, alpha: 0.25 + Math.random() * 0.65 }));
    stage.onmousemove = (e) => { const rect = stage.getBoundingClientRect(); this.mouse.targetX = (e.clientX - rect.left) / rect.width - 0.5; this.mouse.targetY = (e.clientY - rect.top) / rect.height - 0.5; };
    let tick = 0;
    const loop = () => {
      if (!document.getElementById('ltForestCanvas')) return;
      tick += 0.018;
      this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.07;
      this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.07;
      const px = this.mouse.x * 26;
      const py = this.mouse.y * 14;
      const wind = Math.sin(tick * 0.9) * 0.00045;
      this.lanternPhysics.forEach((p, idx) => { const el = document.getElementById(`lt-swing-${idx}`); if (!el) return; p.vel = (p.vel - 0.018 * p.angle + wind * Math.cos(p.phase)) * 0.985; p.angle += p.vel; el.style.transform = `rotate(${p.angle}rad)`; });
      const sky = ctx.createRadialGradient(w * 0.5 - px * 0.35, h * 0.24 - py * 0.35, 25, w * 0.5, h * 0.35, h * 0.95);
      sky.addColorStop(0, '#2c4c47'); sky.addColorStop(0.48, '#102022'); sky.addColorStop(1, '#040809');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
      const mx = w * 0.5 - px * 0.45; const my = h * 0.23 - py * 0.45;
      const moonHalo = ctx.createRadialGradient(mx, my, 20, mx, my, 185);
      moonHalo.addColorStop(0, 'rgba(236, 253, 245, 0.96)'); moonHalo.addColorStop(0.32, 'rgba(110, 231, 183, 0.34)'); moonHalo.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = moonHalo; ctx.beginPath(); ctx.arc(mx, my, 185, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ecfdf5'; ctx.beginPath(); ctx.arc(mx, my, 54, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      [-0.24, 0.02, 0.25].forEach((off, i) => {
        const rg = ctx.createLinearGradient(mx, my, mx + w * off, h);
        rg.addColorStop(0, 'rgba(167, 243, 208, 0.08)'); rg.addColorStop(1, 'rgba(167, 243, 208, 0)');
        ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(mx - 24, my); ctx.lineTo(mx + 24, my); ctx.lineTo(mx + w * off + 105 + Math.sin(tick + i) * 16, h); ctx.lineTo(mx + w * off - 105 + Math.sin(tick + i) * 16, h); ctx.closePath(); ctx.fill();
      });
      ctx.restore();
      const ground = ctx.createLinearGradient(0, h * 0.78, 0, h);
      ground.addColorStop(0, '#0a1416'); ground.addColorStop(1, '#030607');
      ctx.fillStyle = ground; ctx.fillRect(0, h * 0.78, w, h * 0.22);
      scene.trees.forEach(b => {
        const shift = b.layer === 0 ? px * 0.5 : px * 1.1;
        ctx.lineCap = 'round';
        if (b.layer === 1 && b.width > 4) {
          ctx.strokeStyle = 'rgba(167, 243, 208, 0.16)'; ctx.lineWidth = b.width + 2;
          ctx.beginPath(); ctx.moveTo(b.x - shift + 1.5, b.y); ctx.quadraticCurveTo(b.cpX - shift + 1.5, b.cpY, b.endX - shift + 1.5, b.endY); ctx.stroke();
        }
        ctx.strokeStyle = b.layer === 0 ? '#0d1b1d' : '#040809'; ctx.lineWidth = b.width;
        ctx.beginPath(); ctx.moveTo(b.x - shift, b.y); ctx.quadraticCurveTo(b.cpX - shift, b.cpY, b.endX - shift, b.endY); ctx.stroke();
      });
      if (activePt) {
        const tx = (activePt.x / 100) * w; const ty = (activePt.y / 100) * h + 75;
        ctx.save(); ctx.strokeStyle = 'rgba(220, 38, 38, 0.35)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(w * 0.5 - px, h); ctx.bezierCurveTo(w * 0.48 - px, h * 0.72, tx, ty + 110, tx, ty); ctx.stroke();
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.5; ctx.setLineDash([14, 24]); ctx.lineDashOffset = -tick * 45; ctx.shadowBlur = 12; ctx.shadowColor = '#dc2626'; ctx.stroke(); ctx.restore();
      }
      scene.ghosts.forEach(g => { g.x += g.speedX; if (g.x > w + 60) g.x = -60; if (g.x < -60) g.x = w + 60; this.drawGhost(ctx, g, tick, px); });
      scene.fogPuffs.forEach(f => {
        f.x += f.speed; if (f.x - f.rx > w) f.x = -f.rx; if (f.x + f.rx < 0) f.x = w + f.rx;
        const fg = ctx.createRadialGradient(f.x, f.y, 10, f.x, f.y, f.rx);
        fg.addColorStop(0, `rgba(167, 243, 208, ${f.alpha})`); fg.addColorStop(1, 'rgba(6, 14, 16, 0)');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.rx, f.ry, 0, 0, Math.PI * 2); ctx.fill();
      });
      particles.forEach(pt => {
        pt.x += pt.vx + Math.sin(tick + pt.y * 0.01) * 0.22; pt.y += pt.vy;
        if (pt.y < -10) { pt.y = h + 10; pt.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = pt.isCrimson ? `rgba(220,38,38,${pt.alpha})` : `rgba(167,243,208,${pt.alpha})`; ctx.fill();
      });
      this.animFrameId = requestAnimationFrame(loop);
    };
    this.animFrameId = requestAnimationFrame(loop);
  },

  nudgeLantern(idx, force) { if (this.lanternPhysics[idx]) this.lanternPhysics[idx].vel += (Math.random() > 0.5 ? 1 : -1) * force; },
  selectRoot(id) { this.selectedRootId = id; const r = document.getElementById('appRoot'); if (r) this.render(r); },
  async sealRoot(id) {
    if (this.sealedIds.has(id)) return;
    this.sealedIds.add(id); localStorage.setItem('lt_sealed_hanja', JSON.stringify([...this.sealedIds]));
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
    const box = document.createElement('div');
    box.style.cssText = 'width:100%; max-width:440px; background:#0c0e14; border:1px solid #dc2626; border-radius:0; padding:22px; text-align:center;';
    const title = document.createElement('div');
    title.style.cssText = 'font-size:0.72rem; color:#f87171; font-weight:700; margin-bottom:8px;';
    title.textContent = '👻 РИТУАЛ СЛИЯНИЯ (+10 👻)';
    const formulaEl = document.createElement('div');
    formulaEl.style.cssText = 'font-size:1.05rem; font-weight:800; color:#fcd34d; background:rgba(220,38,38,0.1); border:1px solid rgba(220,38,38,0.35); padding:10px; margin-bottom:14px;';
    formulaEl.textContent = target.formula;
    box.append(title, formulaEl);
    options.forEach(o => {
      const b = document.createElement('button');
      b.type = 'button';
      b.style.cssText = 'background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.14); border-radius:0; padding:10px; color:#fff; cursor:pointer; width:100%; margin-bottom:8px;';
      b.textContent = o.word + ' [' + o.tr + '] — ' + o.mean;
      b.onclick = () => this.answerQuiz(b, o.word === target.word, target.word);
      box.appendChild(b);
    });
    const closeBtn = document.createElement('button');
    closeBtn.className = 'lt-btn-secondary';
    closeBtn.style.cssText = 'padding:7px 16px; border-radius:0; margin-top:6px;';
    closeBtn.textContent = 'Отступить';
    closeBtn.onclick = () => modal.remove();
    box.appendChild(closeBtn);
    modal.appendChild(box);
    document.body.appendChild(modal);
  },
  async answerQuiz(btn, ok, word) {
    if (ok) {
      btn.style.borderColor = '#10b981';
      btn.style.background = 'rgba(16,185,129,0.22)';
      if (window.WordsPage) WordsPage.showToast('Дух рассеян: ' + word + ' (+10 👻)', true);
      if (AppState.user && window.fbDb) {
        await window.fbDb.collection('users').doc(AppState.user.uid).update({
          xp: firebase.firestore.FieldValue.increment(10)
        }).catch(() => {});
      }
      setTimeout(() => this.openQuizModal(), 1000);
    } else {
      btn.style.borderColor = '#ef4444';
      btn.style.background = 'rgba(239,68,68,0.22)';
      if (window.WordsPage) WordsPage.showToast('Неверно, попробуй другую печать!', false);
    }
  }
};
