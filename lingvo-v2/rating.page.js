/* --- РАЗДЕЛ «РЕЙТИНГ УЧЕНИКОВ» (rating.page.js) --- */
window.RatingPage = {
  tab: 'all', // 'all' | 'top100' | 'top500' | 'top1000' | 'achievements'
  period: 'week', // 'week' | 'month'
  pageNum: 1,
  perPage: 10,
  players: [],
  meData: null,

  async render(root, params = {}) {
    if (params.tab) this.tab = params.tab;
    if (params.period) this.period = params.period;
    await this.loadPlayers();
    this.renderView(root);
  },

    async loadPlayers() {
    const list = [];
    if (window.fbDb) {
      try {
        const snap = await window.fbDb.collection('publicProfiles').limit(1000).get();
        snap.forEach(doc => {
          const d = doc.data() || {};
          const basePts = Number(d.ratingPoints || 0);
          const xpPts = Number(d.xp || 0);
          const totalScore = basePts > 0 ? basePts : Math.floor(xpPts / 10);
          const weekScore = Number(d.weekScore || d.weeklyRating || totalScore);
          const monthScore = Number(d.monthScore || d.monthlyRating || totalScore);

          let courseLabel = 'Корейский / Английский';
          if (d.selectedLang === 'ko') courseLabel = 'Корейский';
          else if (d.selectedLang === 'en') courseLabel = 'Английский';

          list.push({
            uid: doc.id,
            nick: d.nick || d.nickname || 'Ученик',
            course: courseLabel,
            weekScore,
            monthScore,
            xp: xpPts,
            learnedCount: Number(d.learnedCount || 0),
            grammarCount: Number(d.grammarCount || 0)
          });
        });
      } catch (e) {}
    }

    if (AppState.user && !list.some(p => p.uid === AppState.user.uid)) {
      list.push({
        uid: AppState.user.uid,
        nick: AppState.profile?.nick || AppState.user.displayName || 'Вы',
        course: 'Корейский / Английский',
        weekScore: 0,
        monthScore: 0,
        xp: Number(AppState.profile?.xp || 0),
        learnedCount: 0,
        grammarCount: 0
      });
    }

    const key = this.period === 'week' ? 'weekScore' : 'monthScore';
    list.sort((a, b) => b[key] - a[key]);
    this.players = list;
    this.meData = AppState.user ? list.find(p => p.uid === AppState.user.uid) : null;
  },

    const key = this.period === 'week' ? 'weekScore' : 'monthScore';
    list.sort((a, b) => b[key] - a[key]);
    this.players = list;
    this.meData = AppState.user ? list.find(p => p.uid === AppState.user.uid) : null;
  },

  getRankInfo(score) {
    if (score >= 100) {
      return { name: 'Титан', stars: '✦ ✦ ✦', color: '#fcd34d', border: 'rgba(252,211,77,0.45)' };
    }
    if (score >= 30) {
      return { name: 'Чемпион', stars: '✦ ✦', color: '#60a5fa', border: 'rgba(96,165,250,0.42)' };
    }
    return { name: 'Претендент', stars: '✦', color: '#34d399', border: 'rgba(52,211,153,0.4)' };
  },

  setTab(newTab) {
    this.tab = newTab;
    this.pageNum = 1;
    const root = document.getElementById('appRoot');
    if (root) this.renderView(root);
  },

  setPeriod(newPeriod) {
    this.period = newPeriod;
    this.pageNum = 1;
    const key = this.period === 'week' ? 'weekScore' : 'monthScore';
    this.players.sort((a, b) => b[key] - a[key]);
    const root = document.getElementById('appRoot');
    if (root) this.renderView(root);
  },

  changePage(delta) {
    this.pageNum += delta;
    const root = document.getElementById('appRoot');
    if (root) this.renderView(root);
  },

  openPlayerMenu(btn, uid, nick, score, rankName) {
    GlassUI.toggleDropdown(btn, [
      {
        title: 'Перейти в профиль игрока',
        sub: nick + ' • ' + rankName + ' (' + score + ' очк.)',
        onClick: () => {
          if (AppState.user && AppState.user.uid === uid) {
            Router.go('profile');
          } else {
            Router.go('profile', { uid });
          }
        }
      }
    ]);
  },
  renderView(root) {
    const tabs = [
      { id: 'all', title: 'Рейтинг' },
      { id: 'top100', title: 'Топ 100' },
      { id: 'top500', title: 'Топ 500' },
      { id: 'top1000', title: 'Топ 1000' },
      { id: 'achievements', title: 'Мои достижения' }
    ];

    const tabsHtml =
      '<div style="display:flex; flex-wrap:wrap; gap:6px; background:rgba(12,14,20,0.9); backdrop-filter:blur(12px); padding:8px 10px; border:1px solid rgba(255,255,255,0.14); border-radius:6px; margin-bottom:10px;">' +
        tabs.map(t => {
          const active = this.tab === t.id;
          return '<button type="button" onclick="RatingPage.setTab(\'' + t.id + '\')" style="padding:6px 12px; border-radius:4px; font-size:0.84rem; font-weight:800; cursor:pointer; border:1px solid ' +
            (active ? '#dc2626' : 'transparent') + '; background:' +
            (active ? 'rgba(220,38,38,0.25)' : 'transparent') + '; color:' +
            (active ? '#fcd34d' : '#e5e7eb') + ';">' + t.title + '</button>';
        }).join('') +
        '<button type="button" class="lt-btn-secondary" style="margin-left:auto; padding:5px 10px; font-size:0.78rem;" onclick="Router.go(\'home\')">← На главную</button>' +
      '</div>';

    const periodHtml =
      '<div style="display:grid; grid-template-columns:1fr 1fr; background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); border:1px solid rgba(255,255,255,0.14); border-radius:6px; overflow:hidden; margin-bottom:12px;">' +
        '<button type="button" onclick="RatingPage.setPeriod(\'week\')" style="padding:10px; border:none; border-bottom:3px solid ' + (this.period === 'week' ? '#dc2626' : 'transparent') + '; background:transparent; color:' + (this.period === 'week' ? '#fff' : '#9ca3af') + '; font-weight:800; font-size:0.86rem; cursor:pointer;">Недельный рейтинг</button>' +
        '<button type="button" onclick="RatingPage.setPeriod(\'month\')" style="padding:10px; border:none; border-bottom:3px solid ' + (this.period === 'month' ? '#dc2626' : 'transparent') + '; background:transparent; color:' + (this.period === 'month' ? '#fff' : '#9ca3af') + '; font-weight:800; font-size:0.86rem; cursor:pointer;">Рейтинг за месяц</button>' +
      '</div>';

    let contentHtml = '';
    if (this.tab === 'achievements') {
      contentHtml = this.renderAchievementsCard();
    } else {
      const limitMap = { all: 1000, top100: 100, top500: 500, top1000: 1000 };
      const pool = this.players.slice(0, limitMap[this.tab] || 1000);
      const totalPages = Math.max(1, Math.ceil(pool.length / this.perPage));
      if (this.pageNum > totalPages) this.pageNum = totalPages;
      const start = (this.pageNum - 1) * this.perPage;
      const pageItems = pool.slice(start, start + this.perPage);
      const scoreKey = this.period === 'week' ? 'weekScore' : 'monthScore';

      const rowsHtml = pageItems.length ? pageItems.map((p, idx) => {
        const pos = start + idx + 1;
        const sc = p[scoreKey] || 0;
        const rk = this.getRankInfo(sc);
        const isMe = AppState.user && AppState.user.uid === p.uid;
        const safeNick = (p.nick || '').replace(/'/g, "\\'");

        return '<div style="background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); border:1px solid ' + (isMe ? '#dc2626' : rk.border) + '; border-radius:6px; padding:10px 14px; display:flex; align-items:center; justify-content:space-between; gap:10px;">' +
          '<div style="display:flex; align-items:center; gap:12px; min-width:0; flex:1;">' +
            '<span style="min-width:26px; height:26px; border-radius:4px; border:1px solid rgba(255,255,255,0.2); display:inline-flex; align-items:center; justify-content:center; font-size:0.82rem; font-weight:800; color:#fff;">' + pos + '</span>' +
            '<div style="min-width:0;">' +
              '<div style="display:flex; align-items:center; flex-wrap:wrap; gap:8px;">' +
                '<span style="font-weight:800; font-size:0.96rem; color:#fff;">' + p.nick + '</span>' +
                '<span style="font-size:0.74rem; color:#9ca3af;">' + p.course + '</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex; align-items:center; gap:10px; flex-shrink:0;">' +
            '<div style="text-align:right;">' +
              '<div style="font-size:0.84rem; font-weight:800; color:' + rk.color + ';">' + rk.name + ' <span style="color:#fcd34d; letter-spacing:2px; margin-left:4px;">' + rk.stars + '</span></div>' +
              '<div style="font-size:0.72rem; color:#9ca3af;">' + sc + ' очк.</div>' +
            '</div>' +
            '<button type="button" class="lt-arrow-toggle" style="padding:5px 8px;" onclick="RatingPage.openPlayerMenu(this, \'' + p.uid + '\', \'' + safeNick + '\', ' + sc + ', \'' + rk.name + '\')"><span class="lt-arr">▾</span></button>' +
          '</div>' +
        '</div>';
      }).join('') : '<div style="padding:24px; text-align:center; color:#9ca3af; background:rgba(12,14,20,0.85); border-radius:6px;">Список участников пока пуст</div>';

      const pagerHtml =
        '<div style="display:flex; justify-content:space-between; align-items:center; margin-top:12px; background:rgba(12,14,20,0.86); border:1px solid rgba(255,255,255,0.14); border-radius:6px; padding:8px 12px;">' +
          '<button type="button" class="lt-btn-secondary" style="padding:5px 12px;" ' + (this.pageNum <= 1 ? 'disabled' : '') + ' onclick="RatingPage.changePage(-1)">◀</button>' +
          '<span style="font-size:0.82rem; color:#d1d5db; font-weight:700;">Страница ' + this.pageNum + ' из ' + totalPages + '</span>' +
          '<button type="button" class="lt-btn-secondary" style="padding:5px 12px;" ' + (this.pageNum >= totalPages ? 'disabled' : '') + ' onclick="RatingPage.changePage(1)">▶</button>' +
        '</div>';

      contentHtml = '<div style="display:flex; flex-direction:column; gap:7px;">' + rowsHtml + '</div>' + pagerHtml;
    }

    root.innerHTML =
      '<div style="width:100%; max-width:720px; margin:0 auto;">' +
        tabsHtml +
        periodHtml +
        contentHtml +
      '</div>';
  },

  renderAchievementsCard() {
    const me = this.meData || { nick: 'Ученик', weekScore: 0, monthScore: 0, xp: 0, learnedCount: 0, grammarCount: 0 };
    const sc = this.period === 'week' ? me.weekScore : me.monthScore;
    const rk = this.getRankInfo(sc);
    const myPos = this.meData ? (this.players.findIndex(p => p.uid === me.uid) + 1) : '—';

    return '<div style="background:rgba(12,14,20,0.92); backdrop-filter:blur(14px); border:1px solid rgba(220,38,38,0.5); border-radius:8px; padding:18px;">' +
      '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">' +
        '<div>' +
          '<div style="font-size:0.74rem; text-transform:uppercase; letter-spacing:1px; color:#9ca3af; font-weight:700;">Пульс активности • ' + (this.period === 'week' ? 'За неделю' : 'За месяц') + '</div>' +
          '<div style="font-size:1.2rem; font-weight:800; color:#fff; margin-top:2px;">' + me.nick + ' • Место #' + myPos + '</div>' +
        '</div>' +
        '<div style="text-align:right;">' +
          '<div style="font-size:1rem; font-weight:800; color:' + rk.color + ';">' + rk.name + ' <span style="color:#fcd34d; letter-spacing:2px;">' + rk.stars + '</span></div>' +
          '<div style="font-size:0.78rem; color:#fcd34d;">' + sc + ' очков рейтинга</div>' +
        '</div>' +
      '</div>' +

      '<div style="background:rgba(0,0,0,0.45); border:1px solid rgba(220,38,38,0.35); border-radius:6px; padding:12px; margin-bottom:14px;">' +
        '<div style="font-size:0.72rem; color:#f87171; text-transform:uppercase; letter-spacing:0.8px; margin-bottom:6px;">Кардиограмма прогресса обучения</div>' +
        '<svg viewBox="0 0 600 90" style="width:100%; height:84px; display:block;">' +
          '<polyline fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1" points="0,45 600,45" />' +
          '<polyline fill="none" stroke="#dc2626" stroke-width="2.5" stroke-linejoin="round" points="0,45 70,45 95,20 115,72 135,10 155,65 175,45 250,45 275,25 295,68 315,8 335,62 355,45 430,45 455,18 475,70 495,12 515,60 535,45 600,45" />' +
          '<circle cx="315" cy="8" r="4" fill="#fcd34d" />' +
          '<circle cx="495" cy="12" r="4" fill="#34d399" />' +
        '</svg>' +
      '</div>' +

      '<div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; text-align:center;">' +
        '<div style="background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.1); border-radius:6px; padding:10px;">' +
          '<div style="font-size:1.15rem; font-weight:800; color:#fcd34d;">' + me.xp + ' XP</div>' +
          '<div style="font-size:0.74rem; color:#9ca3af; margin-top:2px;">Общий опыт</div>' +
        '</div>' +
        '<div style="background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.1); border-radius:6px; padding:10px;">' +
          '<div style="font-size:1.15rem; font-weight:800; color:#34d399;">' + me.learnedCount + '</div>' +
          '<div style="font-size:0.74rem; color:#9ca3af; margin-top:2px;">Выучено слов</div>' +
        '</div>' +
        '<div style="background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.1); border-radius:6px; padding:10px;">' +
          '<div style="font-size:1.15rem; font-weight:800; color:#60a5fa;">' + me.grammarCount + '</div>' +
          '<div style="font-size:0.74rem; color:#9ca3af; margin-top:2px;">Уроков грамматики</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }
};
