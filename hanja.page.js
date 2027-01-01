/* --- РАЗДЕЛ «ЧАЩА ДРЕВНИХ КОРНЕЙ (ХАНЧА)» (hanja.page.js) --- */
window.HanjaPage = {
  topic: 'all',
  search: '',
  selectedRootId: null,
  sealedIds: new Set(JSON.parse(localStorage.getItem('lt_sealed_hanja') || '[]')),
  animFrameId: null,
  lanternPhysics: [],
  mouse: { x: 0, y: 0, targetX: 0, targetY: 0 },

  render(root) {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    AppState.selectedLang = 'ko';
    document.body.classList.remove('theme-ko', 'theme-en');
    document.body.classList.add('theme-ko');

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
      { x: 14, y: 24, rope: 48 }, { x: 28, y: 18, rope: 68 },
      { x: 43, y: 26, rope: 44 }, { x: 58, y: 17, rope: 72 },
      { x: 73, y: 25, rope: 52 }, { x: 87, y: 20, rope: 62 },
      { x: 19, y: 47, rope: 54 }, { x: 35, y: 43, rope: 66 },
      { x: 51, y: 49, rope: 46 }, { x: 67, y: 42, rope: 64 },
      { x: 82, y: 48, rope: 50 }, { x: 48, y: 69, rope: 42 }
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
      const border = isSelected ? '#dc2626' : (isSealed ? 'rgba(16,185,129,0.65)' : 'rgba(220,38,38,0.45)');

      return `<div class="lt-forest-lantern" data-id="${r.id}" onclick="HanjaPage.selectRoot('${r.id}')" onmouseenter="HanjaPage.nudgeLantern(${idx}, 0.045)" style="position:absolute; left:${pt.x}%; top:${pt.y}%; transform:translate(-50%,0); z-index:${isSelected ? 15 : 8}; cursor:pointer; user-select:none;">
        <div class="lt-lantern-swing" id="lt-swing-${idx}" style="transform-origin:top center; display:flex; flex-direction:column; align-items:center;">
          <div style="width:2px; height:${pt.rope}px; background:linear-gradient(to bottom, rgba(220,38,38,0.2), ${border});"></div>
          <div style="width:36px; height:5px; background:#181b24; border:1px solid ${border};"></div>
          <div style="position:relative; width:64px; height:76px; background:radial-gradient(circle at 50% 45%, ${isSelected ? 'rgba(220,38,38,0.38)' : (isSealed ? 'rgba(16,185,129,0.25)' : 'rgba(20,14,18,0.92)')}, rgba(12,14,20,0.96)); border:1px solid ${border}; box-shadow:0 0 ${isSelected ? '28px' : '16px'} ${glow}55, inset 0 0 14px ${glow}33; display:flex; flex-direction:column; align-items:center; justify-content:center;">
            ${isSealed ? '<span style="position:absolute; top:3px; right:4px; font-size:0.65rem; color:#10b981;">✦</span>' : ''}
            <div style="font-size:2rem; font-weight:900; color:#fff; text-shadow:0 0 12px ${glow}; line-height:1;">${r.hanja}</div>
            <div style="font-size:0.72rem; font-weight:700; color:#fca5a5; margin-top:4px;">${r.hangul} · ${r.tr}</div>
          </div>
          <div style="width:40px; height:4px; background:#181b24; border:1px solid ${border};"></div>
          <div style="width:2px; height:14px; background:${glow}; box-shadow:0 0 8px ${glow};"></div>
        </div>
      </div>`;
    }).join('');

    const activeIdx = filtered.findIndex(r => r.id === this.selectedRootId);
    const activePt = activeIdx >= 0 ? anchorPoints[activeIdx % anchorPoints.length] : null;
    const activeRootSvg = activePt ? `<svg viewBox="0 0 1000 620" preserveAspectRatio="none" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:4;">
      <defs><filter id="ltRootGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <path d="M 500 610 C 480 470, ${activePt.x * 10} 440, ${activePt.x * 10} ${activePt.y * 6.2 + 75}" fill="none" stroke="rgba(220,38,38,0.28)" stroke-width="3"/>
      <path class="lt-root-pulse" d="M 500 610 C 480 470, ${activePt.x * 10} 440, ${activePt.x * 10} ${activePt.y * 6.2 + 75}" fill="none" stroke="#dc2626" stroke-width="3" stroke-dasharray="18 26" filter="url(#ltRootGlow)"/>
    </svg>` : '';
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

    root.innerHTML = `<style>
      @keyframes ltRootPulseAnim { to { stroke-dashoffset: -88; } }
      .lt-root-pulse { animation: ltRootPulseAnim 1.6s linear infinite; }
      @keyframes ltFogDrift { 0%,100% { transform: translateX(-8%) scaleY(1); } 50% { transform: translateX(6%) scaleY(1.06); } }
      .lt-fog-layer { animation: ltFogDrift 16s ease-in-out infinite; }
      @keyframes ltGhostFloat { 0%,100% { transform: translateY(0px) rotate(-1deg); } 50% { transform: translateY(-14px) rotate(1.5deg); } }
      .lt-smoke-ghost { animation: ltGhostFloat 5.5s ease-in-out infinite; }
      .lt-forest-lantern:hover .lt-lantern-swing > div:nth-child(3) { border-color:#ef4444 !important; box-shadow:0 0 32px rgba(220,38,38,0.85), inset 0 0 18px rgba(220,38,38,0.5) !important; }
      @media (max-width: 960px) { .lt-hanja-grid { grid-template-columns: 1fr !important; } .lt-forest-stage { height: 460px !important; } }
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
      <div class="lt-hanja-grid" style="display:grid; grid-template-columns:1.35fr 1fr; gap:16px; align-items:stretch;">
        <div id="ltForestStage" class="lt-forest-stage" style="position:relative; height:620px; background:radial-gradient(circle at 50% 25%, #2a0a12 0%, #0c0e14 68%, #050609 100%); border:1px solid rgba(220,38,38,0.45); overflow:hidden;">
          <div id="ltForestParallaxBg" style="position:absolute; inset:-20px; pointer-events:none; transition:transform 0.15s ease-out;">
            <svg viewBox="0 0 1000 620" preserveAspectRatio="none" style="width:100%; height:100%;">
              <defs>
                <radialGradient id="ltBloodMoon" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="#fca5a5" stop-opacity="0.9"/><stop offset="45%" stop-color="#dc2626" stop-opacity="0.35"/><stop offset="100%" stop-color="#dc2626" stop-opacity="0"/>
                </radialGradient>
              </defs>
              <circle cx="500" cy="135" r="115" fill="url(#ltBloodMoon)"/><circle cx="500" cy="135" r="42" fill="#fee2e2" opacity="0.85"/>
              <path d="M 40 620 L 65 320 L 10 180 L 35 170 L 85 280 L 130 140 L 150 150 L 105 330 L 120 620 Z" fill="#08090d"/>
              <path d="M 880 620 L 860 300 L 800 150 L 820 140 L 880 260 L 945 160 L 965 175 L 905 330 L 930 620 Z" fill="#08090d"/>
              <path d="M 250 620 L 265 410 L 210 290 L 225 282 L 275 375 L 315 270 L 330 278 L 285 420 L 295 620 Z" fill="#0a0c12" opacity="0.8"/>
              <path d="M 710 620 L 725 400 L 680 275 L 695 268 L 735 370 L 785 280 L 800 288 L 748 415 L 758 620 Z" fill="#0a0c12" opacity="0.8"/>
              <path d="M 435 620 C 460 540, 475 500, 470 450 L 530 450 C 525 500, 540 540, 565 620 Z" fill="#06070a"/>
              <path d="M 0 40 Q 260 115 510 55 T 1000 45 L 1000 0 L 0 0 Z" fill="#06070a"/>
            </svg>
          </div>
          <canvas id="ltForestCanvas" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:3;"></canvas>
          ${activeRootSvg}
          <div class="lt-fog-layer" style="position:absolute; left:-15%; right:-15%; bottom:-10px; height:150px; background:radial-gradient(ellipse at 50% 80%, rgba(220,38,38,0.16), rgba(15,23,42,0.75) 55%, transparent 80%); pointer-events:none; z-index:6;"></div>
          <div class="lt-smoke-ghost" onclick="HanjaPage.openQuizModal()" title="Нажми, чтобы сразиться с Духом Чащи (+10 👻)" style="position:absolute; right:20px; bottom:28px; width:110px; height:140px; z-index:12; cursor:pointer;">
            <svg viewBox="0 0 140 180" style="width:100%; height:100%; overflow:visible;">
              <defs>
                <filter id="ltGhostSmoke" x="-30%" y="-30%" width="160%" height="160%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.025 0.05" numOctaves="3" seed="4">
                    <animate attributeName="baseFrequency" dur="7s" values="0.025 0.05; 0.04 0.08; 0.025 0.05" repeatCount="indefinite"/>
                  </feTurbulence>
                  <feDisplacementMap in="SourceGraphic" scale="14"/>
                </filter>
                <linearGradient id="ltGhostBodyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#e2e8f0" stop-opacity="0.72"/><stop offset="60%" stop-color="#94a3b8" stop-opacity="0.32"/><stop offset="100%" stop-color="#dc2626" stop-opacity="0"/>
                </linearGradient>
              </defs>
              <path filter="url(#ltGhostSmoke)" fill="url(#ltGhostBodyGrad)" d="M70,18 C42,18 28,45 30,82 C32,115 16,138 24,162 C38,150 50,168 68,158 C86,168 100,152 116,164 C122,136 106,112 110,80 C112,44 96,18 70,18 Z"/>
              <ellipse cx="56" cy="58" rx="4.5" ry="6" fill="#ef4444"/><ellipse cx="82" cy="58" rx="4.5" ry="6" fill="#ef4444"/>
            </svg>
            <div style="position:absolute; bottom:-6px; left:50%; transform:translateX(-50%); white-space:nowrap; font-size:0.68rem; font-weight:700; color:#fca5a5; background:rgba(12,14,20,0.85); border:1px solid rgba(220,38,38,0.5); padding:2px 6px;">Дух Чащи</div>
          </div>
          <div style="position:absolute; inset:0; z-index:8;">${lanternsHtml}</div>
        </div>
        <div style="background:rgba(12,14,20,0.9); backdrop-filter:blur(14px); border:1px solid rgba(220,38,38,0.45); border-radius:0; padding:18px; max-height:620px; display:flex; flex-direction:column;">
          ${inspectorHtml}
        </div>
      </div>
    </div>`;
    this.initForestEngine(filtered.length);
  },

  initForestEngine(lanternCount) {
    const stage = document.getElementById('ltForestStage');
    const canvas = document.getElementById('ltForestCanvas');
    const bgLayer = document.getElementById('ltForestParallaxBg');
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = stage.clientWidth;
    canvas.height = stage.clientHeight;
    this.lanternPhysics = Array.from({ length: lanternCount }, (_, i) => ({ angle: (Math.random() - 0.5) * 0.08, vel: 0, phase: i * 0.7 }));
    const particles = Array.from({ length: 40 }, () => ({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, r: 1.2 + Math.random() * 2.2, vx: (Math.random() - 0.5) * 0.35, vy: -0.15 - Math.random() * 0.4, isCrimson: Math.random() > 0.35, alpha: 0.3 + Math.random() * 0.6 }));
    stage.onmousemove = (e) => {
      const rect = stage.getBoundingClientRect();
      this.mouse.targetX = (e.clientX - rect.left) / rect.width - 0.5;
      this.mouse.targetY = (e.clientY - rect.top) / rect.height - 0.5;
    };
    let tick = 0;
    const loop = () => {
      if (!document.getElementById('ltForestCanvas')) return;
      tick += 0.02;
      this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.08;
      this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.08;
      if (bgLayer) bgLayer.style.transform = `translate(${-this.mouse.x * 18}px, ${-this.mouse.y * 12}px)`;
      const wind = Math.sin(tick * 0.9) * 0.00045;
      this.lanternPhysics.forEach((p, idx) => {
        const el = document.getElementById(`lt-swing-${idx}`);
        if (!el) return;
        p.vel = (p.vel - 0.018 * p.angle + wind * Math.cos(p.phase)) * 0.985;
        p.angle += p.vel;
        el.style.transform = `rotate(${p.angle}rad)`;
      });
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(pt => {
        pt.x += pt.vx + Math.sin(tick + pt.y * 0.01) * 0.2;
        pt.y += pt.vy;
        if (pt.y < -10) { pt.y = canvas.height + 10; pt.x = Math.random() * canvas.width; }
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
