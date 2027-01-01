/* --- РАЗДЕЛ «ЧАЩА ДРЕВНИХ КОРНЕЙ (ХАНЧА)» (hanja.page.js) --- */
window.HanjaPage = {
  topic: 'all',
  search: '',
  selectedRootId: null,
  sealedIds: new Set(JSON.parse(localStorage.getItem('lt_sealed_hanja') || '[]')),
  animFrameId: null,
  lanternPhysics: [],
  mouse: { x: 0, y: 0, targetX: 0, targetY: 0 },

  getFallbackDB() {
    return {
      topics: [
        { id: 'all', title: 'Все корни' },
        { id: 'study', title: 'Учёба и наука' },
        { id: 'people', title: 'Человек и общество' },
        { id: 'nature', title: 'Природа и время' }
      ],
      roots: [
        { id: 'hak', topic: 'study', hanja: '學', hangul: '학', tr: 'хак', meaning: 'учиться, наука', strokes: 16, hint: 'Базовый корень всех слов об учёбе и школе.', words: [
          { word: '학생', tr: 'хаксэн', mean: 'ученик, студент', formula: '學 (учиться) + 生 (человек) = 학생' },
          { word: '학교', tr: 'хаккё', mean: 'школа', formula: '學 (учиться) + 校 (здание) = 학교' },
          { word: '대학교', tr: 'тэхаккё', mean: 'университет', formula: '大 (большой) + 學 + 校 = 대학교' }
        ]},
        { id: 'saeng', topic: 'people', hanja: '生', hangul: '생', tr: 'сэн', meaning: 'жизнь, рождение, человек', strokes: 5, hint: 'Означает жизнь, рождение или человека определённого статуса.', words: [
          { word: '선생님', tr: 'сонсэнним', mean: 'учитель', formula: '先 (раньше) + 生 (рождённый) + 님 = 선생님' },
          { word: '생활', tr: 'сэнхваль', mean: 'жизнь, быт', formula: '生 (жизнь) + 活 (активный) = 생활' },
          { word: '생일', tr: 'сэниль', mean: 'день рождения', formula: '生 (рождение) + 日 (день) = 생일' }
        ]},
        { id: 'in', topic: 'people', hanja: '人', hangul: '인', tr: 'ин', meaning: 'человек', strokes: 2, hint: 'В конце слова указывает на человека или национальность.', words: [
          { word: '한국인', tr: 'хангугин', mean: 'кореец', formula: '韓國 (Корея) + 人 (человек) = 한국인' },
          { word: '인간', tr: 'инган', mean: 'человек, человечество', formula: '人 (человек) + 間 (между) = 인간' },
          { word: '인기', tr: 'инги', mean: 'популярность', formula: '人 (люди) + 氣 (дух) = 인기' }
        ]},
        { id: 'il', topic: 'nature', hanja: '日', hangul: '일', tr: 'иль', meaning: 'солнце, день', strokes: 4, hint: 'Используется в названиях дней недели, датах и словах о солнце.', words: [
          { word: '일기', tr: 'ильги', mean: 'дневник; погода', formula: '日 (день) + 記 (запись) = 일기' },
          { word: '매일', tr: 'мэиль', mean: 'каждый день', formula: '每 (каждый) + 日 (день) = 매일' },
          { word: '일요일', tr: 'ирёиль', mean: 'воскресенье', formula: '日 (солнце) + 曜 + 日 = 일요일' }
        ]},
        { id: 'wol', topic: 'nature', hanja: '月', hangul: '월', tr: 'воль', meaning: 'луна, месяц', strokes: 4, hint: 'Обозначает луну и названия календарных месяцев.', words: [
          { word: '월요일', tr: 'ворёиль', mean: 'понедельник', formula: '月 (луна) + 曜 (день недели) + 日 = 월요일' },
          { word: '세월', tr: 'сэволь', mean: 'время, годы', formula: '歲 (год) + 月 (месяц) = 세월' }
        ]},
        { id: 'guk', topic: 'people', hanja: '國', hangul: '국', tr: 'кук', meaning: 'страна, государство', strokes: 11, hint: 'Встречается в названиях стран и государственных понятий.', words: [
          { word: '한국', tr: 'хангук', mean: 'Южная Корея', formula: '韓 (Корея) + 國 (страна) = 한국' },
          { word: '외국어', tr: 'вэгуго', mean: 'иностранный язык', formula: '外 (внешний) + 國 + 語 = 외국어' }
        ]},
        { id: 'eo', topic: 'study', hanja: '語', hangul: '어', tr: 'о', meaning: 'язык, слово', strokes: 14, hint: 'Добавляется к названию страны, чтобы обозначить её язык.', words: [
          { word: '한국어', tr: 'хангуго', mean: 'корейский язык', formula: '韓國 (Корея) + 語 (язык) = 한국어' },
          { word: '단어', tr: 'тано', mean: 'слово, лексика', formula: '單 (одиночный) + 語 (слово) = 단어' }
        ]},
        { id: 'mun', topic: 'study', hanja: '文', hangul: '문', tr: 'мун', meaning: 'письмо, культура, текст', strokes: 4, hint: 'Связано с письменностью, литературой и культурой.', words: [
          { word: '문화', tr: 'мунхва', mean: 'культура', formula: '文 (письмо) + 化 (развитие) = 문화' },
          { word: '문법', tr: 'мунбоп', mean: 'грамматика', formula: '文 (текст) + 法 (закон) = 문법' }
        ]},
        { id: 'san', topic: 'nature', hanja: '山', hangul: '산', tr: 'сан', meaning: 'гора', strokes: 3, hint: 'Пиктограмма трёх горных вершин.', words: [
          { word: '등산', tr: 'тынсан', mean: 'альпинизм, поход в горы', formula: '登 (подниматься) + 山 (гора) = 등산' },
          { word: '화산', tr: 'хвасан', mean: 'вулкан', formula: '火 (огонь) + 山 (гора) = 화산' }
        ]},
        { id: 'su', topic: 'nature', hanja: '水', hangul: '수', tr: 'су', meaning: 'вода', strokes: 4, hint: 'Связано с водой, жидкостями и средой.', words: [
          { word: '수영', tr: 'суён', mean: 'плавание', formula: '水 (вода) + 泳 (плыть) = 수영' },
          { word: '음료수', tr: 'ымнёсу', mean: 'напиток', formula: '飮料 (питьё) + 水 (вода) = 음료수' }
        ]}
      ]
    };
  },

  async render(root) {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    AppState.selectedLang = 'ko';
    document.body.classList.remove('theme-ko', 'theme-en');
    document.body.classList.add('theme-ko');

    let db = (typeof HanjaDataBase !== 'undefined' ? HanjaDataBase : window.HanjaDataBase);
    if (!db || !db.roots || !db.roots.length) {
      db = this.getFallbackDB();
      window.HanjaDataBase = db;
    }

    const topics = db.topics || [];
    const allRoots = db.roots || [];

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
      { x: 14, y: 17, rope: 44 }, { x: 29, y: 12, rope: 62 },
      { x: 44, y: 19, rope: 40 }, { x: 59, y: 11, rope: 66 },
      { x: 74, y: 18, rope: 46 }, { x: 87, y: 14, rope: 56 },
      { x: 18, y: 42, rope: 50 }, { x: 35, y: 37, rope: 60 },
      { x: 51, y: 44, rope: 42 }, { x: 67, y: 36, rope: 58 },
      { x: 83, y: 43, rope: 46 }, { x: 49, y: 63, rope: 38 }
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
      const border = isSelected ? '#dc2626' : (isSealed ? 'rgba(52,211,153,0.85)' : 'rgba(220,38,38,0.6)');
      return `<div class="lt-forest-lantern" data-id="${r.id}" onclick="HanjaPage.selectRoot('${r.id}')" onmouseenter="HanjaPage.nudgeLantern(${idx}, 0.055)" style="position:absolute; left:${pt.x}%; top:${pt.y}%; transform:translate(-50%,0); z-index:${isSelected ? 15 : 9}; cursor:pointer; user-select:none;">
        <div class="lt-lantern-swing" id="lt-swing-${idx}" style="transform-origin:top center; display:flex; flex-direction:column; align-items:center;">
          <div style="width:2px; height:${pt.rope}px; background:linear-gradient(to bottom, rgba(6,10,12,0.95), ${border});"></div>
          <div style="width:26px; height:4px; background:#090d0f; border:1px solid ${border};"></div>
          <div style="width:42px; height:6px; background:#10181b; border:1px solid ${border};"></div>
          <div style="position:relative; width:64px; height:78px; background:radial-gradient(circle at 50% 45%, ${isSelected ? 'rgba(220,38,38,0.55)' : (isSealed ? 'rgba(16,185,129,0.38)' : 'rgba(245,158,11,0.24)')}, rgba(8,12,14,0.96)); border:1px solid ${border}; box-shadow:0 0 ${isSelected ? '38px' : '22px'} ${glow}88, inset 0 0 18px ${glow}44; display:flex; flex-direction:column; align-items:center; justify-content:center;">
            <div style="position:absolute; inset:0; background:linear-gradient(90deg, transparent 32%, rgba(0,0,0,0.48) 33%, transparent 35%, transparent 65%, rgba(0,0,0,0.48) 66%, transparent 68%); pointer-events:none;"></div>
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
        <div id="ltForestStage" class="lt-forest-stage" style="position:relative; height:640px; background:#050b0d; border:1px solid rgba(52,211,153,0.35); overflow:hidden;">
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
    this.initForestEngine(filtered.length, activePt, anchorPoints);
  },

  buildScenicBackdrop(w, h) {
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const c = off.getContext('2d');

    const sky = c.createRadialGradient(w * 0.5, h * 0.25, 20, w * 0.5, h * 0.38, h * 0.98);
    sky.addColorStop(0, '#365e58');
    sky.addColorStop(0.42, '#14292b');
    sky.addColorStop(0.78, '#081315');
    sky.addColorStop(1, '#030708');
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);

    const mx = w * 0.5, my = h * 0.24;
    const halo = c.createRadialGradient(mx, my, 30, mx, my, 210);
    halo.addColorStop(0, 'rgba(236, 253, 245, 0.98)');
    halo.addColorStop(0.32, 'rgba(110, 231, 183, 0.35)');
    halo.addColorStop(1, 'rgba(16, 185, 129, 0)');
    c.fillStyle = halo;
    c.beginPath(); c.arc(mx, my, 210, 0, Math.PI * 2); c.fill();

    c.fillStyle = '#ecfdf5';
    c.beginPath(); c.arc(mx, my, 62, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(148, 179, 172, 0.24)';
    [[-18, -12, 14], [14, 18, 11], [-8, 22, 8], [22, -16, 9], [0, -28, 7]].forEach(([dx, dy, r]) => {
      c.beginPath(); c.arc(mx + dx, my + dy, r, 0, Math.PI * 2); c.fill();
    });

    c.save();
    c.filter = 'blur(2.5px)';
    for (let i = 0; i < 26; i++) {
      const tx = (w / 25) * i + (Math.random() - 0.5) * 20;
      const tw = 3 + Math.random() * 5;
      c.strokeStyle = 'rgba(13, 30, 32, 0.72)';
      c.lineWidth = tw;
      c.beginPath();
      c.moveTo(tx, h * 0.8);
      c.quadraticCurveTo(tx + (Math.random() - 0.5) * 18, h * 0.4, tx + (Math.random() - 0.5) * 35, 0);
      c.stroke();
    }
    c.restore();

    const mist1 = c.createLinearGradient(0, h * 0.35, 0, h * 0.82);
    mist1.addColorStop(0, 'rgba(167, 243, 208, 0)');
    mist1.addColorStop(0.55, 'rgba(110, 231, 183, 0.16)');
    mist1.addColorStop(1, 'rgba(8, 18, 20, 0.92)');
    c.fillStyle = mist1;
    c.fillRect(0, h * 0.35, w, h * 0.47);

    const ground = c.createLinearGradient(0, h * 0.76, 0, h);
    ground.addColorStop(0, '#091517');
    ground.addColorStop(0.5, '#050c0e');
    ground.addColorStop(1, '#020405');
    c.fillStyle = ground;
    c.fillRect(0, h * 0.76, w, h * 0.24);

    c.fillStyle = 'rgba(167, 243, 208, 0.06)';
    c.beginPath();
    c.moveTo(w * 0.47, h * 0.76);
    c.lineTo(w * 0.53, h * 0.76);
    c.lineTo(w * 0.72, h);
    c.lineTo(w * 0.28, h);
    c.closePath();
    c.fill();

    const drawGnarledTree = (bx, by, height, trunkW, dir, isForeground) => {
      const steps = 14;
      let cx = bx, cy = by, ang = -Math.PI / 2 + dir * 0.08;
      const pts = [{ x: cx, y: cy, w: trunkW }];
      for (let s = 1; s <= steps; s++) {
        ang += Math.sin(s * 0.9 + bx) * 0.09 + dir * 0.015;
        cx += Math.cos(ang) * (height / steps);
        cy += Math.sin(ang) * (height / steps);
        pts.push({ x: cx, y: cy, w: trunkW * (1 - s / (steps + 2)) });
      }
      c.save();
      const shGrad = c.createLinearGradient(bx, by, mx + (bx - mx) * 2.4, h);
      shGrad.addColorStop(0, 'rgba(0,0,0,0.65)');
      shGrad.addColorStop(1, 'rgba(0,0,0,0)');
      c.strokeStyle = shGrad;
      c.lineWidth = trunkW * 0.9;
      c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + (bx - mx) * 1.4, h); c.stroke();
      c.restore();

      for (let i = 0; i < pts.length - 1; i++) {
        const p1 = pts[i], p2 = pts[i + 1];
        c.lineCap = 'round';
        c.strokeStyle = isForeground ? 'rgba(167, 243, 208, 0.22)' : 'rgba(167, 243, 208, 0.14)';
        c.lineWidth = p1.w + 2;
        c.beginPath(); c.moveTo(p1.x + (bx < mx ? 2 : -2), p1.y); c.lineTo(p2.x + (bx < mx ? 2 : -2), p2.y); c.stroke();

        c.strokeStyle = isForeground ? '#030607' : '#071113';
        c.lineWidth = p1.w;
        c.beginPath(); c.moveTo(p1.x, p1.y); c.lineTo(p2.x, p2.y); c.stroke();

        if (i > 3 && i % 2 === 0) {
          const bDir = (i % 4 === 0 ? -1 : 1);
          const bLen = (height * 0.28) * (1 - i / pts.length);
          const bAng = ang + bDir * (0.45 + Math.random() * 0.35);
          const ex = p2.x + Math.cos(bAng) * bLen;
          const ey = p2.y + Math.sin(bAng) * bLen;
          c.strokeStyle = isForeground ? '#030607' : '#071113';
          c.lineWidth = Math.max(1.5, p2.w * 0.45);
          c.beginPath(); c.moveTo(p2.x, p2.y); c.quadraticCurveTo((p2.x + ex) / 2, (p2.y + ey) / 2 - 12, ex, ey); c.stroke();
          for (let t = 0; t < 2; t++) {
            const ta = bAng + (t === 0 ? -0.45 : 0.45);
            c.lineWidth = 1.2;
            c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex + Math.cos(ta) * bLen * 0.55, ey + Math.sin(ta) * bLen * 0.55); c.stroke();
          }
        }
      }
      for (let r = -2; r <= 2; r++) {
        c.strokeStyle = isForeground ? '#030607' : '#071113';
        c.lineWidth = trunkW * 0.28;
        c.beginPath();
        c.moveTo(bx, by - 6);
        c.quadraticCurveTo(bx + r * trunkW * 0.8, by + 8, bx + r * trunkW * 1.6, by + 18 + Math.abs(r) * 4);
        c.stroke();
      }
    };

    [[0.18, 0.81, 0.62, 16, 0.4], [0.34, 0.79, 0.56, 12, -0.3], [0.66, 0.79, 0.58, 13, 0.3], [0.83, 0.82, 0.64, 17, -0.4]].forEach(([rx, ry, hh, tw, d]) => {
      drawGnarledTree(w * rx, h * ry, h * hh, tw, d, false);
    });
    [[0.05, 0.92, 0.86, 32, 0.8], [0.95, 0.93, 0.88, 34, -0.85]].forEach(([rx, ry, hh, tw, d]) => {
      drawGnarledTree(w * rx, h * ry, h * hh, tw, d, true);
    });

    return off;
  },
  drawEtherealGhost(ctx, g, tick, px) {
    const gx = g.x - px * g.scale + Math.sin(tick * 0.7 + g.phase) * 22;
    const gy = g.y + Math.cos(tick * 1.1 + g.phase) * 11;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.scale(g.scale, g.scale);

    const aura = ctx.createRadialGradient(0, -10, 4, 0, 10, 82);
    aura.addColorStop(0, 'rgba(167, 243, 208, 0.22)');
    aura.addColorStop(0.55, 'rgba(52, 211, 153, 0.08)');
    aura.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(0, 5, 82, 0, Math.PI * 2); ctx.fill();

    for (let s = 0; s < 4; s++) {
      const w1 = Math.sin(tick * 1.9 + g.phase + s * 0.9) * 11;
      const w2 = Math.cos(tick * 1.5 + g.phase + s) * 8;
      const grad = ctx.createLinearGradient(0, -52, 0, 88);
      grad.addColorStop(0, `rgba(236, 253, 245, ${0.32 - s * 0.06})`);
      grad.addColorStop(0.45, `rgba(110, 231, 183, ${0.18 - s * 0.03})`);
      grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, -52);
      ctx.bezierCurveTo(-18 - s * 3, -52, -22 + w1, -18, -42 + w1 * 1.5, 16 + w2);
      ctx.quadraticCurveTo(-24, 18, -20 + w1, 68);
      ctx.quadraticCurveTo(-6, 54, 4 - w2, 86);
      ctx.quadraticCurveTo(16, 56, 24 - w1, 72);
      ctx.quadraticCurveTo(28, 22, 44 - w1 * 1.4, 14 - w2);
      ctx.bezierCurveTo(22 - w1, -18, 18 + s * 3, -52, 0, -52);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(236, 253, 245, 0.45)';
    ctx.beginPath(); ctx.ellipse(0, -34, 11, 14, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#fca5a5';
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#ef4444';
    ctx.beginPath(); ctx.ellipse(-4.5, -34, 1.8, 2.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(4.5, -34, 1.8, 2.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  initForestEngine(lanternCount, activePt, anchorPoints) {
    const stage = document.getElementById('ltForestStage');
    const canvas = document.getElementById('ltForestCanvas');
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    const w = (canvas.width = stage.clientWidth);
    const h = (canvas.height = stage.clientHeight);
    const backdrop = this.buildScenicBackdrop(w + 60, h + 30);

    this.lanternPhysics = Array.from({ length: lanternCount }, (_, i) => ({
      angle: (Math.random() - 0.5) * 0.08, vel: 0, phase: i * 0.7
    }));
    const fogBands = Array.from({ length: 14 }, (_, i) => ({
      x: (w / 8) * i, y: h * (0.64 + (i % 4) * 0.08),
      rx: 170 + Math.random() * 140, ry: 34 + Math.random() * 22,
      speed: (0.18 + Math.random() * 0.22) * (i % 2 === 0 ? 1 : -1),
      alpha: 0.09 + Math.random() * 0.08
    }));
    const ghosts = [
      { x: w * 0.21, y: h * 0.66, scale: 0.95, speedX: 0.24, phase: 0.3 },
      { x: w * 0.79, y: h * 0.63, scale: 0.88, speedX: -0.21, phase: 2.1 },
      { x: w * 0.39, y: h * 0.56, scale: 0.52, speedX: 0.14, phase: 3.4 },
      { x: w * 0.62, y: h * 0.54, scale: 0.38, speedX: -0.11, phase: 4.9 }
    ];
    const spores = Array.from({ length: 50 }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2,
      vx: (Math.random() - 0.5) * 0.25, vy: -0.12 - Math.random() * 0.32,
      isRed: Math.random() > 0.76, alpha: 0.25 + Math.random() * 0.65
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
      const px = this.mouse.x * 26;
      const py = this.mouse.y * 14;

      const wind = Math.sin(tick * 0.9) * 0.00045;
      this.lanternPhysics.forEach((p, idx) => {
        const el = document.getElementById(`lt-swing-${idx}`);
        if (!el) return;
        p.vel = (p.vel - 0.018 * p.angle + wind * Math.cos(p.phase)) * 0.985;
        p.angle += p.vel;
        el.style.transform = `rotate(${p.angle}rad)`;
      });

      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(backdrop, -30 - px, -15 - py);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      [-0.22, 0.02, 0.24].forEach((off, i) => {
        const mx = w * 0.5 - px, my = h * 0.24 - py;
        const rg = ctx.createLinearGradient(mx, my, mx + w * off, h);
        rg.addColorStop(0, 'rgba(167, 243, 208, 0.07)');
        rg.addColorStop(1, 'rgba(167, 243, 208, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(mx - 28, my); ctx.lineTo(mx + 28, my);
        ctx.lineTo(mx + w * off + 115 + Math.sin(tick + i) * 18, h);
        ctx.lineTo(mx + w * off - 115 + Math.sin(tick + i) * 18, h);
        ctx.closePath(); ctx.fill();
      });

      for (let i = 0; i < Math.min(lanternCount, anchorPoints.length); i++) {
        const pt = anchorPoints[i];
        const lx = (pt.x / 100) * w;
        const ly = (pt.y / 100) * h + pt.rope + 42;
        const flicker = 0.85 + 0.15 * Math.sin(tick * 5 + i);
        const lg = ctx.createRadialGradient(lx, ly, 6, lx, ly, 95 * flicker);
        lg.addColorStop(0, 'rgba(220, 38, 38, 0.22)');
        lg.addColorStop(0.5, 'rgba(245, 158, 11, 0.08)');
        lg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.arc(lx, ly, 95 * flicker, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      if (activePt) {
        const tx = (activePt.x / 100) * w;
        const ty = (activePt.y / 100) * h + 75;
        ctx.save();
        ctx.strokeStyle = 'rgba(220, 38, 38, 0.38)';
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

      ghosts.forEach(g => {
        g.x += g.speedX;
        if (g.x > w + 70) g.x = -70;
        if (g.x < -70) g.x = w + 70;
        this.drawEtherealGhost(ctx, g, tick, px);
      });

      fogBands.forEach(f => {
        f.x += f.speed;
        if (f.x - f.rx > w) f.x = -f.rx;
        if (f.x + f.rx < 0) f.x = w + f.rx;
        const fg = ctx.createRadialGradient(f.x, f.y, 12, f.x, f.y, f.rx);
        fg.addColorStop(0, `rgba(167, 243, 208, ${f.alpha})`);
        fg.addColorStop(1, 'rgba(5, 11, 13, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.ellipse(f.x, f.y, f.rx, f.ry, 0, 0, Math.PI * 2); ctx.fill();
      });

      spores.forEach(pt => {
        pt.x += pt.vx + Math.sin(tick + pt.y * 0.01) * 0.22;
        pt.y += pt.vy;
        if (pt.y < -10) { pt.y = h + 10; pt.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = pt.isRed ? `rgba(220,38,38,${pt.alpha})` : `rgba(167,243,208,${pt.alpha})`;
        ctx.fill();
      });

      this.animFrameId = requestAnimationFrame(loop);
    };
    this.animFrameId = requestAnimationFrame(loop);
  },
  nudgeLantern(idx, force) {
    if (this.lanternPhysics[idx]) this.lanternPhysics[idx].vel += (Math.random() > 0.5 ? 1 : -1) * force;
  },
  selectRoot(id) {
    this.selectedRootId = id;
    const r = document.getElementById('appRoot');
    if (r) this.render(r);
  },
  async sealRoot(id) {
    if (this.sealedIds.has(id)) return;
    this.sealedIds.add(id);
    localStorage.setItem('lt_sealed_hanja', JSON.stringify([...this.sealedIds]));
    if (window.WordsPage) WordsPage.showToast('✦ Корень запечатан! (+5 👻)', true);
    if (AppState.user && window.fbDb) {
      await window.fbDb.collection('users').doc(AppState.user.uid).update({
        xp: firebase.firestore.FieldValue.increment(5)
      }).catch(() => {});
    }
    const r = document.getElementById('appRoot');
    if (r) this.render(r);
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
