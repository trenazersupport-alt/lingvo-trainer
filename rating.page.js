/* --- РАЗДЕЛ «РЕЙТИНГ УЧЕНИКОВ» (rating.page.js) --- */
window.RatingPage = {
  tab: 'week', // 'week' | 'all'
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
            grammarCount: Number(d.grammarCount || 0),
            streakDays: Number(d.streakDays || 0)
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
        grammarCount: 0,
        streakDays: 0
      });
    }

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

  getWeekEndTimer() {
    const now = new Date();
    const currentDay = now.getDay();
    const daysUntilSunday = (7 - currentDay) % 7;
    const weekEnd = new Date(now);
    weekEnd.setDate(now.getDate() + daysUntilSunday);
    weekEnd.setHours(23, 59, 59, 999);
    return weekEnd.getTime();
  },

  formatTimeRemaining(ms) {
    const days = Math.floor(ms / (1000 * 60 * 60 * 24));
    const hours = Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((ms % (1000 * 60)) / 1000);
    
    return { days, hours, minutes, seconds };
  },

  renderPodium() {
    const top3 = this.players.slice(0, 3);
    
    return `
      <div class="rating-podium">
        <div class="podium-item podium-2nd">
          <div class="podium-rank">2</div>
          <div class="podium-avatar">${top3[1]?.nick?.charAt(0) || 'У'}</div>
          <div class="podium-name">${top3[1]?.nick || 'Ученик'}</div>
          <div class="podium-streak">${top3[1]?.streakDays ? '🔥 ' + top3[1].streakDays + ' дн.' : ''}</div>
          <div class="podium-score">👻 ${top3[1]?.weekScore || 0}</div>
          <div class="podium-medal silver">🥈</div>
        </div>
        
        <div class="podium-item podium-1st">
          <div class="podium-rank">1</div>
          <div class="podium-avatar">${top3[0]?.nick?.charAt(0) || 'У'}</div>
          <div class="podium-name">${top3[0]?.nick || 'Ученик'}</div>
          <div class="podium-streak">${top3[0]?.streakDays ? '🔥 ' + top3[0].streakDays + ' дн.' : ''}</div>
          <div class="podium-score">👻 ${top3[0]?.weekScore || 0}</div>
          <div class="podium-crown">👑</div>
        </div>
        
        <div class="podium-item podium-3rd">
          <div class="podium-rank">3</div>
          <div class="podium-avatar">${top3[2]?.nick?.charAt(0) || 'У'}</div>
          <div class="podium-name">${top3[2]?.nick || 'Ученик'}</div>
          <div class="podium-streak">${top3[2]?.streakDays ? '🔥 ' + top3[2].streakDays + ' дн.' : ''}</div>
          <div class="podium-score">👻 ${top3[2]?.weekScore || 0}</div>
          <div class="podium-medal bronze">🥉</div>
        </div>
      </div>
    `;
  },

  renderWeekTimer() {
    const weekEnd = this.getWeekEndTimer();
    const now = new Date().getTime();
    const timeLeft = weekEnd - now;
    
    if (timeLeft <= 0) {
      return '<div class="week-timer">Неделя завершена!</div>';
    }
    
    const time = this.formatTimeRemaining(timeLeft);
    
    return `
      <div class="week-timer">
        <div class="timer-title">До конца недели:</div>
        <div class="timer-grid">
          <div class="timer-item">
            <div class="timer-value">${time.days}</div>
            <div class="timer-label">Дни</div>
          </div>
          <div class="timer-item">
            <div class="timer-value">${time.hours}</div>
            <div class="timer-label">Часы</div>
          </div>
          <div class="timer-item">
            <div class="timer-value">${time.minutes}</div>
            <div class="timer-label">Мин</div>
          </div>
          <div class="timer-item">
            <div class="timer-value">${time.seconds}</div>
            <div class="timer-label">Сек</div>
          </div>
        </div>
        <div class="timer-rewards">
          <span>🥇 1 место: +150 душ 👻</span>
          <span>🥈 2 место: +100 душ 👻</span>
          <span>🥉 3 место: +50 душ 👻</span>
        </div>
      </div>
    `;
  },

  renderPlayerList() {
    const limit = this.tab === 'week' ? 20 : 50;
    const pool = this.players.slice(0, limit);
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

      return `
        <div class="player-row ${isMe ? 'current-player' : ''}">
          <div class="player-rank">${pos}</div>
          <div class="player-info">
            <div class="player-name">${p.nick}</div>
            <div class="player-streak">${p.streakDays ? '🔥 ' + p.streakDays + ' дн.' : ''}</div>
          </div>
          <div class="player-score">👻 ${sc}</div>
          ${isMe ? '<div class="player-marker">Вы</div>' : ''}
        </div>
      `;
    }).join('') : '<div class="no-players">Список участников пока пуст</div>';

    const pagerHtml = totalPages > 1 ? `
      <div class="player-pager">
        <button type="button" class="lt-btn-secondary" ${this.pageNum <= 1 ? 'disabled' : ''} onclick="RatingPage.changePage(-1)">◀</button>
        <span class="pager-text">Страница ${this.pageNum} из ${totalPages}</span>
        <button type="button" class="lt-btn-secondary" ${this.pageNum >= totalPages ? 'disabled' : ''} onclick="RatingPage.changePage(1)">▶</button>
      </div>
    ` : '';

    return `<div class="player-list">${rowsHtml}</div>${pagerHtml}`;
  },

  renderLastWeekWinners() {
    const mockWinners = [
      { name: 'Александр', score: 1250, streak: 15 },
      { name: 'Мария', score: 980, streak: 12 },
      { name: 'Дмитрий', score: 750, streak: 8 }
    ];

    return `
      <div class="last-week-winners">
        <div class="winners-title">Победители прошлой недели</div>
        <div class="winners-grid">
          ${mockWinners.map((winner, idx) => `
            <div class="winner-card">
              <div class="winner-rank">${idx + 1}</div>
              <div class="winner-avatar">${winner.name.charAt(0)}</div>
              <div class="winner-name">${winner.name}</div>
              <div class="winner-score">👻 ${winner.score}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  renderView(root) {
    const tabs = [
      { id: 'week', title: 'Лидеры недели' },
      { id: 'all', title: 'Общий зал славы' }
    ];

    const tabsHtml = `
      <div class="rating-tabs">
        ${tabs.map(t => {
          const active = this.tab === t.id;
          return `
            <button type="button" class="rating-tab ${active ? 'active' : ''}" onclick="RatingPage.setTab('${t.id}')">
              ${t.title}
            </button>
          `;
        }).join('')}
      </div>
    `;

    let contentHtml = '';
    
    if (this.tab === 'week') {
      contentHtml = `
        <div class="rating-content">
          ${this.renderPodium()}
          ${this.renderWeekTimer()}
          ${this.renderPlayerList()}
          ${this.renderLastWeekWinners()}
        </div>
      `;
    } else {
      const pool = this.players.slice(0, 50);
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

        return `
          <div class="player-row ${isMe ? 'current-player' : ''}">
            <div class="player-rank">${pos}</div>
            <div class="player-info">
              <div class="player-name">${p.nick}</div>
              <div class="player-streak">${p.streakDays ? '🔥 ' + p.streakDays + ' дн.' : ''}</div>
            </div>
            <div class="player-score">👻 ${sc}</div>
            ${isMe ? '<div class="player-marker">Вы</div>' : ''}
          </div>
        `;
      }).join('') : '<div class="no-players">Список участников пока пуст</div>';

      const pagerHtml = totalPages > 1 ? `
        <div class="player-pager">
          <button type="button" class="lt-btn-secondary" ${this.pageNum <= 1 ? 'disabled' : ''} onclick="RatingPage.changePage(-1)">◀</button>
          <span class="pager-text">Страница ${this.pageNum} из ${totalPages}</span>
          <button type="button" class="lt-btn-secondary" ${this.pageNum >= totalPages ? 'disabled' : ''} onclick="RatingPage.changePage(1)">▶</button>
        </div>
      ` : '';

      contentHtml = `
        <div class="rating-content">
          <div class="all-time-list">
            ${rowsHtml}
          </div>
          ${pagerHtml}
        </div>
      `;
    }

    root.innerHTML = `
      <div class="rating-container">
        ${tabsHtml}
        ${contentHtml}
      </div>
    `;
  }
};