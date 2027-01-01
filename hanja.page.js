/* --- РАЗДЕЛ «ОЗЕРО ДРЕВНИХ ФОНАРЕЙ · ХАНЧА» (hanja.page.js) --- */
window.HanjaPage = {
  topic: 'all',
  search: '',
  activeLanternId: null,
  activeWordIdx: 0,
  processedWords: new Set(JSON.parse(localStorage.getItem('lt_hanja_done_words') || '[]')),
  sealedRoots: new Set(JSON.parse(localStorage.getItem('lt_sealed_hanja') || '[]')),
  animFrameId: null,
  mouse: { x: 0, y: 0, targetX: 0, targetY: 0 },

  getFallbackDB() {
    return {
      topics: [
        { id: 'all', title: 'Все корни' },
        { id: 'study', title: 'Учёба' },
        { id: 'people', title: 'Человек' },
        { id: 'nature', title: 'Природа' }
      ],
      roots: [
        { id: 'hak', topic: 'study', hanja: '學', hangul: '학', tr: 'хак', meaning: 'учиться, наука', strokes: 16, hint: 'Базовый корень всех слов об учёбе и школе.', words: [
          { word: '학생', tr: 'хаксэн', mean: 'ученик, студент', cat: 'study', formula: '學 (учиться) + 生 (человек) = 학생' },
          { word: '학교', tr: 'хаккё', mean: 'школа', cat: 'places', formula: '學 (учиться) + 校 (здание) = 학교' },
          { word: '대학교', tr: 'тэхаккё', mean: 'университет', cat: 'places', formula: '大 (большой) + 學 + 校 = 대학교' }
        ]},
        { id: 'saeng', topic: 'people', hanja: '生', hangul: '생', tr: 'сэн', meaning: 'жизнь, рождение, человек', strokes: 5, hint: 'Означает жизнь, рождение или человека определённого статуса.', words: [
          { word: '선생님', tr: 'сонсэнним', mean: 'учитель', cat: 'people', formula: '先 (раньше) + 生 (рождённый) + 님 = 선생님' },
          { word: '생활', tr: 'сэнхваль', mean: 'жизнь, быт', cat: 'abstract', formula: '生 (жизнь) + 活 (активный) = 생활' },
          { word: '생일', tr: 'сэниль', mean: 'день рождения', cat: 'time', formula: '生 (рождение) + 日 (день) = 생일' }
        ]},
        { id: 'in', topic: 'people', hanja: '人', hangul: '인', tr: 'ин', meaning: 'человек', strokes: 2, hint: 'Указывает на человека или национальность.', words: [
          { word: '한국인', tr: 'хангугин', mean: 'кореец', cat: 'people', formula: '韓國 (Корея) + 人 (человек) = 한국인' },
          { word: '인간', tr: 'инган', mean: 'человек, человечество', cat: 'people', formula: '人 (человек) + 間 (между) = 인간' }
        ]},
        { id: 'il', topic: 'nature', hanja: '日', hangul: '일', tr: 'иль', meaning: 'солнце, день', strokes: 4, hint: 'Используется в датах, днях недели и словах о солнце.', words: [
          { word: '일기', tr: 'ильги', mean: 'дневник; погода', cat: 'nature', formula: '日 (день) + 記 (запись) = 일기' },
          { word: '매일', tr: 'мэиль', mean: 'каждый день', cat: 'time', formula: '每 (каждый) + 日 (день) = 매일' }
        ]},
        { id: 'wol', topic: 'nature', hanja: '月', hangul: '월', tr: 'воль', meaning: 'луна, месяц', strokes: 4, hint: 'Обозначает луну и календарные месяцы.', words: [
          { word: '월요일', tr: 'ворёиль', mean: 'понедельник', cat: 'time', formula: '月 (луна) + 曜 + 日 = 월요일' },
          { word: '세월', tr: 'сэволь', mean: 'время, годы', cat: 'time', formula: '歲 (год) + 月 (месяц) = 세월' }
        ]},
        { id: 'guk', topic: 'people', hanja: '國', hangul: '국', tr: 'кук', meaning: 'страна, государство', strokes: 11, hint: 'Встречается в названиях стран и государственных понятий.', words: [
          { word: '한국', tr: 'хангук', mean: 'Южная Корея', cat: 'places', formula: '韓 (Корея) + 國 (страна) = 한국' },
          { word: '외국어', tr: 'вэгуго', mean: 'иностранный язык', cat: 'study', formula: '外 (внешний) + 國 + 語 = 외국어' }
        ]},
        { id: 'eo', topic: 'study', hanja: '語', hangul: '어', tr: 'о', meaning: 'язык, слово', strokes: 14, hint: 'Добавляется к названию страны, чтобы обозначить язык.', words: [
          { word: '한국어', tr: 'хангуго', mean: 'корейский язык', cat: 'study', formula: '韓國 (Корея) + 語 (язык) = 한국어' },
          { word: '단어', tr: 'тано', mean: 'слово, лексика', cat: 'study', formula: '單 (одиночный) + 語 (слово) = 단어' }
        ]},
        { id: 'mun', topic: 'study', hanja: '文', hangul: '문', tr: 'мун', meaning: 'письмо, культура, текст', strokes: 4, hint: 'Связано с письменностью и культурой.', words: [
          { word: '문화', tr: 'мунхва', mean: 'культура', cat: 'abstract', formula: '文 (письмо) + 化 (развитие) = 문화' },
          { word: '문법', tr: 'мунбоп', mean: 'грамматика', cat: 'study', formula: '文 (текст) + 法 (закон) = 문법' }
        ]},
        { id: 'san', topic: 'nature', hanja: '山', hangul: '산', tr: 'сан', meaning: 'гора', strokes: 3, hint: 'Пиктограмма трёх горных вершин.', words: [
          { word: '등산', tr: 'тынсан', mean: 'поход в горы', cat: 'nature', formula: '登 (подниматься) + 山 (гора) = 등산' },
          { word: '화산', tr: 'хвасан', mean: 'вулкан', cat: 'nature', formula: '火 (огонь) + 山 (гора) = 화산' }
        ]},
        { id: 'su', topic: 'nature', hanja: '水', hangul: '수', tr: 'су', meaning: 'вода', strokes: 4, hint: 'Связано с водой и жидкостями.', words: [
          { word: '수영', tr: 'суён', mean: 'плавание', cat: 'nature', formula: '水 (вода) + 泳 (плыть) = 수영' },
          { word: '음료수', tr: 'ымнёсу', mean: 'напиток', cat: 'food', formula: '飮料 (питьё) + 水 (вода) = 음료수' }
        ]}
      ]
    };
  },

  isRootCompleted(r) {
    if (this.sealedRoots.has(r.id)) return true;
    const words = r.words || [];
    return words.length > 0 && words.every(w => this.processedWords.has(r.id + ':' + w.word));
  },

  getUnlockedCount(allRoots) {
    let unlocked = 1;
    for (let i = 0; i < allRoots.length - 1; i++) {
      if (this.isRootCompleted(allRoots[i])) unlocked++;
      else break;
    }
    return unlocked;
  },
  render(root) {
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

    const allRoots = db.roots || [];
    const unlockedCount = this.getUnlockedCount(allRoots);

    // Перспективная тропа фонарей на воде: от самого ближнего внизу вглубь тумана
    const trailSlots = [
      { x: 52, y: 84, scale: 1.18 },
      { x: 64, y: 74, scale: 1.02 },
      { x: 47, y: 66, scale: 0.90 },
      { x: 61, y: 59, scale: 0.80 },
      { x: 51, y: 53, scale: 0.72 },
      { x: 63, y: 48, scale: 0.65 },
      { x: 53, y: 43, scale: 0.59 },
      { x: 60, y: 39, scale: 0.54 },
      { x: 49, y: 35, scale: 0.50 },
      { x: 57, y: 32, scale: 0.46 }
    ];

    const lanternsHtml = allRoots.slice(0, trailSlots.length).map((r, idx) => {
      const slot = trailSlots[idx];
      const isUnlocked = idx < unlockedCount;
      const isCompleted = this.isRootCompleted(r);
      const isCurrent = isUnlocked && !isCompleted;
      const glow = isCompleted ? '#34d399' : (isCurrent ? '#f59e0b' : '#475569');
      const eyeColor = isCompleted ? '#34d399' : (isCurrent ? '#ef4444' : '#334155');
      const doneCount = (r.words || []).filter(w => this.processedWords.has(r.id + ':' + w.word)).length;
      const totalCount = (r.words || []).length;

      return `<div onclick="HanjaPage.openLantern('${r.id}', ${isUnlocked})"
        style="position:absolute; left:${slot.x}%; top:${slot.y}%; transform:translate(-50%, -50%) scale(${slot.scale}); z-index:${30 - idx}; cursor:${isUnlocked ? 'pointer' : 'not-allowed'}; user-select:none; transition:transform 0.25s ease;">
        <div class="${isCurrent ? 'lt-lantern-bob-active' : 'lt-lantern-bob'}" style="display:flex; flex-direction:column; align-items:center;">
          <div style="width:46px; height:6px; background:#090d0f; border:1px solid ${glow};"></div>
          <div style="position:relative; width:74px; height:92px; background:radial-gradient(circle at 50% 50%, ${isCurrent ? 'rgba(245,158,11,0.58)' : (isCompleted ? 'rgba(16,185,129,0.42)' : 'rgba(15,23,42,0.88)')}, rgba(7,11,14,0.96)); border:1px solid ${glow}; box-shadow:0 0 ${isCurrent ? '36px' : (isCompleted ? '24px' : '6px')} ${glow}88, inset 0 0 18px ${glow}55; display:flex; flex-direction:column; align-items:center; justify-content:center;">
            ${!isUnlocked ? '<div style="position:absolute; inset:0; background:rgba(3,7,10,0.72); display:flex; align-items:center; justify-content:center; font-size:1.25rem; z-index:4;">🔒</div>' : ''}
            <div style="display:flex; gap:14px; margin-bottom:4px;">
              <span class="${isUnlocked ? 'lt-lantern-eye' : ''}" style="width:7px; height:5px; background:${eyeColor}; box-shadow:0 0 8px ${eyeColor}; display:inline-block;"></span>
              <span class="${isUnlocked ? 'lt-lantern-eye' : ''}" style="width:7px; height:5px; background:${eyeColor}; box-shadow:0 0 8px ${eyeColor}; display:inline-block;"></span>
            </div>
            <div style="font-size:2.1rem; font-weight:900; color:${isUnlocked ? '#fff' : '#64748b'}; text-shadow:0 0 12px ${glow}; line-height:1;">${r.hanja}</div>
            <div style="font-size:0.7rem; font-weight:700; color:${isUnlocked ? '#fde68a' : '#475569'}; margin-top:4px;">${r.hangul} · ${doneCount}/${totalCount}</div>
          </div>
          <div style="width:50px; height:5px; background:#090d0f; border:1px solid ${glow};"></div>
          <div style="width:66px; height:18px; margin-top:3px; background:radial-gradient(ellipse at center, ${glow}55 0%, transparent 72%); filter:blur(2px);"></div>
        </div>
      </div>`;
    }).join('');

    const activeRoot = allRoots.find(r => r.id === this.activeLanternId) || null;
    let overlayHtml = '';
    if (activeRoot) {
      const words = activeRoot.words || [];
      if (this.activeWordIdx >= words.length) this.activeWordIdx = 0;
      const w = words[this.activeWordIdx];
      const safeW = w ? w.word.replace(/'/g, "\\'") : '';
      const isDone = w ? this.processedWords.has(activeRoot.id + ':' + w.word) : false;

      const pillsHtml = words.map((item, i) => {
        const itemDone = this.processedWords.has(activeRoot.id + ':' + item.word);
        const sel = i === this.activeWordIdx;
        return `<button type="button" onclick="HanjaPage.selectWordIdx(${i})" style="padding:5px 10px; border-radius:0; font-size:0.76rem; font-weight:700; cursor:pointer; border:1px solid ${sel ? '#f59e0b' : (itemDone ? '#10b981' : 'rgba(255,255,255,0.16)')}; background:${sel ? 'rgba(245,158,11,0.28)' : (itemDone ? 'rgba(16,185,129,0.2)' : 'rgba(12,14,20,0.85)')}; color:#fff;">
          ${itemDone ? '✓ ' : ''}${item.word}
        </button>`;
      }).join('');

      overlayHtml = `<div style="position:absolute; inset:0; z-index:40; background:rgba(4,8,11,0.78); backdrop-filter:blur(7px); display:flex; align-items:center; justify-content:center; padding:18px;">
        <div style="display:flex; align-items:center; justify-content:center; gap:28px; flex-wrap:wrap; max-width:920px; width:100%;">
          <!-- Увеличенный резной фонарь со словом внутри -->
          <div style="display:flex; flex-direction:column; align-items:center; flex:1; min-width:300px; max-width:430px;">
            <div style="width:140px; height:10px; background:#090d0f; border:1px solid #f59e0b;"></div>
            <div style="width:210px; height:12px; background:#11181c; border:1px solid #f59e0b;"></div>
            <div style="width:100%; background:radial-gradient(circle at 50% 35%, rgba(245,158,11,0.24), rgba(10,14,18,0.97) 75%); border:2px solid #f59e0b; box-shadow:0 0 55px rgba(245,158,11,0.42), inset 0 0 28px rgba(220,38,38,0.25); padding:20px; position:relative;">
              <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(245,158,11,0.3); padding-bottom:10px; margin-bottom:12px;">
                <div style="display:flex; align-items:center; gap:10px;">
                  <span style="font-size:2.1rem; font-weight:900; color:#fcd34d; text-shadow:0 0 14px #f59e0b;">${activeRoot.hanja}</span>
                  <div>
                    <div style="font-size:0.95rem; font-weight:800; color:#fff;">${activeRoot.hangul} [${activeRoot.tr}]</div>
                    <div style="font-size:0.78rem; color:#fde68a;">${activeRoot.meaning}</div>
                  </div>
                </div>
                <button type="button" onclick="HanjaPage.closeLantern()" style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.2); color:#fff; padding:5px 10px; border-radius:0; cursor:pointer; font-size:0.78rem;">✕ Закрыть</button>
              </div>
              <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:14px;">${pillsHtml}</div>
              ${w ? `<div style="background:rgba(6,9,13,0.85); border:1px solid rgba(245,158,11,0.4); padding:16px; text-align:center;">
                <div style="font-size:2rem; font-weight:900; color:#fff; letter-spacing:1px;">${w.word}</div>
                <div style="font-size:0.92rem; color:#fca5a5; font-weight:700; margin-top:2px;">[${w.tr}]</div>
                <div style="font-size:1.15rem; font-weight:800; color:#fcd34d; margin-top:8px;">${w.mean}</div>
                <div style="font-size:0.78rem; color:#cbd5e1; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08); padding:6px 8px; margin-top:10px;">
                  Формула: <span style="color:#fde68a; font-weight:700;">${w.formula}</span>
                </div>
                <div style="display:flex; justify-content:center; gap:8px; margin-top:12px;">
                  <button type="button" class="lt-icon-btn" style="padding:6px 12px; border-radius:0;" onclick="HanjaPage.speak('${safeW}')">🔊 Слушать</button>
                  <button type="button" class="lt-icon-btn" style="padding:6px 12px; border-radius:0;" onclick="HanjaPage.checkSpeech('${safeW}')">🎤 Произнести</button>
                </div>
              </div>` : ''}
            </div>
            <div style="width:220px; height:12px; background:#11181c; border:1px solid #f59e0b;"></div>
          </div>

          <!-- Жуткий Призрак с облачком мыслей (Выучить / Повторить позже) -->
          <div style="display:flex; flex-direction:column; align-items:center; max-width:340px;">
            <div style="position:relative; background:rgba(12,14,20,0.95); border:1px solid #dc2626; box-shadow:0 0 28px rgba(220,38,38,0.35); padding:16px 18px; margin-bottom:14px; text-align:center;">
              <div style="font-size:0.7rem; text-transform:uppercase; letter-spacing:1.1px; color:#f87171; font-weight:800; margin-bottom:6px;">
                👻 Шёпот Духа Озера
              </div>
              <div style="font-size:0.86rem; color:#e5e7eb; line-height:1.4; margin-bottom:14px;">
                ${isDone ? 'Это слово уже в твоей власти. Выбери следующее или запечатай фонарь!' : 'Куда направить душу этого слова, путник?'}
              </div>
              <div style="display:flex; gap:10px; justify-content:center;">
                <button type="button" class="lt-btn-primary" style="padding:9px 14px; border-radius:0; font-weight:800;" onclick="HanjaPage.learnCurrentWord()">
                  ✓ Выучить (+1 👻)
                </button>
                <button type="button" class="lt-btn-secondary" style="padding:9px 14px; border-radius:0; border-color:#f59e0b; color:#fde68a;" onclick="HanjaPage.repeatWordLater()">
                  ⏳ Повторить позже
                </button>
              </div>
            </div>
            <svg viewBox="0 0 140 165" style="width:125px; height:145px; overflow:visible;">
              <defs>
                <filter id="ltLakeGhostSmoke" x="-30%" y="-30%" width="160%" height="160%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.022 0.05" numOctaves="3" seed="5">
                    <animate attributeName="baseFrequency" dur="6s" values="0.022 0.05; 0.038 0.08; 0.022 0.05" repeatCount="indefinite"/>
                  </feTurbulence>
                  <feDisplacementMap in="SourceGraphic" scale="13"/>
                </filter>
                <linearGradient id="ltLakeGhostGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#f8fafc" stop-opacity="0.88"/>
                  <stop offset="60%" stop-color="#94a3b8" stop-opacity="0.4"/>
                  <stop offset="100%" stop-color="#dc2626" stop-opacity="0"/>
                </linearGradient>
              </defs>
              <path filter="url(#ltLakeGhostSmoke)" fill="url(#ltLakeGhostGrad)" d="M70,14 C40,14 26,44 28,84 C30,118 14,142 24,162 C40,150 52,166 70,156 C88,166 102,150 116,162 C124,140 108,116 112,82 C114,44 98,14 70,14 Z"/>
              <ellipse cx="55" cy="56" rx="5" ry="7" fill="#ef4444">
                <animate attributeName="opacity" values="0.5;1;0.5" dur="2.1s" repeatCount="indefinite"/>
              </ellipse>
              <ellipse cx="83" cy="56" rx="5" ry="7" fill="#ef4444">
                <animate attributeName="opacity" values="0.5;1;0.5" dur="2.1s" begin="1s" repeatCount="indefinite"/>
              </ellipse>
            </svg>
          </div>
        </div>
      </div>`;
    }

    root.innerHTML = `<style>
      @keyframes ltLanternBob { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-5px); } }
      .lt-lantern-bob { animation: ltLanternBob 4.2s ease-in-out infinite; }
      .lt-lantern-bob-active { animation: ltLanternBob 2.6s ease-in-out infinite; }
      @keyframes ltEyeFlicker { 0%,100% { opacity: 1; } 45% { opacity: 0.45; } 50% { opacity: 0.95; } 78% { opacity: 0.35; } }
      .lt-lantern-eye { animation: ltEyeFlicker 2.8s infinite; }
    </style>
    <div style="width:100%; max-width:1440px; margin:0 auto;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:12px; padding:12px 18px; background:rgba(12,14,20,0.92); backdrop-filter:blur(12px); border:1px solid rgba(220,38,38,0.45); border-radius:0;">
        <div>
          <h2 style="font-size:1.15rem; margin:0; letter-spacing:0.6px;">ОЗЕРО ДРЕВНИХ ФОНАРЕЙ · ХАНЧА (漢字)</h2>
          <div style="font-size:0.8rem; color:#9ca3af; margin-top:2px;">Открыто фонарей: <span style="color:#f59e0b; font-weight:700;">${unlockedCount}</span> из ${allRoots.length} · Нажми на ближний светящийся фонарь</div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="lt-btn-primary" style="padding:7px 14px; border-radius:0;" onclick="HanjaPage.openQuizModal()">👻 Ритуал слияния (+10 👻)</button>
          <button class="lt-btn-secondary" style="padding:7px 14px; border-radius:0;" onclick="Router.go('\\/courses\\/', { lang: 'ko' })">← К курсу</button>
        </div>
      </div>
      <div id="ltForestStage" style="position:relative; width:100%; height:680px; background:#060c10; border:1px solid rgba(52,211,153,0.4); overflow:hidden;">
        <canvas id="ltForestCanvas" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:2;"></canvas>
        <div style="position:absolute; inset:0; z-index:10;">${lanternsHtml}</div>
        ${overlayHtml}
      </div>
    </div>`;

    this.initLakeEngine(allRoots.slice(0, trailSlots.length), trailSlots, unlockedCount);
  },
  buildLakeBackdrop(w, h) {
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const c = off.getContext('2d');

    const sky = c.createLinearGradient(0, 0, 0, h * 0.45);
    sky.addColorStop(0, '#070b12');
    sky.addColorStop(0.55, '#13222d');
    sky.addColorStop(1, '#1d353a');
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h * 0.45);

    const mx = w * 0.72, my = h * 0.14;
    const moonGlow = c.createRadialGradient(mx, my, 8, mx, my, 120);
    moonGlow.addColorStop(0, 'rgba(241, 245, 249, 0.85)');
    moonGlow.addColorStop(0.35, 'rgba(148, 197, 204, 0.25)');
    moonGlow.addColorStop(1, 'rgba(15, 23, 42, 0)');
    c.fillStyle = moonGlow;
    c.beginPath(); c.arc(mx, my, 120, 0, Math.PI * 2); c.fill();

    c.fillStyle = '#f8fafc';
    c.beginPath(); c.arc(mx, my, 20, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#111e28';
    c.beginPath(); c.arc(mx - 8, my - 4, 17, 0, Math.PI * 2); c.fill();

    const drawPine = (x, baseY, height, width, color) => {
      c.fillStyle = color;
      const tiers = 6;
      for (let t = 0; t < tiers; t++) {
        const ty = baseY - (height / tiers) * t;
        const th = (height / tiers) * 1.65;
        const tw = width * (1 - t / (tiers + 1.2));
        c.beginPath();
        c.moveTo(x, ty - th);
        c.lineTo(x - tw, ty);
        c.lineTo(x + tw, ty);
        c.closePath();
        c.fill();
      }
    };

    for (let i = 0; i < 42; i++) {
      const px = (w / 40) * i + (Math.random() - 0.5) * 18;
      const ph = 70 + Math.random() * 85;
      drawPine(px, h * 0.37, ph, 14 + Math.random() * 10, '#0c191f');
    }

    const water = c.createLinearGradient(0, h * 0.35, 0, h);
    water.addColorStop(0, '#182c32');
    water.addColorStop(0.4, '#0c171d');
    water.addColorStop(1, '#050a0e');
    c.fillStyle = water;
    c.fillRect(0, h * 0.35, w, h * 0.65);

    c.fillStyle = '#060c10';
    c.beginPath();
    c.moveTo(0, h * 0.56);
    c.quadraticCurveTo(w * 0.24, h * 0.64, w * 0.35, h * 0.84);
    c.quadraticCurveTo(w * 0.22, h * 0.96, 0, h);
    c.closePath();
    c.fill();

    c.beginPath();
    c.moveTo(w, h * 0.54);
    c.quadraticCurveTo(w * 0.78, h * 0.65, w * 0.72, h * 0.86);
    c.quadraticCurveTo(w * 0.84, h * 0.96, w, h);
    c.closePath();
    c.fill();

    [[0.04, 0.62, 240, 48], [0.11, 0.66, 190, 38], [0.95, 0.6, 250, 52], [0.88, 0.65, 180, 36]].forEach(([rx, ry, ph, pw]) => {
      drawPine(w * rx, h * ry, ph, pw, '#030709');
    });

    return off;
  },

  initLakeEngine(roots, slots, unlockedCount) {
    const stage = document.getElementById('ltForestStage');
    const canvas = document.getElementById('ltForestCanvas');
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    const w = (canvas.width = stage.clientWidth);
    const h = (canvas.height = stage.clientHeight);
    const backdrop = this.buildLakeBackdrop(w + 40, h + 20);

    const fogLayers = Array.from({ length: 18 }, (_, i) => ({
      x: (w / 10) * i,
      y: h * (0.32 + (i % 5) * 0.09),
      rx: 180 + Math.random() * 170,
      ry: 28 + Math.random() * 24,
      speed: (0.22 + Math.random() * 0.28) * (i % 2 === 0 ? 1 : -1),
      alpha: 0.08 + Math.random() * 0.09
    }));

    const bioPatches = Array.from({ length: 34 }, (_, i) => {
      const leftBank = i % 2 === 0;
      return {
        x: leftBank ? w * (0.03 + Math.random() * 0.26) : w * (0.74 + Math.random() * 0.24),
        y: h * (0.62 + Math.random() * 0.34),
        rx: 10 + Math.random() * 22,
        ry: 3 + Math.random() * 6,
        phase: Math.random() * Math.PI * 2
      };
    });

    stage.onmousemove = (e) => {
      const rect = stage.getBoundingClientRect();
      this.mouse.targetX = (e.clientX - rect.left) / rect.width - 0.5;
      this.mouse.targetY = (e.clientY - rect.top) / rect.height - 0.5;
    };

    let tick = 0;
    const loop = () => {
      if (!document.getElementById('ltForestCanvas')) return;
      tick += 0.02;
      this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.07;
      this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.07;
      const px = this.mouse.x * 18;
      const py = this.mouse.y * 10;

      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(backdrop, -20 - px, -10 - py);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      bioPatches.forEach(b => {
        const pulse = 0.45 + 0.55 * Math.sin(tick * 2.2 + b.phase);
        const bg = ctx.createRadialGradient(b.x - px * 1.1, b.y - py, 1, b.x - px * 1.1, b.y - py, b.rx);
        bg.addColorStop(0, `rgba(45, 212, 191, ${0.42 * pulse})`);
        bg.addColorStop(1, 'rgba(16, 185, 129, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.ellipse(b.x - px * 1.1, b.y - py, b.rx, b.ry, 0, 0, Math.PI * 2); ctx.fill();
      });

      roots.forEach((r, idx) => {
        if (idx >= unlockedCount) return;
        const sl = slots[idx];
        const lx = (sl.x / 100) * w;
        const ly = (sl.y / 100) * h + 45 * sl.scale;
        const isDone = this.isRootCompleted(r);
        const col = isDone ? '52, 211, 153' : '245, 158, 11';
        for (let wv = 0; wv < 4; wv++) {
          const wy = ly + 8 + wv * 7 * sl.scale;
          const ww = (26 - wv * 4) * sl.scale + Math.sin(tick * 3 + wv + idx) * 4;
          ctx.strokeStyle = `rgba(${col}, ${0.26 - wv * 0.05})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(lx - ww, wy);
          ctx.lineTo(lx + ww, wy);
          ctx.stroke();
        }
      });
      ctx.restore();

      fogLayers.forEach(f => {
        f.x += f.speed;
        if (f.x - f.rx > w) f.x = -f.rx;
        if (f.x + f.rx < 0) f.x = w + f.rx;
        const fg = ctx.createRadialGradient(f.x, f.y, 10, f.x, f.y, f.rx);
        fg.addColorStop(0, `rgba(186, 230, 253, ${f.alpha})`);
        fg.addColorStop(1, 'rgba(10, 20, 26, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.ellipse(f.x, f.y, f.rx, f.ry, 0, 0, Math.PI * 2); ctx.fill();
      });

      this.animFrameId = requestAnimationFrame(loop);
    };
    this.animFrameId = requestAnimationFrame(loop);
  },
  openLantern(rootId, isUnlocked) {
    if (!isUnlocked) {
      if (window.WordsPage) WordsPage.showToast('🔒 Сначала распредели все слова предыдущего фонаря!', false);
      return;
    }
    this.activeLanternId = rootId;
    this.activeWordIdx = 0;
    const r = document.getElementById('appRoot');
    if (r) this.render(r);
  },

  closeLantern() {
    this.activeLanternId = null;
    const r = document.getElementById('appRoot');
    if (r) this.render(r);
  },

  selectWordIdx(i) {
    this.activeWordIdx = i;
    const r = document.getElementById('appRoot');
    if (r) this.render(r);
  },

  markWordHandled(rootObj, wordObj) {
    this.processedWords.add(rootObj.id + ':' + wordObj.word);
    localStorage.setItem('lt_hanja_done_words', JSON.stringify([...this.processedWords]));

    const words = rootObj.words || [];
    const nextIdx = words.findIndex(item => !this.processedWords.has(rootObj.id + ':' + item.word));
    if (nextIdx >= 0) {
      this.activeWordIdx = nextIdx;
    } else {
      this.sealedRoots.add(rootObj.id);
      localStorage.setItem('lt_sealed_hanja', JSON.stringify([...this.sealedRoots]));
      this.activeLanternId = null;
      if (window.WordsPage) WordsPage.showToast('✦ Фонарь «' + rootObj.hanja + '» очищен! Открыт следующий фонарь!', true);
    }
    const r = document.getElementById('appRoot');
    if (r) this.render(r);
  },

  async learnCurrentWord() {
    const db = window.HanjaDataBase;
    const rootObj = (db?.roots || []).find(r => r.id === this.activeLanternId);
    const wObj = rootObj?.words?.[this.activeWordIdx];
    if (!rootObj || !wObj) return;

    const customObj = {
      id: 'hanja_' + wObj.word,
      lang: 'ko',
      cat: wObj.cat || 'abstract',
      sub: 'Ханча: ' + rootObj.hanja + ' (' + rootObj.hangul + ')',
      word: wObj.word,
      tr: wObj.tr,
      mean: wObj.mean,
      ex: '',
      exTr: 'Формула: ' + wObj.formula,
      isCustom: true
    };

    if (AppState.user && window.fbDb) {
      await window.fbDb.collection('users').doc(AppState.user.uid).set({
        customWords: firebase.firestore.FieldValue.arrayUnion(customObj),
        personalDict: firebase.firestore.FieldValue.arrayUnion(customObj.id),
        xp: firebase.firestore.FieldValue.increment(1)
      }, { merge: true }).catch(() => {});
    }

    if (window.WordsPage) WordsPage.showToast('✓ «' + wObj.word + '» в Личном словаре (+1 👻)', true);
    this.markWordHandled(rootObj, wObj);
  },

  repeatWordLater() {
    const db = window.HanjaDataBase;
    const rootObj = (db?.roots || []).find(r => r.id === this.activeLanternId);
    const wObj = rootObj?.words?.[this.activeWordIdx];
    if (!rootObj || !wObj) return;

    const wordId = 'hanja_' + wObj.word;
    const store = JSON.parse(localStorage.getItem('lt_ghost_words') || '{"date":"","today":[],"mistakes":{}}');
    store.date = new Date().toISOString().slice(0, 10);
    store.today = Array.isArray(store.today) ? store.today : [];
    store.mistakes = store.mistakes || {};

    const entry = {
      id: wordId,
      lang: 'ko',
      word: wObj.word,
      tr: wObj.tr,
      mean: wObj.mean,
      ex: '',
      exTr: wObj.formula
    };

    if (!store.today.some(x => x.id === wordId)) {
      store.today.push(entry);
    }
    store.mistakes[wordId] = Object.assign({}, entry, { count: (store.mistakes[wordId]?.count || 0) + 1 });
    localStorage.setItem('lt_ghost_words', JSON.stringify(store));
    localStorage.removeItem('lt_ghost_snooze');

    if (window.GhostCompanion && typeof window.GhostCompanion.tryShow === 'function') {
      setTimeout(() => window.GhostCompanion.tryShow(), 600);
    }
    if (window.WordsPage) WordsPage.showToast('👻 Призрак забрал «' + wObj.word + '» на повторение каждые 2.5 мин!', true);
    this.markWordHandled(rootObj, wObj);
  },

  speak(t) { if (window.WordsPage) { WordsPage.lang = 'ko'; WordsPage.speak(t); } },
  checkSpeech(t) { if (window.WordsPage) { WordsPage.lang = 'ko'; WordsPage.checkSpeech(t); } },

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

