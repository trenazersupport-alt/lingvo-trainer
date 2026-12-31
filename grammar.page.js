/* --- РАЗДЕЛ «ГРАММАТИКА» KR / GB (grammar.page.js) --- */
window.GrammarPage = {
  lang: 'ko',
  pageNum: 1,
  perPage: 6,
  search: '',
  activeTopicId: null,
  activeLessonId: null,
  completedLessons: [],
  quizAnswers: {},

  async render(root, params = {}) {
    this.lang = params.lang || AppState.selectedLang || 'ko';
    AppState.selectedLang = this.lang;
    this.activeTopicId = params.topic || null;
    this.activeLessonId = params.lesson || null;

    document.body.classList.remove('theme-ko', 'theme-en');
    document.body.classList.add(this.lang === 'ko' ? 'theme-ko' : 'theme-en');

    await this.loadProgress();

    if (!this.activeTopicId) {
      this.renderTopics(root);
    } else if (!this.activeLessonId) {
      this.renderTopicLessons(root);
    } else {
      this.renderLesson(root);
    }
  },

  async loadProgress() {
    if (!AppState.user || !window.fbDb) return;
    try {
      const doc = await window.fbDb.collection('users').doc(AppState.user.uid).get();
      const d = doc.exists ? doc.data() : {};
      this.completedLessons = d.completedGrammar || [];
    } catch (e) {}
  },

  getTopics() {
    if (this.lang === 'ko') return window.GrammarKoData || [];
    return window.GrammarEnData || [];
  },

    getMapCoords(index, totalNodes) {
    const waypoints = [
      { x: 22, y: 7 },  { x: 37, y: 12 }, { x: 52, y: 11 }, { x: 63, y: 19 },
      { x: 56, y: 28 }, { x: 36, y: 36 }, { x: 48, y: 46 }, { x: 66, y: 33 },
      { x: 80, y: 30 }, { x: 91, y: 40 }, { x: 83, y: 50 }, { x: 71, y: 44 },
      { x: 64, y: 60 }, { x: 52, y: 73 }, { x: 35, y: 65 }, { x: 22, y: 60 },
      { x: 13, y: 72 }, { x: 11, y: 88 }
    ];
    if (totalNodes <= waypoints.length && totalNodes > 1) {
      const pos = (index / (totalNodes - 1)) * (waypoints.length - 1);
      const lo = Math.floor(pos);
      const hi = Math.min(waypoints.length - 1, lo + 1);
      const t = pos - lo;
      return {
        x: Math.round(waypoints[lo].x + (waypoints[hi].x - waypoints[lo].x) * t),
        y: Math.round(waypoints[lo].y + (waypoints[hi].y - waypoints[lo].y) * t)
      };
    }
    if (index < waypoints.length) return waypoints[index];
    const extra = index - waypoints.length;
    return { x: extra % 2 === 0 ? 28 : 68, y: 90 + extra * 7 };
  },

  getBuildingSvg(idx, done) {
    const stroke = done ? '#10b981' : '#ef4444';
    const winColor = done ? '#6ee7b7' : '#fbbf24';
    const shapes = [
      '<ellipse cx="26" cy="46" rx="20" ry="4" fill="rgba(0,0,0,0.75)"/>' +
      '<path d="M10 44 V18 L15 12 L20 18 V24 H32 V18 L37 12 L42 18 V44 Z" fill="#181b24" stroke="' + stroke + '" stroke-width="2"/>' +
      '<rect x="14" y="21" width="3" height="5" fill="' + winColor + '"/><rect x="35" y="21" width="3" height="5" fill="' + winColor + '"/>' +
      '<path d="M22 44 V32 Q26 28 30 32 V44 Z" fill="#090a0f" stroke="' + stroke + '" stroke-width="1.5"/>',

      '<ellipse cx="26" cy="46" rx="19" ry="4" fill="rgba(0,0,0,0.75)"/>' +
      '<path d="M12 44 V22 Q26 8 40 22 V44 Z" fill="#181b24" stroke="' + stroke + '" stroke-width="2"/>' +
      '<path d="M26 17 V28 M21 22 H31" stroke="' + winColor + '" stroke-width="2.2"/>' +
      '<rect x="22" y="33" width="8" height="11" fill="#090a0f" stroke="' + stroke + '" stroke-width="1.5"/>',

      '<ellipse cx="26" cy="46" rx="18" ry="4" fill="rgba(0,0,0,0.75)"/>' +
      '<path d="M15 44 L18 16 L26 6 L34 16 L37 44 Z" fill="#181b24" stroke="' + stroke + '" stroke-width="2"/>' +
      '<polygon points="26,6 21,16 31,16" fill="' + stroke + '"/>' +
      '<rect x="23" y="22" width="6" height="8" rx="3" fill="' + winColor + '"/>',

      '<ellipse cx="26" cy="46" rx="21" ry="4" fill="rgba(0,0,0,0.75)"/>' +
      '<path d="M8 44 L16 20 L22 29 L28 14 L44 44 Z" fill="#141820" stroke="' + stroke + '" stroke-width="2"/>' +
      '<circle cx="28" cy="28" r="2.5" fill="' + winColor + '"/><circle cx="19" cy="34" r="2" fill="' + winColor + '"/>'
    ];
    return '<svg width="52" height="50" viewBox="0 0 52 50" style="filter:drop-shadow(0 6px 12px rgba(0,0,0,0.9));">' + shapes[idx % shapes.length] + '</svg>';
  },

  getGuardianMeta(idx) {
    const types = [
      { type: 'ghost', name: 'Призрак Перекрёстка', badge: 'Мини-диалог', color: '#a5b4fc',
        svg: '<svg width="42" height="46" viewBox="0 0 40 44"><path d="M8 20 C8 7, 32 7, 32 20 L34 38 L27 33 L20 38 L13 33 L6 38 Z" fill="rgba(226,232,240,0.92)" stroke="#090a0f" stroke-width="2"/><ellipse cx="15" cy="19" rx="2.6" ry="3.6" fill="#dc2626"/><ellipse cx="25" cy="19" rx="2.6" ry="3.6" fill="#dc2626"/><ellipse cx="20" cy="26" rx="2.2" ry="3" fill="#090a0f"/></svg>' },
      { type: 'skeleton', name: 'Скелет-Привратник', badge: 'Блиц-перевод', color: '#fde047',
        svg: '<svg width="42" height="46" viewBox="0 0 40 44"><circle cx="20" cy="17" r="11" fill="#e5e7eb" stroke="#090a0f" stroke-width="2"/><rect x="15" y="25" width="10" height="8" fill="#e5e7eb" stroke="#090a0f" stroke-width="2"/><circle cx="15.5" cy="17" r="3" fill="#090a0f"/><circle cx="24.5" cy="17" r="3" fill="#090a0f"/><circle cx="15.5" cy="17" r="1.2" fill="#ef4444"/><circle cx="24.5" cy="17" r="1.2" fill="#ef4444"/><path d="M17 29 V33 M20 29 V33 M23 29 V33" stroke="#090a0f" stroke-width="1.6"/></svg>' },
      { type: 'demon', name: 'Демон Пламени', badge: 'Голосовой вызов', color: '#f87171',
        svg: '<svg width="42" height="46" viewBox="0 0 40 44"><path d="M9 14 L4 3 L14 10 Q20 7 26 10 L36 3 L31 14 Q35 25 20 39 Q5 25 9 14 Z" fill="#7f1d1d" stroke="#fca5a5" stroke-width="1.8"/><polygon points="13,18 18,21 12,21" fill="#fef08a"/><polygon points="27,18 22,21 28,21" fill="#fef08a"/><path d="M15 28 Q20 24 25 28" stroke="#fef08a" stroke-width="1.8" fill="none"/></svg>' }
    ];
    return types[idx % types.length];
  },

  injectHorrorStyles() {
    if (document.getElementById('ltHorrorMapStyles')) return;
    const st = document.createElement('style');
    st.id = 'ltHorrorMapStyles';
    st.textContent =
      '@keyframes ltGuardHover { 0%,100% { transform: translate(-50%, -50%) translateY(0px); } 50% { transform: translate(-50%, -50%) translateY(-6px); } }' +
      '@keyframes ltHorrorShake { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-8px); } 40% { transform: translateX(8px); } 60% { transform: translateX(-6px); } 80% { transform: translateX(6px); } }' +
      '@keyframes ltEmberPulse { 0%,100% { opacity: 0.35; } 50% { opacity: 0.9; } }' +
      '.lt-guard-node { animation: ltGuardHover 2.8s ease-in-out infinite; }' +
      '.lt-horror-shake { animation: ltHorrorShake 0.42s ease-in-out; border-color: #ef4444 !important; box-shadow: 0 0 35px rgba(239,68,68,0.75) !important; }';
    document.head.appendChild(st);
  },

  renderTopics(root) {
    this.injectHorrorStyles();
    const isKo = this.lang === 'ko';
    const all = this.getTopics();
    const defeated = JSON.parse(localStorage.getItem('lt_defeated_guardians_' + this.lang) || '[]');

        const nodes = [];
    let prevUnlocked = true;

    all.forEach((t, idx) => {
      const lessons = t.lessons || [];
      const doneCnt = lessons.filter(l => this.completedLessons.includes(l.id)).length;
      const isDone = lessons.length > 0 && doneCnt >= lessons.length;
      const modUnlocked = prevUnlocked;
      nodes.push({ kind: 'module', topic: t, idx, doneCnt, total: lessons.length, isDone, unlocked: modUnlocked });

      const gMeta = this.getGuardianMeta(idx);
      const gId = 'guard_' + t.id;
      const isDefeated = defeated.includes(gId);
      const guardUnlocked = modUnlocked && isDone;
      nodes.push({ kind: 'guardian', id: gId, topic: t, idx, meta: gMeta, isDefeated, unlocked: guardUnlocked });

      prevUnlocked = guardUnlocked && isDefeated;
    });

    const mapHeight = Math.max(820, nodes.length * 68);
    const points = nodes.map((_, i) => {
      const c = this.getMapCoords(i, nodes.length);
      return { x: c.x * 10, y: Math.round((c.y / 100) * mapHeight) };
    });

    let pathD = '';
    points.forEach((pt, i) => {
      if (i === 0) {
        pathD += 'M ' + pt.x + ' ' + pt.y;
      } else {
        const prev = points[i - 1];
        const cx = Math.round((prev.x + pt.x) / 2 + (i % 2 === 0 ? 48 : -48));
        const cy = Math.round((prev.y + pt.y) / 2);
        pathD += ' Q ' + cx + ' ' + cy + ', ' + pt.x + ' ' + pt.y;
      }
    });

    const trees = [
      [7,18],[12,24],[9,35],[18,45],[14,53],[84,14],[90,22],[93,62],[87,72],[82,82],[68,88],[36,90],[25,84],[74,18],[44,24]
    ].map(([tx, ty]) => {
      const py = Math.round((ty / 100) * mapHeight);
      const px = tx * 10;
      return '<polygon points="' + px + ',' + (py - 28) + ' ' + (px - 12) + ',' + py + ' ' + (px + 12) + ',' + py + '" fill="#090d12" stroke="rgba(220,38,38,0.22)" stroke-width="1"/>' +
             '<polygon points="' + px + ',' + (py - 40) + ' ' + (px - 9) + ',' + (py - 16) + ' ' + (px + 9) + ',' + (py - 16) + '" fill="#0d1219"/>';
    }).join('');
    const nodesHtml = nodes.map((n, i) => {
      const pt = points[i];
      const leftPct = (pt.x / 10).toFixed(1);

      if (n.kind === 'module') {
        const clickAttr = n.unlocked
          ? 'GrammarPage.openTopic(\'' + n.topic.id + '\')'
          : 'WordsPage && WordsPage.showToast(\'🔒 Замок запечатан! Сначала пройди предыдущий замок и изгони его стража.\', false)';

        return (
          '<div onclick="' + clickAttr + '" style="position:absolute; left:' + leftPct + '%; top:' + pt.y + 'px; transform:translate(-50%, -50%); z-index:4; cursor:pointer; text-align:center; width:176px; opacity:' + (n.unlocked ? '1' : '0.48') + ';">' +
            '<div style="display:inline-block; position:relative;">' +
              this.getBuildingSvg(n.idx, n.isDone) +
              (!n.unlocked ? '<span style="position:absolute; right:-4px; top:-4px; background:#090a0f; border:1px solid #ef4444; font-size:0.7rem; padding:1px 4px;">🔒</span>' : '') +
            '</div>' +
            '<div style="margin-top:2px; background:rgba(8,10,15,0.95); border:1px solid ' + (n.isDone ? 'rgba(16,185,129,0.6)' : 'rgba(220,38,38,0.5)') + '; padding:4px 7px; font-size:0.71rem; font-weight:800; color:#fff; line-height:1.25; box-shadow:0 6px 16px rgba(0,0,0,0.85);">' +
              '<span style="color:#f87171;">#' + (n.idx + 1) + '</span> ' + n.topic.title +
              '<div style="font-size:0.63rem; font-weight:600; color:' + (n.isDone ? '#6ee7b7' : '#9ca3af') + '; margin-top:2px;">' +
                (n.unlocked ? ('Уроков: ' + n.doneCnt + ' / ' + n.total) : 'Запечатано 🔒') +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }

      const gClick = n.unlocked
        ? 'GrammarPage.openGuardianChallenge(\'' + n.topic.id + '\', ' + n.idx + ')'
        : 'WordsPage && WordsPage.showToast(\'🔒 Сначала очисти все залы этого замка, чтобы вызвать стража!\', false)';

      return (
        '<div class="' + (n.unlocked ? 'lt-guard-node' : '') + '" onclick="' + gClick + '" style="position:absolute; left:' + leftPct + '%; top:' + pt.y + 'px;' + (!n.unlocked ? ' transform:translate(-50%, -50%);' : '') + ' z-index:5; cursor:pointer; text-align:center; opacity:' + (n.unlocked ? '1' : '0.45') + ';">' +
          '<div style="width:50px; height:50px; border-radius:50%; background:radial-gradient(circle, rgba(30,14,20,0.98), rgba(10,12,18,0.98)); border:2px solid ' + (n.isDefeated ? '#10b981' : (n.unlocked ? n.meta.color : '#4b5563')) + '; display:flex; align-items:center; justify-content:center; box-shadow:0 0 22px ' + (n.isDefeated ? 'rgba(16,185,129,0.55)' : (n.unlocked ? 'rgba(220,38,38,0.7)' : 'none')) + ';">' +
            n.meta.svg +
          '</div>' +
          '<div style="margin-top:3px; background:rgba(8,10,15,0.95); border:1px solid rgba(255,255,255,0.18); padding:2px 6px; font-size:0.62rem; font-weight:800; color:' + (n.isDefeated ? '#6ee7b7' : (n.unlocked ? n.meta.color : '#9ca3af')) + '; white-space:nowrap;">' +
            (n.isDefeated ? '✓ Изгнан' : (n.unlocked ? n.meta.badge : '🔒 Закрыто')) +
          '</div>' +
        '</div>'
      );
    }).join('');

    root.innerHTML =
      '<div style="width:100%; max-width:960px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px; background:rgba(12,14,20,0.9); backdrop-filter:blur(12px); border:1px solid rgba(220,38,38,0.35); padding:12px 16px;">' +
          '<div>' +
            '<div style="font-size:0.68rem; text-transform:uppercase; letter-spacing:1.2px; color:#f87171; font-weight:800;">Проклятые земли грамматики</div>' +
            '<h2 style="font-size:1.18rem; margin:2px 0 0 0;">Путь Тёмных Замков (' + (isKo ? 'KR Корейский' : 'GB Английский') + ')</h2>' +
          '</div>' +
          '<button type="button" class="lt-btn-secondary" style="padding:6px 12px; border-radius:0;" onclick="Router.go(\'courses\', { lang: \'' + this.lang + '\' })">← К курсу</button>' +
        '</div>' +
        '<div style="position:relative; width:100%; height:' + mapHeight + 'px; background:radial-gradient(ellipse at 50% 25%, #1d1016 0%, #0d0f15 55%, #07080c 100%); border:1px solid rgba(220,38,38,0.45); box-shadow:inset 0 0 80px rgba(0,0,0,0.9); overflow:hidden;">' +
          '<div style="position:absolute; left:6%; top:2%; font-size:0.82rem; font-weight:900; letter-spacing:2px; color:#fca5a5; border:1px solid rgba(220,38,38,0.65); padding:4px 10px; background:rgba(10,12,18,0.88); z-index:3;">🔥 СТАРТ</div>' +
          '<div style="position:absolute; left:4%; bottom:2.5%; font-size:0.82rem; font-weight:900; letter-spacing:2px; color:#6ee7b7; border:1px solid rgba(16,185,129,0.65); padding:4px 10px; background:rgba(10,12,18,0.88); z-index:3;">💀 ФИНИШ</div>' +
          '<svg viewBox="0 0 1000 ' + mapHeight + '" preserveAspectRatio="none" style="position:absolute; inset:0; width:100%; height:100%; z-index:1; pointer-events:none;">' +
            '<ellipse cx="210" cy="' + Math.round(mapHeight * 0.44) + '" rx="125" ry="52" fill="rgba(127,29,29,0.16)" stroke="rgba(220,38,38,0.22)" stroke-width="2"/>' +
            '<ellipse cx="790" cy="' + Math.round(mapHeight * 0.72) + '" rx="140" ry="58" fill="rgba(15,23,42,0.55)" stroke="rgba(255,255,255,0.08)" stroke-width="2"/>' +
            trees +
            '<path d="' + pathD + '" fill="none" stroke="#050608" stroke-width="22" stroke-linecap="round"/>' +
            '<path d="' + pathD + '" fill="none" stroke="rgba(120,113,108,0.32)" stroke-width="15" stroke-linecap="round"/>' +
            '<path d="' + pathD + '" fill="none" stroke="#dc2626" stroke-width="3.5" stroke-dasharray="10 9" stroke-linecap="round"/>' +
          '</svg>' +
          nodesHtml +
        '</div>' +
      '</div>';
  },  openGuardianChallenge(topicId, idx) {
    const topic = this.getTopics().find(t => t.id === topicId);
    if (!topic) return;
    const gMeta = this.getGuardianMeta(idx);
    const quizItem = (topic.lessons || []).flatMap(l => l.quiz || [])[0];
    const exItem = (topic.lessons || []).flatMap(l => (l.blocks || []).flatMap(b => b.examples || []))[0];

    const old = document.getElementById('ltGuardianModal');
    if (old) old.remove();

    let taskHtml = '';
    if (gMeta.type === 'demon' && exItem) {
      const safeTarget = (exItem.target || '').replace(/'/g, "\\'");
      taskHtml =
        '<div style="font-size:0.82rem; color:#fca5a5; margin-bottom:8px;">😈 Демон требует произнести фразу по теме <strong>«' + topic.title + '»</strong>:</div>' +
        '<div style="padding:12px; background:rgba(220,38,38,0.12); border:1px solid rgba(220,38,38,0.45); margin-bottom:10px;">' +
          '<div style="font-size:0.75rem; color:#9ca3af;">Скажи на ' + (this.lang === 'ko' ? 'корейском' : 'английском') + ':</div>' +
          '<div style="font-size:1.05rem; font-weight:800; color:#fff; margin:4px 0;">«' + (exItem.ru || '') + '»</div>' +
          '<div style="font-size:0.78rem; color:#fde047;">Подсказка: ' + (exItem.target || '') + ' [' + (exItem.tr || '') + ']</div>' +
        '</div>' +
        '<div style="display:flex; gap:8px;">' +
          '<button type="button" class="lt-btn-secondary" style="flex:1; border-radius:0;" onclick="GrammarPage.speak(\'' + safeTarget + '\')">🔊 Послушать</button>' +
          '<button type="button" class="lt-btn-primary" style="flex:1; border-radius:0;" onclick="GrammarPage.completeGuardian(\'' + topic.id + '\')">Произнёс! Пройти (+5 👻)</button>' +
        '</div>';
    } else if (quizItem) {
      const promptText = gMeta.type === 'ghost'
        ? '👻 Призрак преградил путь и спрашивает в диалоге: <strong>' + quizItem.question + '</strong>'
        : '💀 Скелет-привратник выложил карту: <strong>' + quizItem.question + '</strong>';

      const optsHtml = (quizItem.options || []).map((opt, oIdx) =>
        '<button type="button" class="lt-glass-drop-item" style="border-radius:0; padding:10px 12px; border:1px solid rgba(255,255,255,0.16);" onclick="GrammarPage.checkGuardianOption(\'' + topic.id + '\', ' + (oIdx === quizItem.correct) + ', this)">' +
          '<span class="lt-glass-drop-title">' + opt + '</span>' +
        '</button>'
      ).join('');

      taskHtml =
        '<div style="font-size:0.84rem; color:#e5e7eb; margin-bottom:12px; line-height:1.45;">' + promptText + '</div>' +
        '<div style="display:flex; flex-direction:column; gap:8px;">' + optsHtml + '</div>';
    } else {
      taskHtml =
        '<div style="font-size:0.84rem; color:#e5e7eb; margin-bottom:12px;">Страж пропускает путника, изучившего тему «' + topic.title + '».</div>' +
        '<button type="button" class="lt-btn-primary" style="width:100%; border-radius:0;" onclick="GrammarPage.completeGuardian(\'' + topic.id + '\')">Принять награду (+5 👻)</button>';
    }

    const modal = document.createElement('div');
    modal.id = 'ltGuardianModal';
    modal.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.8); backdrop-filter:blur(6px); z-index:9999; display:flex; align-items:center; justify-content:center; padding:16px;';
    modal.innerHTML =
      '<div style="width:100%; max-width:460px; background:rgba(14,16,22,0.97); border:1.5px solid ' + gMeta.color + '; padding:20px;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">' +
          '<div style="display:flex; align-items:center; gap:10px;">' +
            gMeta.svg +
            '<div>' +
              '<div style="font-size:0.68rem; text-transform:uppercase; letter-spacing:1px; color:' + gMeta.color + '; font-weight:800;">' + gMeta.badge + '</div>' +
              '<div style="font-size:1.05rem; font-weight:800; color:#fff;">' + gMeta.name + '</div>' +
            '</div>' +
          '</div>' +
          '<button type="button" onclick="document.getElementById(\'ltGuardianModal\').remove()" style="background:none; border:none; color:#9ca3af; font-size:1.1rem; cursor:pointer;">✕</button>' +
        '</div>' +
        taskHtml +
      '</div>';
    document.body.appendChild(modal);
  },

  checkGuardianOption(topicId, isOk, btn) {
    if (isOk) {
      this.completeGuardian(topicId);
    } else {
      const card = document.querySelector('#ltGuardianModal > div');
      if (card) {
        card.classList.remove('lt-horror-shake');
        void card.offsetWidth;
        card.classList.add('lt-horror-shake');
      }
      if (btn) {
        btn.style.borderColor = '#ef4444';
        btn.style.background = 'rgba(220,38,38,0.28)';
      }
      if (window.WordsPage) WordsPage.showToast('💀 Страж в ярости! Неверный ответ — попробуй снова!', false);
    }
  },

  async completeGuardian(topicId) {
    const key = 'lt_defeated_guardians_' + this.lang;
    const list = JSON.parse(localStorage.getItem(key) || '[]');
    const gId = 'guard_' + topicId;
    if (!list.includes(gId)) {
      list.push(gId);
      localStorage.setItem(key, JSON.stringify(list));
      if (AppState.user && window.fbDb && window.firebase) {
        await window.fbDb.collection('users').doc(AppState.user.uid).update({
          xp: firebase.firestore.FieldValue.increment(5)
        }).catch(() => {});
      }
    }
    const m = document.getElementById('ltGuardianModal');
    if (m) m.remove();
    if (window.WordsPage) WordsPage.showToast('Страж побеждён! Путь открыт (+5 душ 👻)', true);
    const root = document.getElementById('appRoot');
    if (root) this.renderTopics(root);
  },
    renderTopicLessons(root) {
    const topic = this.getTopics().find(t => t.id === this.activeTopicId);
    if (!topic) return this.renderTopics(root);

    const lessons = topic.lessons || [];
    const cardsHtml = lessons.map((l, i) => {
      const isDone = this.completedLessons.includes(l.id);
      const prevDone = i === 0 || this.completedLessons.includes(lessons[i - 1].id);
      const clickAttr = prevDone
        ? 'GrammarPage.openLesson(\'' + l.id + '\')'
        : 'WordsPage && WordsPage.showToast(\'🔒 Сначала очисти предыдущий зал замка!\', false)';

      return (
        '<div onclick="' + clickAttr + '" style="background:rgba(12,14,20,0.9); backdrop-filter:blur(12px); border:1px solid ' + (isDone ? 'rgba(16,185,129,0.55)' : (prevDone ? 'rgba(220,38,38,0.5)' : 'rgba(255,255,255,0.12)')) + '; padding:16px 18px; cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:14px; opacity:' + (prevDone ? '1' : '0.5') + ';">' +
          '<div style="display:flex; align-items:center; gap:14px; min-width:0;">' +
            '<div style="width:44px; height:44px; flex-shrink:0; background:' + (isDone ? 'rgba(16,185,129,0.14)' : 'rgba(220,38,38,0.14)') + '; border:1px solid ' + (isDone ? '#10b981' : '#dc2626') + '; display:flex; align-items:center; justify-content:center; font-weight:900; font-size:0.95rem; color:' + (isDone ? '#6ee7b7' : '#fca5a5') + ';">' +
              (prevDone ? ('0' + (i + 1)).slice(-2) : '🔒') +
            '</div>' +
            '<div style="min-width:0;">' +
              '<div style="font-size:0.68rem; text-transform:uppercase; letter-spacing:1px; color:' + (isDone ? '#6ee7b7' : '#f87171') + '; font-weight:800; margin-bottom:3px;">' +
                'ЗАЛ ЗАМКА #' + (i + 1) + ' • +15 ДУШ 👻' +
              '</div>' +
              '<div style="font-size:1rem; font-weight:800; color:#fff;">' + l.title + '</div>' +
              '<div style="font-size:0.78rem; color:#9ca3af; margin-top:3px;">' + (l.summary || '') + '</div>' +
            '</div>' +
          '</div>' +
          '<div style="flex-shrink:0;">' +
            '<span class="' + (prevDone && !isDone ? 'lt-btn-primary' : 'lt-btn-secondary') + '" style="display:inline-block; padding:7px 12px; font-size:0.76rem; border-radius:0;">' +
              (isDone ? '✓ Очищен' : (prevDone ? 'Войти в зал →' : 'Закрыто 🔒')) +
            '</span>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    root.innerHTML =
      '<div style="width:100%; max-width:760px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:16px; background:rgba(12,14,20,0.9); backdrop-filter:blur(12px); border:1px solid rgba(220,38,38,0.45); padding:14px 18px;">' +
          '<div>' +
            '<div style="font-size:0.68rem; text-transform:uppercase; letter-spacing:1.2px; color:#f87171; font-weight:800;">Внутри замка</div>' +
            '<h2 style="font-size:1.18rem; margin:2px 0 0 0;">' + topic.title + '</h2>' +
            '<div style="font-size:0.78rem; color:#9ca3af; margin-top:2px;">' + (topic.desc || '') + '</div>' +
          '</div>' +
          '<button type="button" class="lt-btn-secondary" style="padding:7px 14px; border-radius:0;" onclick="GrammarPage.render(document.getElementById(\'appRoot\'), { lang: \'' + this.lang + '\' })">← На карту замков</button>' +
        '</div>' +
        '<div style="display:flex; flex-direction:column; gap:10px;">' + cardsHtml + '</div>' +
      '</div>';
  },

    root.innerHTML =
      '<div style="width:100%; max-width:960px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px; background:rgba(12,14,20,0.9); backdrop-filter:blur(12px); border:1px solid rgba(220,38,38,0.35); padding:12px 16px;">' +
          '<div>' +
            '<div style="font-size:0.68rem; text-transform:uppercase; letter-spacing:1.2px; color:#f87171; font-weight:800;">Проклятые земли грамматики</div>' +
            '<h2 style="font-size:1.18rem; margin:2px 0 0 0;">Путь Тёмных Замков (' + (isKo ? 'KR Корейский' : 'GB Английский') + ')</h2>' +
          '</div>' +
          '<button type="button" class="lt-btn-secondary" style="padding:6px 12px; border-radius:0;" onclick="Router.go(\'courses\', { lang: \'' + this.lang + '\' })">← К курсу</button>' +
        '</div>' +
        '<div style="position:relative; width:100%; height:' + mapHeight + 'px; background:radial-gradient(ellipse at 50% 25%, #1d1016 0%, #0d0f15 55%, #07080c 100%); border:1px solid rgba(220,38,38,0.45); box-shadow:inset 0 0 80px rgba(0,0,0,0.9); overflow:hidden;">' +
          '<div style="position:absolute; left:6%; top:2%; font-size:0.82rem; font-weight:900; letter-spacing:2px; color:#fca5a5; border:1px solid rgba(220,38,38,0.65); padding:4px 10px; background:rgba(10,12,18,0.88); z-index:3;">🔥 СТАРТ</div>' +
          '<div style="position:absolute; left:4%; bottom:2.5%; font-size:0.82rem; font-weight:900; letter-spacing:2px; color:#6ee7b7; border:1px solid rgba(16,185,129,0.65); padding:4px 10px; background:rgba(10,12,18,0.88); z-index:3;">💀 ФИНИШ</div>' +
          '<svg viewBox="0 0 1000 ' + mapHeight + '" preserveAspectRatio="none" style="position:absolute; inset:0; width:100%; height:100%; z-index:1; pointer-events:none;">' +
            '<ellipse cx="210" cy="' + Math.round(mapHeight * 0.44) + '" rx="125" ry="52" fill="rgba(127,29,29,0.16)" stroke="rgba(220,38,38,0.22)" stroke-width="2"/>' +
            '<ellipse cx="790" cy="' + Math.round(mapHeight * 0.72) + '" rx="140" ry="58" fill="rgba(15,23,42,0.55)" stroke="rgba(255,255,255,0.08)" stroke-width="2"/>' +
            '<path d="M 40 ' + Math.round(mapHeight * 0.22) + ' Q 450 ' + Math.round(mapHeight * 0.16) + ', 960 ' + Math.round(mapHeight * 0.25) + '" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="2"/>' +
            '<path d="M 30 ' + Math.round(mapHeight * 0.56) + ' Q 520 ' + Math.round(mapHeight * 0.64) + ', 970 ' + Math.round(mapHeight * 0.52) + '" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="2"/>' +
            trees +
            '<path d="' + pathD + '" fill="none" stroke="#050608" stroke-width="22" stroke-linecap="round"/>' +
            '<path d="' + pathD + '" fill="none" stroke="rgba(120,113,108,0.32)" stroke-width="15" stroke-linecap="round"/>' +
            '<path d="' + pathD + '" fill="none" stroke="#dc2626" stroke-width="3.5" stroke-dasharray="10 9" stroke-linecap="round"/>' +
          '</svg>' +
          nodesHtml +
        '</div>' +
      '</div>';
  },

  checkGuardianOption(topicId, isOk, btn) {
    if (isOk) {
      this.completeGuardian(topicId);
    } else {
      const card = document.querySelector('#ltGuardianModal > div');
      if (card) {
        card.classList.remove('lt-horror-shake');
        void card.offsetWidth;
        card.classList.add('lt-horror-shake');
      }
      if (btn) {
        btn.style.borderColor = '#ef4444';
        btn.style.background = 'rgba(220,38,38,0.28)';
      }
      if (window.WordsPage) WordsPage.showToast('💀 Страж в ярости! Неверный ответ — попробуй снова!', false);
    }
  },

  openGuardianChallenge(topicId, idx) {
    const topic = this.getTopics().find(t => t.id === topicId);
    if (!topic) return;
    const gMeta = this.getGuardianMeta(idx);
    const quizItem = (topic.lessons || []).flatMap(l => l.quiz || [])[0];
    const exItem = (topic.lessons || []).flatMap(l => (l.blocks || []).flatMap(b => b.examples || []))[0];

    const old = document.getElementById('ltGuardianModal');
    if (old) old.remove();

    let taskHtml = '';
    if (gMeta.type === 'demon' && exItem) {
      const safeTarget = (exItem.target || '').replace(/'/g, "\\'");
      taskHtml =
        '<div style="font-size:0.82rem; color:#fca5a5; margin-bottom:8px;">😈 Демон требует произнести фразу по теме <strong>«' + topic.title + '»</strong>:</div>' +
        '<div style="padding:12px; background:rgba(220,38,38,0.12); border:1px solid rgba(220,38,38,0.45); margin-bottom:10px;">' +
          '<div style="font-size:0.75rem; color:#9ca3af;">Скажи на ' + (this.lang === 'ko' ? 'корейском' : 'английском') + ':</div>' +
          '<div style="font-size:1.05rem; font-weight:800; color:#fff; margin:4px 0;">«' + (exItem.ru || '') + '»</div>' +
          '<div style="font-size:0.78rem; color:#fde047;">Подсказка: ' + (exItem.target || '') + ' [' + (exItem.tr || '') + ']</div>' +
        '</div>' +
        '<div style="display:flex; gap:8px;">' +
          '<button type="button" class="lt-btn-secondary" style="flex:1; border-radius:0;" onclick="GrammarPage.speak(\'' + safeTarget + '\')">🔊 Послушать</button>' +
          '<button type="button" class="lt-btn-primary" style="flex:1; border-radius:0;" onclick="GrammarPage.completeGuardian(\'' + topic.id + '\')">Произнёс! Пройти (+5 👻)</button>' +
        '</div>';
    } else if (quizItem) {
      const promptText = gMeta.type === 'ghost'
        ? '👻 Призрак преградил путь и спрашивает в диалоге: <strong>' + quizItem.question + '</strong>'
        : '💀 Скелет-привратник выложил карту: <strong>' + quizItem.question + '</strong>';

      const optsHtml = (quizItem.options || []).map((opt, oIdx) =>
        '<button type="button" class="lt-glass-drop-item" style="border-radius:0; padding:10px 12px; border:1px solid rgba(255,255,255,0.16);" onclick="GrammarPage.checkGuardianOption(\'' + topic.id + '\', ' + (oIdx === quizItem.correct) + ', this)">' +
          '<span class="lt-glass-drop-title">' + opt + '</span>' +
        '</button>'
      ).join('');

      taskHtml =
        '<div style="font-size:0.84rem; color:#e5e7eb; margin-bottom:12px; line-height:1.45;">' + promptText + '</div>' +
        '<div style="display:flex; flex-direction:column; gap:8px;">' + optsHtml + '</div>';
    } else {
      taskHtml =
        '<div style="font-size:0.84rem; color:#e5e7eb; margin-bottom:12px;">Страж пропускает путника, изучившего тему «' + topic.title + '».</div>' +
        '<button type="button" class="lt-btn-primary" style="width:100%; border-radius:0;" onclick="GrammarPage.completeGuardian(\'' + topic.id + '\')">Принять награду (+5 👻)</button>';
    }

    const modal = document.createElement('div');
    modal.id = 'ltGuardianModal';
    modal.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.8); backdrop-filter:blur(6px); z-index:9999; display:flex; align-items:center; justify-content:center; padding:16px;';
    modal.innerHTML =
      '<div style="width:100%; max-width:460px; background:rgba(14,16,22,0.97); border:1.5px solid ' + gMeta.color + '; padding:20px;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">' +
          '<div style="display:flex; align-items:center; gap:10px;">' +
            gMeta.svg +
            '<div>' +
              '<div style="font-size:0.68rem; text-transform:uppercase; letter-spacing:1px; color:' + gMeta.color + '; font-weight:800;">' + gMeta.badge + '</div>' +
              '<div style="font-size:1.05rem; font-weight:800; color:#fff;">' + gMeta.name + '</div>' +
            '</div>' +
          '</div>' +
          '<button type="button" onclick="document.getElementById(\'ltGuardianModal\').remove()" style="background:none; border:none; color:#9ca3af; font-size:1.1rem; cursor:pointer;">✕</button>' +
        '</div>' +
        taskHtml +
      '</div>';
    document.body.appendChild(modal);
  },

  checkGuardianOption(topicId, isOk, btn) {
    if (isOk) {
      this.completeGuardian(topicId);
    } else if (btn) {
      btn.style.borderColor = '#ef4444';
      btn.style.background = 'rgba(239,68,68,0.18)';
      if (window.WordsPage) WordsPage.showToast('Страж не пропускает! Попробуй другой ответ.', false);
    }
  },

  async completeGuardian(topicId) {
    const key = 'lt_defeated_guardians_' + this.lang;
    const list = JSON.parse(localStorage.getItem(key) || '[]');
    const gId = 'guard_' + topicId;
    if (!list.includes(gId)) {
      list.push(gId);
      localStorage.setItem(key, JSON.stringify(list));
      if (AppState.user && window.fbDb && window.firebase) {
        await window.fbDb.collection('users').doc(AppState.user.uid).update({
          xp: firebase.firestore.FieldValue.increment(5)
        }).catch(() => {});
      }
    }
    const m = document.getElementById('ltGuardianModal');
    if (m) m.remove();
    if (window.WordsPage) WordsPage.showToast('Страж побеждён! Путь открыт (+5 душ 👻)', true);
    const root = document.getElementById('appRoot');
    if (root) this.renderTopics(root);
  },


  changePage(delta) {
    this.pageNum += delta;
    const root = document.getElementById('appRoot');
    if (root) this.renderTopics(root);
  },

  setSearch(val) {
    this.search = val;
    this.pageNum = 1;
    const root = document.getElementById('appRoot');
    if (root) this.renderTopics(root);
  },

  openTopic(topicId) {
    this.activeTopicId = topicId;
    this.activeLessonId = null;
    const root = document.getElementById('appRoot');
    if (root) this.renderTopicLessons(root);
  },

  renderTopicLessons(root) {
    const topic = this.getTopics().find(t => t.id === this.activeTopicId);
    if (!topic) return this.renderTopics(root);

    const lessons = topic.lessons || [];
    const cardsHtml = lessons.map((l, i) => {
      const isDone = this.completedLessons.includes(l.id);
      return '<button class="lt-glass-drop-item" style="background:rgba(12,14,20,0.86); backdrop-filter:blur(12px); border:1px solid ' +
        (isDone ? 'rgba(16,185,129,0.45)' : 'rgba(255,255,255,0.16)') + '; padding:14px 16px; display:flex; justify-content:space-between; align-items:center; gap:12px;" onclick="GrammarPage.openLesson(\'' + l.id + '\')">' +
        '<div>' +
          '<div class="lt-glass-drop-title"><span style="color:#f87171;">Урок ' + (i + 1) + '.</span> ' + l.title + '</div>' +
          '<div class="lt-glass-drop-sub" style="margin-top:3px;">' + l.summary + '</div>' +
        '</div>' +
        '<span style="font-size:0.78rem; font-weight:700; color:' + (isDone ? '#6ee7b7' : '#9ca3af') + '; white-space:nowrap;">' + (isDone ? 'Пройден ✓' : 'Открыть →') + '</span>' +
      '</button>';
    }).join('');

    root.innerHTML =
      '<div style="width:100%; max-width:720px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:16px; background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); padding:12px 16px; border:1px solid rgba(220,38,38,0.45); border-radius:6px;">' +
          '<div>' +
            '<h2 style="font-size:1.12rem; margin:0;">' + topic.title + '</h2>' +
            '<div style="font-size:0.8rem; color:#9ca3af; margin-top:2px;">' + topic.desc + '</div>' +
          '</div>' +
          '<button class="lt-btn-secondary" style="padding:6px 12px;" onclick="GrammarPage.render(document.getElementById(\'appRoot\'), { lang: \'' + this.lang + '\' })">← К списку тем</button>' +
        '</div>' +
        '<div style="display:flex; flex-direction:column; gap:8px;">' + cardsHtml + '</div>' +
      '</div>';
  },
  openLesson(lessonId) {
    this.activeLessonId = lessonId;
    this.quizAnswers = {};
    const root = document.getElementById('appRoot');
    if (root) this.renderLesson(root);
  },

  speak(text) {
    if (window.WordsPage) {
      WordsPage.lang = this.lang;
      WordsPage.speak(text);
    }
  },

  renderLesson(root) {
    const topic = this.getTopics().find(t => t.id === this.activeTopicId);
    const lesson = (topic?.lessons || []).find(l => l.id === this.activeLessonId);
    if (!topic || !lesson) return this.renderTopics(root);

    const lIdx = topic.lessons.findIndex(l => l.id === lesson.id);
    const nextLesson = topic.lessons[lIdx + 1] || null;

    const blocksHtml = (lesson.blocks || []).map(b => {
      const examplesHtml = (b.examples || []).map(ex => {
        const safe = (ex.target || '').replace(/'/g, "\\'");
        return '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:8px 10px; background:rgba(255,255,255,0.04); border-left:2px solid #dc2626; border-radius:4px;">' +
          '<div>' +
            '<div style="font-size:0.96rem; font-weight:700; color:#fff;">' + ex.target + ' <span style="font-size:0.8rem; color:#f87171; font-weight:400;">[' + ex.tr + ']</span></div>' +
            '<div style="font-size:0.82rem; color:#d1d5db; margin-top:2px;">' + ex.ru + '</div>' +
          '</div>' +
          '<button class="lt-icon-btn" style="padding:4px 9px; font-size:0.76rem; flex-shrink:0;" onclick="GrammarPage.speak(\'' + safe + '\')">Звук</button>' +
        '</div>';
      }).join('');

      return '<div style="background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.14); border-radius:8px; padding:16px;">' +
        '<h3 style="margin:0 0 8px 0; font-size:1rem; color:#fcd34d;">' + b.heading + '</h3>' +
        '<div style="font-size:0.9rem; color:#e5e7eb; line-height:1.58; white-space:pre-line;">' + b.text + '</div>' +
        (examplesHtml ? '<div style="display:flex; flex-direction:column; gap:6px; margin-top:12px;">' + examplesHtml + '</div>' : '') +
      '</div>';
    }).join('');

    const quizHtml = (lesson.quiz || []).map((q, qIdx) => {
      const picked = this.quizAnswers[qIdx];
      const optsHtml = q.options.map((opt, oIdx) => {
        let border = 'rgba(255,255,255,0.14)';
        let bg = 'rgba(255,255,255,0.04)';
        if (picked !== undefined) {
          if (oIdx === q.correct) { border = '#10b981'; bg = 'rgba(16,185,129,0.22)'; }
          else if (oIdx === picked) { border = '#ef4444'; bg = 'rgba(239,68,68,0.22)'; }
        }
        return '<button type="button" style="text-align:left; padding:9px 12px; border-radius:6px; border:1px solid ' + border + '; background:' + bg + '; color:#fff; font-size:0.86rem; cursor:pointer;" onclick="GrammarPage.pickQuizOption(' + qIdx + ', ' + oIdx + ')">' + opt + '</button>';
      }).join('');

      const noteHtml = picked !== undefined
        ? '<div style="margin-top:8px; font-size:0.82rem; color:' + (picked === q.correct ? '#6ee7b7' : '#fca5a5') + ';">' +
            (picked === q.correct ? 'Верно! ' : 'Неверно. ') + (q.explain || '') +
          '</div>'
        : '';

      return '<div style="padding:12px; background:rgba(0,0,0,0.28); border-radius:6px; border:1px solid rgba(255,255,255,0.08);">' +
        '<div style="font-size:0.92rem; font-weight:700; color:#fff; margin-bottom:8px;">' + (qIdx + 1) + '. ' + q.question + '</div>' +
        '<div style="display:flex; flex-direction:column; gap:6px;">' + optsHtml + '</div>' +
        noteHtml +
      '</div>';
    }).join('');

    const isDone = this.completedLessons.includes(lesson.id);

    root.innerHTML =
      '<div style="width:100%; max-width:760px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px; background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); padding:12px 16px; border:1px solid rgba(220,38,38,0.45); border-radius:6px;">' +
          '<div>' +
            '<div style="font-size:0.75rem; color:#f87171; font-weight:700;">' + topic.title + '</div>' +
            '<h2 style="font-size:1.12rem; margin:2px 0 0 0;">Урок ' + (lIdx + 1) + '. ' + lesson.title + '</h2>' +
          '</div>' +
          '<button class="lt-btn-secondary" style="padding:6px 12px;" onclick="GrammarPage.openTopic(\'' + topic.id + '\')">← К урокам темы</button>' +
        '</div>' +
        '<div style="display:flex; flex-direction:column; gap:12px; margin-bottom:16px;">' + blocksHtml + '</div>' +
        '<div style="background:rgba(12,14,20,0.92); backdrop-filter:blur(12px); border:1px solid rgba(220,38,38,0.45); border-radius:8px; padding:16px;">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">' +
            '<h3 style="margin:0; font-size:1.02rem; color:#fff;">Мини-тест по уроку</h3>' +
            '<span style="font-size:0.78rem; color:#fcd34d;">Награда: +15 XP</span>' +
          '</div>' +
          '<div style="display:flex; flex-direction:column; gap:12px; margin-bottom:14px;">' + quizHtml + '</div>' +
          '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">' +
            '<button class="lt-btn-primary" style="padding:8px 16px;" onclick="GrammarPage.finishLesson(\'' + lesson.id + '\')">' + (isDone ? 'Урок пройден ✓' : 'Завершить урок (+15 XP)') + '</button>' +
            (nextLesson ? '<button class="lt-btn-secondary" style="padding:8px 14px;" onclick="GrammarPage.openLesson(\'' + nextLesson.id + '\')">Следующий урок →</button>' : '') +
          '</div>' +
        '</div>' +
      '</div>';
  },

  pickQuizOption(qIdx, oIdx) {
    this.quizAnswers[qIdx] = oIdx;
    const root = document.getElementById('appRoot');
    if (root) this.renderLesson(root);
  },

  async finishLesson(lessonId) {
    const topic = this.getTopics().find(t => t.id === this.activeTopicId);
    const lesson = (topic?.lessons || []).find(l => l.id === lessonId);
    if (!lesson) return;

    const totalQ = (lesson.quiz || []).length;
    const allCorrect = (lesson.quiz || []).every((q, idx) => this.quizAnswers[idx] === q.correct);
    if (totalQ > 0 && !allCorrect) {
      if (window.WordsPage) WordsPage.showToast('Ответьте правильно на все вопросы мини-теста!', false);
      return;
    }

    if (!this.completedLessons.includes(lessonId)) {
      this.completedLessons.push(lessonId);
      if (AppState.user && window.fbDb) {
        await window.fbDb.collection('users').doc(AppState.user.uid).set({
          completedGrammar: firebase.firestore.FieldValue.arrayUnion(lessonId),
          xp: firebase.firestore.FieldValue.increment(15)
        }, { merge: true }).catch(() => {});
      }
      if (window.WordsPage) WordsPage.showToast('Урок пройден! Начислено +15 XP', true);
    } else {
      if (window.WordsPage) WordsPage.showToast('Урок уже засчитан в прогрессе!', true);
    }

    const root = document.getElementById('appRoot');
    if (root) this.renderLesson(root);
  }
};
