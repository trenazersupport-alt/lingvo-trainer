/* --- ЛИЧНЫЙ СЛОВАРЬ KR / GB (dictionary.page.js) --- */
window.DictionaryPage = {
  lang: 'ko',
  folder: null, // 'dict' | 'repeat' | 'learned'
  cat: null,
  wardrobeOpen: false,
  bookPage: 0,
  userData: { dict: [], repeat: [], learned: [], custom: [] },

  async render(root, params = {}) {
    this.lang = params.lang || AppState.selectedLang || 'ko';
    AppState.selectedLang = this.lang;
    if (params.folder !== undefined) {
      this.folder = params.folder || null;
      this.bookPage = 0;
    }
    this.cat = params.cat || null;

    document.body.classList.remove('theme-ko', 'theme-en');
    document.body.classList.add(this.lang === 'ko' ? 'theme-ko' : 'theme-en');

    await this.loadData();
    this.renderWardrobeRoom(root);
  },

  async loadData() {
    if (!AppState.user || !window.fbDb) return;
    try {
      const doc = await window.fbDb.collection('users').doc(AppState.user.uid).get();
      const d = doc.exists ? doc.data() : {};
      this.userData = {
        dict: d.personalDict || [],
        repeat: d.repeatWords || [],
        learned: d.learnedWords || [],
        custom: (d.customWords || []).filter(w => w.lang === this.lang)
      };
    } catch (e) {}
  },

  getWordsInFolder(folderKey) {
    const baseWords = window.WordsDataBase?.words?.[this.lang] || [];
    const customWords = this.userData.custom || [];
    const allPool = [...customWords, ...baseWords];
    const ids = this.userData[folderKey] || [];
    return allPool.filter(w => ids.includes(w.id));
  },

  toggleWardrobe(forceOpen = null) {
    this.wardrobeOpen = forceOpen !== null ? Boolean(forceOpen) : !this.wardrobeOpen;
    const doorsWrap = document.getElementById('ltWardrobeDoors');
    const hint = document.getElementById('ltWardrobeHint');
    if (doorsWrap) {
      if (this.wardrobeOpen) doorsWrap.classList.add('is-open');
      else doorsWrap.classList.remove('is-open');
    }
    if (hint) {
      hint.style.opacity = this.wardrobeOpen ? '0' : '1';
    }
  },

  openShelfBook(folderKey) {
    this.wardrobeOpen = true;
    this.folder = folderKey;
    this.cat = null;
    this.bookPage = 0;
    const root = document.getElementById('appRoot');
    if (root) this.renderWardrobeRoom(root);
  },

  closeShelfBook() {
    this.folder = null;
    this.cat = null;
    this.bookPage = 0;
    const root = document.getElementById('appRoot');
    if (root) this.renderWardrobeRoom(root);
  },
  
    getWardrobeShelvesHtml() {
    const shelves = [
      { key: 'dict', title: 'Мои добавленные слова', sub: 'Личные слова и база', count: this.getWordsInFolder('dict').length, accent: '#f59e0b', colors: ['#7c2d12', '#991b1b', '#854d0e', '#4c1d95', '#78350f'] },
      { key: 'repeat', title: 'Повторить', sub: 'Слова на закреплении', count: this.getWordsInFolder('repeat').length, accent: '#fb7185', colors: ['#881337', '#1e3a8a', '#7f1d1d', '#713f12'] },
      { key: 'learned', title: 'Выучено', sub: 'Освоенные слова курса', count: this.getWordsInFolder('learned').length, accent: '#34d399', colors: ['#065f46', '#115e59', '#3f6212', '#78350f', '#1e293b'] }
    ];

    return shelves.map((sh) => {
      const booksHtml = sh.colors.map((col, idx) => {
        const h = 84 + ((idx * 7) % 15);
        const tilt = idx === sh.colors.length - 1 ? 'transform:rotate(-6deg) translateX(4px); transform-origin:bottom left;' : '';
        const ribbon = idx === 1 ? `<span style="position:absolute; top:0; right:4px; width:4px; height:20px; background:${sh.accent};"></span>` : '';
        return `<div style="width:23px; height:${h}px; background:linear-gradient(90deg, rgba(0,0,0,0.45), ${col} 30%, ${col} 75%, rgba(0,0,0,0.55)); border-radius:3px 3px 0 0; border-top:2px solid rgba(254,243,199,0.25); box-shadow:inset 0 7px 0 rgba(251,191,36,0.2), 2px 2px 6px rgba(0,0,0,0.75); position:relative; flex-shrink:0; ${tilt}">${ribbon}</div>`;
      }).join('');

      return `
        <div class="lt-wardrobe-shelf" onclick="DictionaryPage.openShelfBook('${sh.key}')" title="Открыть книгу: ${sh.title}">
          <div style="display:flex; align-items:flex-end; justify-content:space-between; gap:10px; padding:0 14px; height:104px;">
            <div style="display:flex; align-items:flex-end; gap:3px; height:100%;">${booksHtml}</div>
            <div style="flex:1; text-align:right; padding-bottom:10px; min-width:0;">
              <div style="font-size:14px; font-weight:800; color:#fef3c7; text-shadow:0 2px 6px rgba(0,0,0,0.95); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${sh.title}</div>
              <div style="font-size:11px; color:#d6c5a3; opacity:0.85; margin-top:2px;">${sh.sub}</div>
              <span style="display:inline-block; margin-top:5px; font-size:11px; font-weight:800; color:${sh.accent}; background:rgba(15,10,5,0.82); border:1px solid ${sh.accent}; padding:1px 8px; border-radius:999px;">${sh.count} сл.</span>
            </div>
          </div>
          <div style="height:12px; background:linear-gradient(180deg, #5c3a21 0%, #3b2313 65%, #1f1108 100%); border-top:1px solid rgba(254,243,199,0.18); box-shadow:0 8px 16px rgba(0,0,0,0.85);"></div>
        </div>`;
    }).join('');
  },
  renderWardrobeRoom(root) {
    const isKo = this.lang === 'ko';
    const shelvesHtml = this.getWardrobeShelvesHtml();

    root.innerHTML = `
      <style>
        @keyframes ltLampGlow { 0%,100%{opacity:.88;transform:translate(-50%,-50%) scale(1)} 50%{opacity:1;transform:translate(-50%,-50%) scale(1.06)} }
        .lt-room-scene { position:relative; width:100%; height:610px; overflow:hidden; border:1px solid rgba(180,120,60,0.35); background:radial-gradient(circle at 24% 38%, rgba(251,191,36,0.24) 0%, rgba(180,83,9,0.12) 28%, rgba(10,12,18,0.95) 68%), repeating-linear-gradient(90deg, #1b1715 0px, #231e1b 46px, #120f0d 48px); box-shadow:inset 0 0 90px rgba(0,0,0,0.92); user-select:none; }
        .lt-room-floor { position:absolute; left:0; right:0; bottom:0; height:118px; background:linear-gradient(180deg, rgba(0,0,0,0.7), rgba(15,11,8,0.25) 40%, rgba(0,0,0,0.85)), repeating-linear-gradient(90deg, #27201b 0px, #352b24 64px, #16120f 67px); border-top:2px solid rgba(0,0,0,0.85); z-index:2; }
        .lt-wardrobe-body { position:absolute; right:7%; bottom:44px; width:440px; max-width:62%; height:510px; background:linear-gradient(180deg, #2b180c, #1c0f07); border:3px solid #140a04; border-radius:6px 6px 2px 2px; box-shadow:-24px 20px 50px rgba(0,0,0,0.9), inset 0 0 30px rgba(0,0,0,0.85); z-index:5; perspective:1400px; }
        .lt-wardrobe-interior { position:absolute; inset:14px; background:radial-gradient(circle at 50% 25%, rgba(245,158,11,0.16), rgba(14,8,4,0.96) 75%), #120a05; box-shadow:inset 0 12px 32px rgba(0,0,0,0.95); display:flex; flex-direction:column; justify-content:space-between; padding-top:16px; }
        .lt-wardrobe-shelf { cursor:pointer; transition:background .2s, transform .2s; }
        .lt-wardrobe-shelf:hover { background:rgba(251,191,36,0.09); transform:translateX(-3px); }
        .lt-wardrobe-doors { position:absolute; inset:10px; z-index:10; display:flex; pointer-events:none; transform-style:preserve-3d; }
        .lt-wardrobe-door { flex:1; height:100%; background:linear-gradient(90deg, rgba(0,0,0,0.35), rgba(74,43,23,0.4) 30%, rgba(45,25,13,0.85) 85%, rgba(0,0,0,0.6)), repeating-linear-gradient(90deg, #3b2212 0px, #472916 24px, #2b180c 26px); border:2px solid #1a0d06; box-shadow:inset 0 0 18px rgba(0,0,0,0.75); transition:transform .85s cubic-bezier(.22,1,.36,1); pointer-events:auto; cursor:pointer; display:flex; flex-direction:column; justify-content:space-between; padding:18px 14px; }
        .lt-wardrobe-door.left { transform-origin:left center; border-right:1px solid #0d0602; }
        .lt-wardrobe-door.right { transform-origin:right center; border-left:1px solid #0d0602; }
        .lt-wardrobe-doors.is-open .lt-wardrobe-door.left { transform:rotateY(-118deg); pointer-events:none; }
        .lt-wardrobe-doors.is-open .lt-wardrobe-door.right { transform:rotateY(118deg); pointer-events:none; }
        .lt-door-panel { flex:1; border:2px solid rgba(20,10,4,0.85); box-shadow:inset 0 2px 6px rgba(254,243,199,0.08), inset 0 -3px 8px rgba(0,0,0,0.8); background:rgba(24,13,6,0.25); }
      </style>

      <div style="width:100%; max-width:1440px; margin:0 auto;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px; padding:12px 18px; background:rgba(12,14,20,0.92); backdrop-filter:blur(12px); border:1px solid rgba(220,38,38,0.4);">
          <div>
            <div style="font-size:0.7rem; text-transform:uppercase; letter-spacing:1.3px; color:#f87171; font-weight:700;">АРХИВ ОСОБНЯКА • ${isKo ? 'КОРЕЙСКИЙ (KR)' : 'АНГЛИЙСКИЙ (GB)'}</div>
            <h2 style="font-size:1.18rem; margin:2px 0 0; letter-spacing:0.5px;">Личный словарь — Комната со шкафом</h2>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${this.wardrobeOpen ? `<button class="lt-btn-secondary" style="padding:7px 14px; border-radius:0;" onclick="DictionaryPage.toggleWardrobe(false)">🚪 Закрыть шкаф</button>` : ''}
            <button class="lt-btn-secondary" style="padding:7px 14px; border-radius:0;" onclick="Router.go('courses', { lang: '${this.lang}' })">← К курсу</button>
          </div>
        </div>

        <div class="lt-room-scene">
          <div class="lt-room-floor"></div>

          <!-- Тумбочка с тёплой лампой слева -->
          <div style="position:absolute; left:14%; bottom:48px; width:130px; height:170px; z-index:4;">
            <div style="position:absolute; left:50%; top:-68px; width:180px; height:180px; background:radial-gradient(circle, rgba(253,224,71,0.42), rgba(245,158,11,0.12) 45%, transparent 70%); animation:ltLampGlow 3.6s ease-in-out infinite; pointer-events:none;"></div>
            <div style="position:absolute; left:50%; top:-78px; transform:translateX(-50%); width:34px; height:42px; border-radius:50% 50% 35% 35%; background:radial-gradient(circle at 50% 60%, #fef9c3, #f59e0b); box-shadow:0 0 28px #fbbf24;"></div>
            <div style="position:absolute; left:50%; top:-36px; transform:translateX(-50%); width:14px; height:36px; background:#291a0e; border-radius:3px;"></div>
            <div style="width:100%; height:14px; background:#472c18; border:1px solid #1a0f08; box-shadow:0 6px 14px rgba(0,0,0,0.85);"></div>
            <div style="margin:0 auto; width:88%; height:156px; background:linear-gradient(180deg, #321f11, #1c1008); border:2px solid #140b05; padding:10px; box-shadow:0 16px 30px rgba(0,0,0,0.9);">
              <div style="height:42px; border:1px solid #140b05; background:rgba(0,0,0,0.22); display:flex; align-items:center; justify-content:center;">
                <span style="width:12px; height:12px; border-radius:50%; background:#78553a;"></span>
              </div>
            </div>
          </div>

          <!-- Старинный двустворчатый шкаф справа -->
          <div class="lt-wardrobe-body">
            <div style="position:absolute; top:-16px; left:-12px; right:-12px; height:18px; background:linear-gradient(180deg, #4a2c18, #26150a); border-bottom:2px solid #0f0703; border-radius:4px 4px 0 0; box-shadow:0 6px 14px rgba(0,0,0,0.8);"></div>

            <div class="lt-wardrobe-interior">
              ${shelvesHtml}
            </div>

            <div id="ltWardrobeDoors" class="lt-wardrobe-doors ${this.wardrobeOpen ? 'is-open' : ''}">
              <div class="lt-wardrobe-door left" onclick="DictionaryPage.toggleWardrobe(true)">
                <div class="lt-door-panel" style="margin-bottom:14px;"></div>
                <div class="lt-door-panel"></div>
                <span style="position:absolute; right:10px; top:50%; transform:translateY(-50%); width:10px; height:24px; border-radius:4px; background:#b45309; border:1px solid #451a03;"></span>
              </div>
              <div class="lt-wardrobe-door right" onclick="DictionaryPage.toggleWardrobe(true)">
                <div class="lt-door-panel" style="margin-bottom:14px;"></div>
                <div class="lt-door-panel"></div>
                <span style="position:absolute; left:10px; top:50%; transform:translateY(-50%); width:10px; height:24px; border-radius:4px; background:#b45309; border:1px solid #451a03;"></span>
              </div>
            </div>

            <div id="ltWardrobeHint" onclick="DictionaryPage.toggleWardrobe(true)" style="position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); z-index:12; background:rgba(12,8,4,0.85); border:1px solid rgba(251,191,36,0.45); color:#fef3c7; padding:8px 14px; border-radius:999px; font-size:12px; font-weight:700; cursor:pointer; opacity:${this.wardrobeOpen ? '0' : '1'}; transition:opacity 0.3s; pointer-events:${this.wardrobeOpen ? 'none' : 'auto'};">
              🚪 Нажми, чтобы открыть шкаф
            </div>
          </div>

          <div id="ltBookModalHost" style="display:${this.folder ? 'flex' : 'none'}; position:absolute; inset:0; z-index:25; align-items:center; justify-content:center; padding:16px; background:rgba(5,7,11,0.72); backdrop-filter:blur(5px);"></div>
        </div>
      </div>
    `;

    if (this.folder && typeof this.renderOpenBookModal === 'function') {
      this.renderOpenBookModal();
    }
  },
  turnBookPage(delta) {
    const words = this.getWordsInFolder(this.folder);
    const totalPages = Math.max(1, Math.ceil(words.length / 6));
    const next = this.bookPage + delta;
    if (next < 0 || next >= totalPages) return;

    const leaf = document.getElementById('ltBookFlipLeaf');
    if (leaf) {
      leaf.style.display = 'block';
      leaf.className = delta > 0 ? 'lt-book-leaf flip-next' : 'lt-book-leaf flip-prev';
    }

    setTimeout(() => {
      this.bookPage = next;
      this.renderOpenBookModal();
    }, 340);
  },

  renderOpenBookModal() {
    const host = document.getElementById('ltBookModalHost');
    if (!host || !this.folder) return;

    const titles = {
      dict: 'Мои добавленные слова',
      repeat: 'Повторить',
      learned: 'Выучено'
    };
    const words = this.getWordsInFolder(this.folder);
    const perSpread = 6;
    const totalPages = Math.max(1, Math.ceil(words.length / perSpread));
    if (this.bookPage >= totalPages) this.bookPage = totalPages - 1;

    const slice = words.slice(this.bookPage * perSpread, (this.bookPage + 1) * perSpread);
    const leftWords = slice.slice(0, 3);
    const rightWords = slice.slice(3, 6);

        const iconSoundSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
    const iconMicSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>`;
    const iconMoreSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></svg>`;
    const inkBtnStyle = 'width:30px; height:30px; border-radius:8px; border:1px solid rgba(120,72,28,0.38); background:linear-gradient(180deg, rgba(254,243,199,0.65), rgba(214,187,140,0.45)); box-shadow:inset 0 1px 0 rgba(255,255,255,0.6), 0 1px 2px rgba(69,39,12,0.18); color:#5c3312; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; transition:all 0.15s ease;';

    const renderPageItems = (list, emptyText) => {
      if (!list.length) {
        return `<div style="height:100%; display:flex; align-items:center; justify-content:center; color:#785c3a; font-style:italic; font-size:13px; text-align:center; padding:16px;">${emptyText}</div>`;
      }
      return list.map(w => {
        const safeW = String(w.word || '').replace(/'/g, "\\'");
        return `
          <div style="padding:10px 8px 9px; border-bottom:1px dashed rgba(120,83,44,0.35); display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
            <div style="min-width:0; flex:1;">
              <div style="display:flex; align-items:baseline; gap:6px; flex-wrap:wrap;">
                <span style="font-size:17px; font-weight:900; color:#2b180a;">${w.word}</span>
                ${w.tr ? `<span style="font-size:12px; color:#7c4a21; font-weight:600;">[${w.tr}]</span>` : ''}
              </div>
              <div style="font-size:13px; color:#452711; margin-top:2px; font-weight:600;">${w.mean || ''}</div>
              ${w.ex ? `<div style="font-size:11px; color:#6b4423; margin-top:3px; font-style:italic;">«${w.ex}»</div>` : ''}
            </div>
            <div style="display:flex; gap:5px; flex-shrink:0; align-items:center;">
              <button type="button" onclick="WordsPage.speak('${safeW}')" title="Озвучить" style="${inkBtnStyle}">${iconSoundSvg}</button>
              <button type="button" onclick="WordsPage.checkSpeech('${safeW}')" title="Произнести" style="${inkBtnStyle}">${iconMicSvg}</button>
              <button type="button" onclick="DictionaryPage.openItemMenu(this, '${w.id}')" title="Перенести" style="${inkBtnStyle}">${iconMoreSvg}</button>
            </div>
          </div>`;
      }).join('');
    };

    const addBtn = this.folder === 'dict'
      ? `<button type="button" onclick="DictionaryPage.openAddWordModal()" style="padding:6px 12px; border-radius:8px; border:1px solid #92400e; background:#78350f; color:#fef3c7; font-size:12px; font-weight:700; cursor:pointer;">+ Добавить слово</button>`
      : '';

    host.style.display = 'flex';
    host.innerHTML = `
      <style>
        @keyframes ltFlipNext {
          0% { transform: rotateY(0deg); opacity: 0.95; }
          100% { transform: rotateY(-180deg); opacity: 0.15; }
        }
        @keyframes ltFlipPrev {
          0% { transform: rotateY(-180deg); opacity: 0.95; }
          100% { transform: rotateY(0deg); opacity: 0.15; }
        }
        .lt-book-wrap {
          position: relative;
          width: 820px;
          max-width: 98%;
          background: linear-gradient(180deg, #451a03, #270e02);
          padding: 14px 16px 18px;
          border-radius: 12px;
          border: 2px solid #78350f;
          box-shadow: 0 26px 60px rgba(0,0,0,0.92);
          perspective: 1800px;
        }
        .lt-book-spread {
          position: relative;
          display: flex;
          min-height: 360px;
          border-radius: 6px;
          overflow: hidden;
          background: #f5e6c8;
          box-shadow: inset 0 0 30px rgba(120, 72, 24, 0.35);
        }
        .lt-book-page {
          flex: 1;
          padding: 16px 18px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          background: radial-gradient(circle at 50% 40%, #fdf6e3 0%, #efe0be 85%, #dec699 100%);
        }
        .lt-book-page.left {
          border-right: 1px solid rgba(92, 58, 24, 0.35);
          box-shadow: inset -18px 0 26px rgba(69, 39, 12, 0.18);
        }
        .lt-book-page.right {
          box-shadow: inset 18px 0 26px rgba(69, 39, 12, 0.18);
        }
        .lt-book-leaf {
          display: none;
          position: absolute;
          top: 0;
          right: 0;
          width: 50%;
          height: 100%;
          background: linear-gradient(90deg, #d8be90, #fdf6e3 20%, #efe0be);
          transform-origin: left center;
          box-shadow: -8px 0 22px rgba(0,0,0,0.35);
          z-index: 15;
          pointer-events: none;
        }
        .lt-book-leaf.flip-next { animation: ltFlipNext 0.42s ease-in-out forwards; }
        .lt-book-leaf.flip-prev { animation: ltFlipPrev 0.42s ease-in-out forwards; }
      </style>

      <div class="lt-book-wrap">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:10px; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; gap:10px;">
            <span style="font-size:18px;">📖</span>
            <div>
              <div style="font-size:15px; font-weight:900; color:#fef3c7;">${titles[this.folder] || 'Книга слов'}</div>
              <div style="font-size:11px; color:#d6c5a3;">Всего слов: ${words.length} • Разворот ${this.bookPage + 1} из ${totalPages}</div>
            </div>
          </div>
          <div style="display:flex; gap:8px; align-items:center;">
            ${addBtn}
            <button type="button" onclick="DictionaryPage.closeShelfBook()" style="padding:6px 12px; border-radius:8px; border:1px solid rgba(254,243,199,0.25); background:rgba(28,16,8,0.85); color:#fef3c7; font-size:12px; font-weight:700; cursor:pointer;">✕ Вернуть на полку</button>
          </div>
        </div>

        <div class="lt-book-spread">
          <div id="ltBookFlipLeaf" class="lt-book-leaf"></div>

          <div class="lt-book-page left">
            <div>${renderPageItems(leftWords, 'На этой странице пока пусто')}</div>
            <div style="display:flex; justify-content:space-between; align-items:center; padding-top:8px; font-size:11px; color:#78532c; font-weight:700;">
              <span>Стр. ${this.bookPage * 2 + 1}</span>
              ${this.bookPage > 0 ? `<button type="button" onclick="DictionaryPage.turnBookPage(-1)" style="background:none; border:none; color:#78350f; font-weight:800; cursor:pointer;">◀ Листать назад</button>` : '<span></span>'}
            </div>
          </div>

          <div class="lt-book-page right">
            <div>${renderPageItems(rightWords, leftWords.length ? 'Добавьте ещё слова, чтобы заполнить разворот' : 'Нажмите «+ Добавить слово», чтобы записать первое слово')}</div>
            <div style="display:flex; justify-content:space-between; align-items:center; padding-top:8px; font-size:11px; color:#78532c; font-weight:700;">
              ${this.bookPage < totalPages - 1 ? `<button type="button" onclick="DictionaryPage.turnBookPage(1)" style="background:none; border:none; color:#78350f; font-weight:800; cursor:pointer;">Листать вперёд ▶</button>` : '<span></span>'}
              <span>Стр. ${this.bookPage * 2 + 2}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderFolderCategories(root) {
    const folderTitles = {
      dict: 'Мои добавленные слова',
      repeat: 'Повторить',
      learned: 'Выучено'
    };
    const cats = window.WordsDatabase?.categories || [];
    const folderWords = this.getWordsInFolder(this.folder);

      const renderGroup = (heading, groupKey) => {
      const list = cats.filter(c => c.group === groupKey && folderWords.some(w => w.cat === c.id));
      if (!list.length) return '';

      return '<div style="margin-bottom:22px;">' +
        '<div style="font-size:0.78rem; text-transform:uppercase; letter-spacing:1px; color:#9ca3af; font-weight:700; margin-bottom:8px;">' + heading + '</div>' +
        '<div style="display:flex; flex-direction:column; gap:8px;">' +
          list.map(c => {
            const cnt = folderWords.filter(w => w.cat === c.id).length;
            return '<button class="lt-glass-drop-item" style="background:rgba(12,14,20,0.84); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.16); padding:13px 16px; display:flex; justify-content:space-between; align-items:center;" onclick="DictionaryPage.openCategory(\'' + c.id + '\')">' +
              '<div>' +
                '<div class="lt-glass-drop-title">' + c.title + ' <span style="font-size:0.72rem; color:#f87171; border:1px solid rgba(220,38,38,0.45); padding:1px 6px; border-radius:4px; margin-left:6px;">' + c.posBadge + '</span></div>' +
                '<div class="lt-glass-drop-sub">' + c.desc + '</div>' +
              '</div>' +
              '<span style="font-size:0.8rem; color:#6ee7b7; font-weight:700; white-space:nowrap; margin-left:12px;">' + cnt + ' сл.</span>' +
            '</button>';
          }).join('') +
        '</div>' +
      '</div>';
    };

    const addBtn = this.folder === 'dict'
      ? '<button class="lt-btn-primary" style="padding:6px 12px;" onclick="DictionaryPage.openAddWordModal()">+ Добавить слово</button>'
      : '';

    const contentHtml = (renderGroup('Смысловые категории', 'meaning') + renderGroup('По сфере употребления и стилистике (лексика)', 'style')) ||
      '<div style="padding:26px; text-align:center; color:#9ca3af; background:rgba(12,14,20,0.84); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.14); border-radius:6px;">В этой папке пока нет добавленных слов</div>';

    root.innerHTML =
      '<div style="width:100%; max-width:680px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:18px; background:rgba(12,14,20,0.86); backdrop-filter:blur(12px); padding:12px 16px; border:1px solid rgba(220,38,38,0.45); border-radius:6px;">' +
          '<div style="display:flex; align-items:center; gap:10px;">' +
            '<button class="lt-btn-secondary" style="padding:5px 10px;" onclick="DictionaryPage.render(document.getElementById(\'appRoot\'), { lang: \'' + this.lang + '\' })">← Назад</button>' +
            '<h2 style="font-size:1.1rem; margin:0;">' + (folderTitles[this.folder] || 'Словарь') + '</h2>' +
          '</div>' +
          addBtn +
        '</div>' +
        contentHtml +
      '</div>';
  },
  openCategory(catId) {
    this.cat = catId;
    const root = document.getElementById('appRoot');
    if (root) this.renderFolderWords(root);
  },

  renderFolderWords(root) {
    const cats = window.WordsDatabase?.categories || [];
    const catObj = cats.find(c => c.id === this.cat) || { title: 'Категория', posBadge: 'Слово' };
    const words = this.getWordsInFolder(this.folder).filter(w => w.cat === this.cat);

    const renderSentence = (sentence) => {
      if (!sentence) return '';
      return sentence.split(/\s+/).map(token => {
        const clean = token.replace(/[.,!?;:"'()]/g, '');
        return '<span onclick="WordsPage.speak(\'' + clean.replace(/'/g, "\\'") + '\')" style="cursor:pointer; border-bottom:1px dashed rgba(255,255,255,0.35); padding:0 2px;">' + token + '</span>';
      }).join(' ');
    };

    const cardsHtml = words.length ? words.map(w => {
      const safeWord = (w.word || '').replace(/'/g, "\\'");
      const safeEx = (w.ex || '').replace(/'/g, "\\'");
      return '<div style="background:rgba(12,14,20,0.86); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.14); border-radius:6px; padding:12px 15px; display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">' +
        '<div style="flex:1; min-width:0;">' +
          '<div style="display:flex; align-items:center; flex-wrap:wrap; gap:8px;">' +
            '<span style="font-size:1.15rem; font-weight:800; color:#fff;">' + w.word + '</span>' +
            (w.tr ? '<span style="font-size:0.85rem; color:#f87171;">[' + w.tr + ']</span>' : '') +
            '<span style="font-size:0.72rem; background:rgba(220,38,38,0.22); border:1px solid rgba(220,38,38,0.45); color:#fca5a5; padding:1px 6px; border-radius:4px;">' + catObj.posBadge + '</span>' +
            (w.isCustom ? '<span style="font-size:0.72rem; background:rgba(59,130,246,0.2); border:1px solid #3b82f6; color:#93c5fd; padding:1px 6px; border-radius:4px;">Моё слово</span>' : '') +
          '</div>' +
          '<div style="font-size:0.94rem; color:#e5e7eb; margin-top:3px;">' + w.mean + '</div>' +
          (w.ex ? '<div style="margin-top:8px; padding:7px 10px; background:rgba(255,255,255,0.04); border-left:2px solid #dc2626; border-radius:4px;">' +
            '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">' +
              '<div style="font-size:0.9rem; color:#f3f4f6;">' + renderSentence(w.ex) + '</div>' +
              '<div style="display:flex; gap:5px; flex-shrink:0;">' +
                '<button class="lt-icon-btn" style="padding:3px 7px; font-size:0.75rem;" onclick="WordsPage.speak(\'' + safeEx + '\')">Звук</button>' +
                '<button class="lt-icon-btn" style="padding:3px 7px; font-size:0.75rem;" onclick="WordsPage.checkSpeech(\'' + safeEx + '\')">Микр.</button>' +
              '</div>' +
            '</div>' +
            (w.exTr ? '<div style="font-size:0.78rem; color:#9ca3af; margin-top:3px;">' + w.exTr + '</div>' : '') +
          '</div>' : '') +
        '</div>' +
        '<div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">' +
          '<button class="lt-icon-btn" style="padding:6px 9px;" onclick="WordsPage.checkSpeech(\'' + safeWord + '\')">Микр.</button>' +
          '<button class="lt-icon-btn" style="padding:6px 9px;" onclick="WordsPage.speak(\'' + safeWord + '\')">Звук</button>' +
          '<button class="lt-arrow-toggle" style="padding:6px 9px;" onclick="DictionaryPage.openItemMenu(this, \'' + w.id + '\')"><span class="lt-arr">▾</span></button>' +
        '</div>' +
      '</div>';
    }).join('') : '<div style="padding:24px; text-align:center; color:#9ca3af; background:rgba(12,14,20,0.82); border-radius:6px;">В этой категории пока нет слов</div>';

    root.innerHTML =
      '<div style="width:100%; max-width:860px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px; background:rgba(12,14,20,0.86); backdrop-filter:blur(12px); padding:12px 16px; border:1px solid rgba(220,38,38,0.45); border-radius:6px;">' +
          '<div style="display:flex; align-items:center; gap:10px;">' +
            '<button class="lt-btn-secondary" style="padding:5px 10px;" onclick="DictionaryPage.openFolder(\'' + this.folder + '\')">← К категориям</button>' +
            '<h2 style="font-size:1.05rem; margin:0;">' + catObj.title + '</h2>' +
          '</div>' +
          (this.folder === 'dict' ? '<button class="lt-btn-primary" style="padding:6px 12px;" onclick="DictionaryPage.openAddWordModal(\'' + this.cat + '\')">+ Добавить слово</button>' : '') +
        '</div>' +
        '<div style="display:flex; flex-direction:column; gap:8px;">' + cardsHtml + '</div>' +
      '</div>';
  },
  openAddWordModal(preselectCat = 'concrete') {
    const old = document.getElementById('ltAddCustomWordModal');
    if (old) old.remove();

    const cats = window.WordsDatabase?.categories || [];
    const isKo = this.lang === 'ko';

    const modal = document.createElement('div');
    modal.id = 'ltAddCustomWordModal';
    modal.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.74); backdrop-filter:blur(4px); z-index:9999; display:flex; align-items:center; justify-content:center; padding:16px;';
    modal.innerHTML =
      '<div style="width:100%; max-width:480px; background:rgba(15,17,23,0.97); border:1px solid rgba(220,38,38,0.5); border-radius:8px; padding:18px;">' +
        '<h3 style="margin:0 0 12px 0; font-size:1.06rem;">Добавить своё слово (' + (isKo ? 'KR Корейский' : 'GB Английский') + ')</h3>' +
        '<label style="display:block; font-size:0.78rem; color:#9ca3af; margin-bottom:4px;">Слово на русском языке</label>' +
        '<div style="display:flex; gap:8px; margin-bottom:10px;">' +
          '<input id="ltCwRu" type="text" class="lt-input" placeholder="Например: Путешествие">' +
          '<button type="button" id="ltCwAutoBtn" class="lt-btn-secondary" style="white-space:nowrap; padding:0 12px;" onclick="DictionaryPage.autoTranslateWord()">Перевести</button>' +
        '</div>' +
        '<label style="display:block; font-size:0.78rem; color:#9ca3af; margin-bottom:4px;">Перевод (' + (isKo ? 'Корейский' : 'Английский') + ')</label>' +
        '<div style="display:flex; gap:8px; margin-bottom:10px;">' +
          '<input id="ltCwForeign" type="text" class="lt-input" placeholder="' + (isKo ? '여행' : 'Journey') + '">' +
          '<button type="button" class="lt-icon-btn" style="padding:0 10px;" onclick="WordsPage.speak(document.getElementById(\'ltCwForeign\').value)">Звук</button>' +
        '</div>' +
        '<label style="display:block; font-size:0.78rem; color:#9ca3af; margin-bottom:4px;">Транскрипция (русскими буквами)</label>' +
        '<input id="ltCwTr" type="text" class="lt-input" style="margin-bottom:10px;" placeholder="' + (isKo ? 'ёхэн' : 'джёрни') + '">' +
        '<label style="display:block; font-size:0.78rem; color:#9ca3af; margin-bottom:4px;">Категория</label>' +
        '<select id="ltCwCat" class="lt-input" style="margin-bottom:10px;">' +
          cats.map(c => '<option value="' + c.id + '"' + (c.id === preselectCat ? ' selected' : '') + '>' + c.title + ' (' + c.posBadge + ')</option>').join('') +
        '</select>' +
        '<label style="display:block; font-size:0.78rem; color:#9ca3af; margin-bottom:4px;">Пример предложения (необязательно)</label>' +
        '<input id="ltCwEx" type="text" class="lt-input" style="margin-bottom:6px;" placeholder="Предложение на изучаемом языке">' +
        '<input id="ltCwExTr" type="text" class="lt-input" style="margin-bottom:14px;" placeholder="Перевод предложения">' +
        '<div style="display:flex; justify-content:flex-end; gap:8px;">' +
          '<button class="lt-btn-secondary" onclick="document.getElementById(\'ltAddCustomWordModal\').remove()">Отмена</button>' +
          '<button class="lt-btn-primary" onclick="DictionaryPage.saveCustomWord()">Сохранить в словарь</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);
  },

  async autoTranslateWord() {
    const ruText = document.getElementById('ltCwRu')?.value.trim();
    if (!ruText) return WordsPage.showToast('Введите слово на русском языке', false);

    const btn = document.getElementById('ltCwAutoBtn');
    if (btn) btn.textContent = '...';

    try {
      const targetPair = this.lang === 'ko' ? 'ru|ko' : 'ru|en';
      const res = await fetch('https://translated.net' + encodeURIComponent(ruText) + '&langpair=' + targetPair);
      const data = await res.json();
      const translated = (data?.responseData?.translatedText || '').trim();

      if (translated) {
        document.getElementById('ltCwForeign').value = translated;
        document.getElementById('ltCwTr').value = this.makeRusTranscription(translated, this.lang);
        WordsPage.showToast('Перевод и транскрипция подставлены!', true);
      }
    } catch (e) {
      WordsPage.showToast('Не удалось выполнить автоперевод, введите вручную', false);
    } finally {
      if (btn) btn.textContent = 'Перевести';
    }
  },

  makeRusTranscription(text, lang) {
    if (lang === 'en') {
      const map = { sh:'ш', ch:'ч', th:'з', ph:'ф', oo:'у', ee:'и', ea:'и', ou:'ау', ay:'эй', ai:'эй', a:'а', b:'б', c:'к', d:'д', e:'е', f:'ф', g:'г', h:'х', i:'и', j:'дж', k:'к', l:'л', m:'м', n:'н', o:'о', p:'п', q:'к', r:'р', s:'с', t:'т', u:'у', v:'в', w:'в', x:'кс', y:'й', z:'з' };
      let s = text.toLowerCase();
      Object.keys(map).sort((a, b) => b.length - a.length).forEach(k => { s = s.split(k).join(map[k]); });
      return s;
    }
    const initials = ['г','кк','н','д','тт','р','м','б','пп','с','сс','','дж','чч','чх','кх','тх','пх','х'];
    const medials = ['а','э','я','йэ','о','э','ё','йе','о','ва','вэ','ве','ё','у','во','вэ','ви','ю','ы','ый','и'];
    const finals = ['','к','к','кс','н','нч','нх','т','ль','льг','льм','льб','льс','льтх','льпх','льх','м','п','пс','т','сс','н','ч','чх','кх','тх','пх','х'];
    let out = '';
    for (const ch of text) {
      const code = ch.charCodeAt(0) - 0xAC00;
      if (code >= 0 && code <= 11171) {
        const i = Math.floor(code / 588);
        const m = Math.floor((code % 588) / 28);
        const f = code % 28;
        out += initials[i] + medials[m] + finals[f];
      } else {
        out += ch;
      }
    }
    return out;
  },

  async saveCustomWord() {
    if (!AppState.user || !window.fbDb) return WordsPage.showToast('Войдите в аккаунт', false);
    const mean = document.getElementById('ltCwRu')?.value.trim();
    const word = document.getElementById('ltCwForeign')?.value.trim();
    const tr = document.getElementById('ltCwTr')?.value.trim();
    const cat = document.getElementById('ltCwCat')?.value || 'concrete';
    const ex = document.getElementById('ltCwEx')?.value.trim() || '';
    const exTr = document.getElementById('ltCwExTr')?.value.trim() || '';

    if (!mean || !word) return WordsPage.showToast('Заполните русское слово и перевод', false);

    const newObj = {
      id: 'cw_' + Date.now(),
      lang: this.lang,
      cat,
      sub: 'Личное слово',
      word,
      tr,
      mean,
      ex,
      exTr,
      isCustom: true
    };

    const ref = window.fbDb.collection('users').doc(AppState.user.uid);
    await ref.set({
      customWords: firebase.firestore.FieldValue.arrayUnion(newObj),
      personalDict: firebase.firestore.FieldValue.arrayUnion(newObj.id)
    }, { merge: true });

    document.getElementById('ltAddCustomWordModal')?.remove();
    WordsPage.showToast('Слово добавлено в Личный словарь!', true);

      const totalAfter = this.getWordsInFolder('dict').length + 1;
    this.bookPage = Math.max(0, Math.ceil(totalAfter / 6) - 1);
    const root = document.getElementById('appRoot');
    if (root) this.render(root, { lang: this.lang, folder: 'dict' });
  },

  openItemMenu(btn, wordId) {
    const dbMap = { dict: 'personalDict', repeat: 'repeatWords', learned: 'learnedWords' };
    const items = [];
    if (this.folder !== 'dict') items.push({ title: 'В Личный словарь', onClick: () => this.moveWord(wordId, 'personalDict') });
    if (this.folder !== 'repeat') items.push({ title: 'В «Повторить»', onClick: () => this.moveWord(wordId, 'repeatWords') });
    if (this.folder !== 'learned') items.push({ title: 'Отметить выученным', onClick: () => this.moveWord(wordId, 'learnedWords') });
    items.push({
      title: 'Убрать из этой папки',
      danger: true,
      onClick: async () => {
        const ref = window.fbDb.collection('users').doc(AppState.user.uid);
        await ref.update({ [dbMap[this.folder]]: firebase.firestore.FieldValue.arrayRemove(wordId) });
        WordsPage.showToast('Слово убрано из папки', true);
        const root = document.getElementById('appRoot');
        if (root) this.render(root, { lang: this.lang, folder: this.folder, cat: this.cat });
      }
    });
    GlassUI.toggleDropdown(btn, items);
  },

  async moveWord(wordId, targetField) {
    const ref = window.fbDb.collection('users').doc(AppState.user.uid);
    await ref.set({ [targetField]: firebase.firestore.FieldValue.arrayUnion(wordId) }, { merge: true });
    WordsPage.showToast('Слово добавлено в выбранную папку!', true);
  }
};
