/* === НАВИГАЦИЯ И ИСТОРИЯ ПЕРЕХОДОВ (router.js) === */
window.Router = {
   historyStack: [],
  historyIndex: -1,
  currentRoute: { page: 'home', params: {} },

    go(page, params = {}, skipPush = false) {
        const bgLayer = document.getElementById('ltCemeteryBgLayer');
    if (bgLayer) bgLayer.remove();
    this.currentRoute = { page, params };
    this.currentRoute = { page, params };
    sessionStorage.setItem('lt_saved_route', JSON.stringify(this.currentRoute));

    if (!skipPush) {
      this.historyStack = this.historyStack.slice(0, this.historyIndex + 1);
      this.historyStack.push({ page, params });
      this.historyIndex = this.historyStack.length - 1;
    }
    this.updateNavButtons();
    this.renderCurrent();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  back() {
    if (this.historyIndex > 0) {
      this.historyIndex--;
      const item = this.historyStack[this.historyIndex];
      this.go(item.page, item.params, true);
    } else {
      this.go('home', {}, true);
    }
  },

  forward() {
    if (this.historyIndex < this.historyStack.length - 1) {
      this.historyIndex++;
      const item = this.historyStack[this.historyIndex];
      this.go(item.page, item.params, true);
    }
  },

  selectCourseLang(lang) {
    AppState.selectedLang = lang;
    document.querySelectorAll('.lt-lang-pill').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });
    this.go('courses', { lang });
  },

  updateNavButtons() {
    const bBack = document.getElementById('btnNavBack');
    const bFwd = document.getElementById('btnNavForward');
    if (bBack) bBack.style.opacity = this.historyIndex > 0 ? '1' : '0.45';
    if (bFwd) bFwd.style.opacity = this.historyIndex < this.historyStack.length - 1 ? '1' : '0.45';
  },

    renderCurrent() {
    const root = document.getElementById('appRoot');
    if (!root) return;
    const { page, params } = this.currentRoute;
    document.body.classList.remove('theme-ko', 'theme-en');
    if (typeof this.syncGhostBackdrop === 'function') {
      this.syncGhostBackdrop(page, params);
    }

    if (page === 'home' && window.HomePage) {
      HomePage.render(root);
      HomePage.checkDailyBonus();
      return;
    }
    if ((page === 'courses' || page === 'course') && window.HomePage) {
      const targetLang = params.lang || AppState.selectedLang || 'ko';
      AppState.selectedLang = targetLang;
      return HomePage.renderCourseHub(root, targetLang);
    }
    if (page === 'rating' && window.RatingPage) return RatingPage.render(root);
    if (page === 'support' && window.SupportPage) return SupportPage.render(root, params);
    if (page === 'profile' && window.ProfilePage) return ProfilePage.render(root, params);
    if (page === 'friends' && window.FriendsPage) return FriendsPage.render(root, params);
    if (page === 'albums' && window.AlbumsPage) return AlbumsPage.render(root, params);
    if (page === 'communities' && window.CommunitiesPage) return CommunitiesPage.renderHub(root);
    if (page === 'community' && window.CommunitiesPage) return CommunitiesPage.renderCommunity(root, params.id);
    if (page === 'messages' && window.MessagesPage) return MessagesPage.render(root, params);
    if (page === 'settings' && window.SettingsPage) return SettingsPage.render(root, params);
    if (page === 'words' && window.WordsPage) return WordsPage.render(root, params);
    if (page === 'dictionary' && window.DictionaryPage) return DictionaryPage.render(root, params);
    if (page === 'grammar' && window.GrammarPage) return GrammarPage.render(root, params);
    if (page === 'hanja' && window.HanjaPage) return HanjaPage.render(root);
    if (page === 'voice' && window.VoicePage) return VoicePage.render(root, params);
    if (page === 'games' && window.GamesPage) return GamesPage.render(root, params);
    if (page === 'media' && window.HomePage) return HomePage.renderMediaHub(root);
    root.innerHTML =
      '<div class="lt-glass-modal" style="max-width:560px; margin:20px auto;">' +
        '<h2 style="margin-bottom:10px;">Раздел «' + page + '» готов к подключению</h2>' +
        '<p class="lt-muted-text">Базовый облачный каркас уже работает! Следующим шагом подключим этот модуль.</p>' +
        '<button class="lt-btn-primary" onclick="Router.go(\'home\')">На главную витрину</button>' +
      '</div>';
  },

  syncGhostBackdrop(page, params = {}) {
    const socialPages = new Set([
      'home', 'profile', 'messages', 'rating',
      'communities', 'community', 'friends',
      'albums', 'settings', 'support'
    ]);
    const isCemetery = page === 'words' && !params.cat;
    const shouldShow = socialPages.has(page) || isCemetery;

    if (!shouldShow) {
      if (this._ghostRaf) {
        cancelAnimationFrame(this._ghostRaf);
        this._ghostRaf = null;
      }
      const old = document.getElementById('ltGlobalGhostBg');
      if (old) old.remove();
      document.body.style.backgroundImage = '';
      return;
    }

    // Перекрываем статичный bg.jpg единым тёмным фоном с живыми призраками
    document.body.style.backgroundImage = 'none';
    document.body.style.backgroundColor = '#05060b';

    const root = document.getElementById('appRoot');
    if (root) {
      root.style.position = 'relative';
      root.style.zIndex = '2';
    }

    this._ghostCemeteryMode = isCemetery;
    if (!document.getElementById('ltGlobalGhostBg')) {
      this.startGlobalGhosts();
    }
  },

  startGlobalGhosts() {
    if (this._ghostRaf) cancelAnimationFrame(this._ghostRaf);
    const canvas = document.createElement('canvas');
    canvas.id = 'ltGlobalGhostBg';
    canvas.style.cssText = 'position:fixed; inset:0; width:100vw; height:100vh; z-index:0; pointer-events:none; display:block;';
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    let mx = 0, my = 0, tx = 0, ty = 0;

    const onResize = () => {
      if (!document.getElementById('ltGlobalGhostBg')) {
        window.removeEventListener('resize', onResize);
        window.removeEventListener('mousemove', onMove);
        return;
      }
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    const onMove = (e) => {
      tx = (e.clientX / Math.max(1, w) - 0.5) * 2;
      ty = (e.clientY / Math.max(1, h) - 0.5) * 2;
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMove, { passive: true });

    const palettes = [
      { body: 'rgba(186, 230, 253, 0.22)', glow: 'rgba(56, 189, 248, 0.18)', eye: '#e0f2fe' },
      { body: 'rgba(226, 232, 240, 0.2)', glow: 'rgba(148, 163, 184, 0.16)', eye: '#ffffff' },
      { body: 'rgba(254, 202, 202, 0.2)', glow: 'rgba(239, 68, 68, 0.2)', eye: '#fca5a5' },
      { body: 'rgba(221, 214, 254, 0.2)', glow: 'rgba(139, 92, 246, 0.18)', eye: '#ede9fe' }
    ];

    const ghosts = Array.from({ length: 16 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h * 0.88,
      r: 13 + Math.random() * 18,
      type: i % 4,
      pal: palettes[i % palettes.length],
      vx: (Math.random() - 0.5) * 1.2,
      vy: (Math.random() - 0.5) * 0.8,
      ang: Math.random() * Math.PI * 2,
      turnSpeed: (Math.random() - 0.5) * 0.028,
      wavePh: Math.random() * Math.PI * 2,
      depth: 0.4 + Math.random() * 0.85
    }));

    let t = 0;
    const loop = () => {
      if (!document.getElementById('ltGlobalGhostBg')) {
        window.removeEventListener('resize', onResize);
        window.removeEventListener('mousemove', onMove);
        return;
      }
      t += 0.016;
      mx += (tx - mx) * 0.05;
      my += (ty - my) * 0.05;

      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#040509');
      sky.addColorStop(0.55, '#090c14');
      sky.addColorStop(1, '#040508');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Мягкая луна в углу
      const moonX = w * 0.86 + mx * 6;
      const moonY = h * 0.15 + my * 5;
      const halo = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 150);
      halo.addColorStop(0, 'rgba(226, 232, 240, 0.16)');
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 150, 0, Math.PI * 2);
      ctx.fill();

      // Если мы на карте слов — рисуем надгробия и красный фонарь кладбища
      if (this._ghostCemeteryMode) {
        const stones = [
          { xPct: 0.07, w: 46, h: 95, tilt: -0.06, cross: true },
          { xPct: 0.16, w: 38, h: 72, tilt: 0.05, cross: false },
          { xPct: 0.84, w: 48, h: 102, tilt: 0.04, cross: true },
          { xPct: 0.93, w: 52, h: 112, tilt: -0.04, cross: false }
        ];
        for (const st of stones) {
          ctx.save();
          ctx.translate(st.xPct * w + mx * 12, h * 0.94 + my * 8);
          ctx.rotate(st.tilt);
          ctx.fillStyle = '#090b12';
          ctx.beginPath();
          ctx.roundRect(-st.w / 2, -st.h, st.w, st.h, [st.w / 2, st.w / 2, 0, 0]);
          ctx.fill();
          if (st.cross) {
            ctx.fillRect(-5, -st.h - 28, 10, 32);
            ctx.fillRect(-16, -st.h - 18, 32, 8);
          }
          ctx.restore();
        }
      }

      // Хаотично парящие призраки
      for (const g of ghosts) {
        g.ang += g.turnSpeed + (Math.random() - 0.5) * 0.035;
        g.vx += Math.cos(g.ang) * 0.03;
        g.vy += Math.sin(g.ang) * 0.022;
        const spd = Math.hypot(g.vx, g.vy);
        const maxSpd = 1.2 * g.depth;
        if (spd > maxSpd) {
          g.vx = (g.vx / spd) * maxSpd;
          g.vy = (g.vy / spd) * maxSpd;
        }
        g.x += g.vx;
        g.y += g.vy;
        if (g.x < -50) g.x = w + 50;
        if (g.x > w + 50) g.x = -50;
        if (g.y < -50) g.y = h * 0.88;
        if (g.y > h * 0.92) g.vy -= 0.07;

        const gx = g.x + mx * 20 * g.depth;
        const gy = g.y + Math.sin(t * 2.1 + g.wavePh) * 9 + my * 14 * g.depth;
        const dir = g.vx >= 0 ? 1 : -1;
        const r = g.r;
        const wave = Math.sin(t * 4.8 + g.wavePh) * (r * 0.18);

        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(Math.max(-0.3, Math.min(0.3, g.vx * 0.2)));

        const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 2);
        aura.addColorStop(0, g.pal.glow);
        aura.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, r * 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = g.pal.body;
        ctx.beginPath();
        if (g.type === 1) {
          ctx.arc(0, -r * 0.4, r * 0.72, Math.PI, 0);
          ctx.quadraticCurveTo(r * 0.8, r * 0.6, wave, r * 1.65);
          ctx.quadraticCurveTo(-r * 0.8, r * 0.6, -r * 0.72, -r * 0.4);
        } else if (g.type === 2) {
          ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2);
          ctx.moveTo(-r * 0.35, r * 0.55);
          ctx.quadraticCurveTo(wave, r * 1.35, r * 0.35, r * 0.55);
        } else {
          ctx.arc(0, -r * 0.2, r * 0.85, Math.PI, 0);
          if (g.type === 3) {
            ctx.lineTo(r * 0.95, -r * 0.85);
            ctx.lineTo(r * 0.55, -r * 0.55);
          }
          ctx.lineTo(r * 0.88, r * 0.85);
          ctx.quadraticCurveTo(r * 0.45, r * 0.55 + wave, 0, r * 0.88 - wave);
          ctx.quadraticCurveTo(-r * 0.45, r * 0.55 + wave, -r * 0.88, r * 0.85);
          if (g.type === 3) {
            ctx.lineTo(-r * 0.55, -r * 0.55);
            ctx.lineTo(-r * 0.95, -r * 0.85);
          }
        }
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = g.pal.eye;
        const eyeX = dir * r * 0.22;
        ctx.beginPath();
        ctx.arc(eyeX - r * 0.22, -r * 0.22, Math.max(1.5, r * 0.11), 0, Math.PI * 2);
        ctx.arc(eyeX + r * 0.22, -r * 0.22, Math.max(1.5, r * 0.11), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Низовой туман
      const fog = ctx.createLinearGradient(0, h * 0.8, 0, h);
      fog.addColorStop(0, 'rgba(15, 23, 42, 0)');
      fog.addColorStop(0.65, 'rgba(30, 41, 59, 0.28)');
      fog.addColorStop(1, 'rgba(4, 5, 8, 0.9)');
      ctx.fillStyle = fog;
      ctx.fillRect(0, h * 0.8, w, h * 0.2);

      this._ghostRaf = requestAnimationFrame(loop);
    };

    this._ghostRaf = requestAnimationFrame(loop);
  },

    if (page === 'home' && window.HomePage) {
      HomePage.render(root);
      HomePage.checkDailyBonus();
      return;
    }
    if ((page === 'courses' || page === 'course') && window.HomePage) {
      const targetLang = params.lang || AppState.selectedLang || 'ko';
      AppState.selectedLang = targetLang;
      return HomePage.renderCourseHub(root, targetLang);
    }
    if (page === 'rating' && window.RatingPage) return RatingPage.render(root);
    if (page === 'support' && window.SupportPage) return SupportPage.render(root, params);
    if (page === 'profile' && window.ProfilePage) return ProfilePage.render(root, params);
    if (page === 'friends' && window.FriendsPage) return FriendsPage.render(root, params);
    if (page === 'albums' && window.AlbumsPage) return AlbumsPage.render(root, params);
    if (page === 'communities' && window.CommunitiesPage) return CommunitiesPage.renderHub(root);
    if (page === 'community' && window.CommunitiesPage) return CommunitiesPage.renderCommunity(root, params.id);
    if (page === 'messages' && window.MessagesPage) return MessagesPage.render(root, params);
    if (page === 'settings' && window.SettingsPage) return SettingsPage.render(root, params);
    if (page === 'words' && window.WordsPage) return WordsPage.render(root, params);
    if (page === 'dictionary' && window.DictionaryPage) return DictionaryPage.render(root, params);
    if (page === 'grammar' && window.GrammarPage) return GrammarPage.render(root, params);
    if (page === 'hanja' && window.HanjaPage) return HanjaPage.render(root);
    if (page === 'voice' && window.VoicePage) return VoicePage.render(root, params);
    if (page === 'games' && window.GamesPage) return GamesPage.render(root, params);
    if (page === 'media' && window.HomePage) return HomePage.renderMediaHub(root);
    root.innerHTML =
      '<div class="lt-glass-modal" style="max-width:560px; margin:20px auto;">' +
        '<h2 style="margin-bottom:10px;">Раздел «' + page + '» готов к подключению</h2>' +
        '<p class="lt-muted-text">Базовый облачный каркас уже работает! Следующим шагом подключим этот модуль.</p>' +
        '<button class="lt-btn-primary" onclick="Router.go(\'home\')">На главную витрину</button>' +
      '</div>';
  }
};

window.addEventListener('DOMContentLoaded', () => {
  const saved = sessionStorage.getItem('lt_saved_route');
  let targetPage = 'home';
  let targetParams = {};

  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      targetPage = parsed.page || 'home';
      targetParams = parsed.params || {};
    } catch (e) {}
  }

  // Главную страницу рисуем сразу
  if (targetPage === 'home') {
    Router.go('home', targetParams);
    return;
  }

  // Запоминаем целевой маршрут для Firebase
  Router.currentRoute = { page: targetPage, params: targetParams };
  Router.historyStack = [{ page: targetPage, params: targetParams }];
  Router.historyIndex = 0;
  if (typeof Router.updateNavButtons === 'function') {
    Router.updateNavButtons();
  }

  const root = document.getElementById('appRoot');
  const cacheKey = 'lt_html_cache_' + targetPage + '_' + JSON.stringify(targetParams);
  const cachedHtml = sessionStorage.getItem(cacheKey);

  if (root) {
    if (cachedHtml) {
      // МГНОВЕННО восстанавливаем картинку страницы без чёрного экрана!
      root.innerHTML = cachedHtml;
    } else {
      // Если открыли впервые и кэша ещё нет — показываем плавную загрузку
      root.innerHTML = '<div style="display:flex; justify-content:center; align-items:center; min-height:50vh; color:#888; font-size:15px;">Загрузка...</div>';
    }

        // Фоново сохраняем актуальный HTML страницы, когда Firebase её догрузит
    const observer = new MutationObserver(() => {
      const html = root.innerHTML;
      if (html && !html.includes('Загрузка') && !html.includes('Войдите в аккаунт') && html.length > 200) {
        try {
          sessionStorage.setItem(cacheKey, html);
        } catch (e) {}
      }
    });
    observer.observe(root, { childList: true, subtree: true });
  }
});


