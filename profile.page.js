/* === ГЛАВНАЯ СТРАНИЦА ПРОФИЛЯ (profile.page.js) === */
window.ProfilePage = {
  viewingUid: null,
  cachedUsersMap: {},
  mobileTab: 'wall',

  async render(root, params = {}) {
    if (!AppState.user && !params.uid) {
      root.innerHTML =
        '<div class="lt-glass-modal" style="max-width:440px; margin:30px auto; text-align:center;">' +
          '<h3 style="margin-bottom:10px;">Войдите в аккаунт</h3>' +
          '<p class="lt-muted-text">Чтобы открыть свой профиль, стену и список друзей, выполните вход.</p>' +
          '<button class="lt-btn-primary" onclick="AuthUI.open()">Войти / Регистрация</button>' +
        '</div>';
      return;
    }

    const targetUid = params.uid || AppState.user.uid;
    this.viewingUid = targetUid;
    const isOwner = AppState.user && AppState.user.uid === targetUid;

    root.innerHTML = '<div style="text-align:center; padding:40px; color:#9ca3af;">Загрузка профиля...</div>';
    
    try {
      let prof = isOwner ? AppState.profile : null;
      if (!prof) {
        const snap = await window.fbDb.collection('users').doc(targetUid).get();
        if (!snap.exists) {
          root.innerHTML = '<div class="lt-form-msg" style="text-align:center;">Профиль не найден.</div>';
          return;
        }
        prof = snap.data();
      }

      if (isOwner) {
        await window.CloudAuth.preloadUserImages(targetUid);
        prof = AppState.profile || prof;
      }

      // Добавляем обработчики кликов после рендера
      this.setupProfileClickHandlers();

      const [postsSnap, usersSnap] = await Promise.all([
        window.fbDb.collection('posts').where('authorUid', '==', targetUid).get(),
        window.fbDb.collection('users').limit(30).get()
      ]);

      const posts = [];
      postsSnap.forEach(d => posts.push({ id: d.id, ...d.data() }));
      posts.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));

      const allUsers = [];
      this.cachedUsersMap = {};
      usersSnap.forEach(d => {
        const u = d.data();
        allUsers.push(u);
        this.cachedUsersMap[u.uid] = u;
      });

      const sortedByXp = [...allUsers].sort((a, b) => (b.xp || 0) - (a.xp || 0));
      const rankPos = Math.max(1, sortedByXp.findIndex(u => u.uid === targetUid) + 1);

      const myFriends = prof && prof.friends || [];
      const outgoingReqs = prof && prof.outgoingRequests || [];
      const incomingReqs = prof && prof.friendRequests || [];
      const myUid = AppState.user ? AppState.user.uid : '';
      const excludeSugg = new Set([targetUid, myUid, ...myFriends, ...outgoingReqs, ...incomingReqs]);
      const suggested = allUsers.filter(u => !excludeSugg.has(u.uid)).slice(0, 4);
      const priv = prof && prof.privacy || { showBirthday: true, showCity: true, showEmail: true, allowComments: true };

      const avatarHtml = (prof && prof.avatarUrl)
        ? '<img src="' + prof.avatarUrl + '" style="width:100%; height:100%; object-fit:cover; cursor:pointer;" onclick="ProfilePage.openAvatarCropModal()" />'
        : '<div style="width:100%; height:100%; display:flex; align-items:center; justify-content:center; font-size:2.4rem; font-weight:800; color:#fff; background:#181a22; cursor:pointer;" onclick="ProfilePage.openAvatarCropModal()">' + (prof && prof.nick || 'U').charAt(0).toUpperCase() + '</div>';

      const coverStyle = (prof && prof.coverUrl)
        ? 'background-image:url(\'' + prof.coverUrl + '\'); background-size:cover; background-position:center;'
        : 'background: linear-gradient(120deg, #1a1216 0%, #3b0d11 50%, #11131a 100%);';

      const postsHtml = posts.length
        ? posts.map(p => this.renderPostCard(p, isOwner, priv)).join('')
        : '<div class="lt-prof-box" style="text-align:center; color:#9ca3af; font-size:0.86rem;">На стене пока нет записей.</div>';

      const suggestedHtml = suggested.length
        ? suggested.map(u =>
            '<div style="display:flex; align-items:center; justify-content:space-between; padding:7px 0; border-bottom:1px solid rgba(255,255,255,0.06);">' +
              '<div style="display:flex; align-items:center; gap:9px; cursor:pointer;" onclick="Router.go(\'profile\', { uid: \'' + u.uid + '\' })">' +
                '<div style="width:28px; height:28px; background:#1f222d; border:1px solid rgba(255,255,255,0.14); display:flex; align-items:center; justify-content:center; font-weight:800; font-size:0.78rem;">' + (u.nick || 'U').charAt(0).toUpperCase() + '</div>' +
                '<div>' +
                  '<div style="font-size:0.82rem; font-weight:700; color:#fff;">' + (u.nick || 'Ученик') + '</div>' +
                  '<div style="font-size:0.7rem; color:#9ca3af;">' + (u.xp || 0) + ' душ 👻</div>' +
                '</div>' +
              '</div>' +
              (isOwner ? '<button class="lt-icon-btn" style="padding:3px 8px; font-size:0.75rem;" title="Добавить в друзья" onclick="ProfilePage.addFriend(\'' + u.uid + '\')">+</button>' : '') +
            '</div>'
          ).join('')
        : '<div style="font-size:0.78rem; color:#9ca3af;">Новых рекомендаций пока нет</div>';

      root.innerHTML =
        '<div class="lt-prof-wrap">' +
        /* Модальное окно кадрирования аватара */
        '<div id="avatarCropModal" class="lt-avatar-crop-modal" style="display:none;">' +
          '<div class="lt-avatar-crop-overlay" onclick="ProfilePage.closeAvatarCropModal()"></div>' +
          '<div class="lt-avatar-crop-container">' +
            '<div class="lt-avatar-crop-header">' +
              '<h3>Обновить аватар</h3>' +
              '<button class="lt-close-btn" onclick="ProfilePage.closeAvatarCropModal()">✕</button>' +
            '</div>' +
            '<div class="lt-avatar-crop-preview">' +
              '<div class="lt-avatar-crop-circle"></div>' +
              '<img id="avatarCropImage" src="" alt="" style="display:none;" />' +
              '<div class="lt-avatar-crop-controls">' +
                '<input type="range" id="avatarCropZoom" min="1" max="3" step="0.1" value="1" />' +
                '<div class="lt-avatar-crop-buttons">' +
                  '<button class="lt-btn-secondary" onclick="ProfilePage.closeAvatarCropModal()">Отмена</button>' +
                  '<button class="lt-btn-primary" onclick="ProfilePage.saveAvatarCrop()">Сохранить</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
          /* ШАПКА ПРОФИЛЯ */
          '<div class="lt-prof-header-card">' +
            '<div class="lt-prof-cover" style="' + coverStyle + '">' +
              (isOwner ? '<label for="coverInput" class="lt-cover-edit-btn">📷 Обложка</label><input type="file" id="coverInput" accept="image/*" style="display: none;" onchange="ProfilePage.handleCoverUpload(this)" />' : '') +
            '</div>' +
                 '<div class="lt-prof-bar">' +
        '<div class="lt-prof-avatar-box">' +
          avatarHtml +
                   (isOwner ? '<div class="lt-avatar-sliding-drawer" onclick="event.stopPropagation()">' +
            '<button type="button" class="lt-drawer-btn" onclick="ProfilePage.openAvatarCropper()">Обновить</button>' +
            '<button type="button" class="lt-drawer-btn" onclick="ProfilePage.openAvatarViewer()">Открыть</button>' +
          '</div>' : '') +
              '</div>' +
                   '<div class="lt-prof-stats" style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">' +
          '<div class="lt-stat-card" style="padding:8px 14px; background:rgba(15,17,24,0.85); border:1px solid rgba(255,255,255,0.08); text-align:center; min-width:74px;">' +
            '<div style="font-size:1.05rem; font-weight:900; color:#f8fafc;">' + posts.length + '</div>' +
            '<div style="font-size:0.68rem; text-transform:uppercase; letter-spacing:0.6px; color:#94a3b8; margin-top:2px;">Записей</div>' +
          '</div>' +
          '<div class="lt-stat-card is-link" onclick="Router.go(\'friends\', { tab: \'friends\', uid: \'' + targetUid + '\' })" style="padding:8px 14px; background:rgba(15,17,24,0.85); border:1px solid rgba(255,255,255,0.08); text-align:center; min-width:74px;">' +
            '<div style="font-size:1.05rem; font-weight:900; color:#f8fafc;">' + myFriends.length + '</div>' +
            '<div style="font-size:0.68rem; text-transform:uppercase; letter-spacing:0.6px; color:#94a3b8; margin-top:2px;">Друзей</div>' +
          '</div>' +
          '<div class="lt-stat-card is-link" onclick="Router.go(\'rating\')" style="padding:8px 14px; background:rgba(15,17,24,0.85); border:1px solid rgba(220,38,38,0.35); text-align:center; min-width:74px;">' +
            '<div style="font-size:1.05rem; font-weight:900; color:#f87171;">#' + rankPos + '</div>' +
            '<div style="font-size:0.68rem; text-transform:uppercase; letter-spacing:0.6px; color:#94a3b8; margin-top:2px;">Рейтинг</div>' +
          '</div>' +
          '<div class="lt-stat-card" style="padding:8px 14px; background:rgba(15,17,24,0.85); border:1px solid rgba(255,255,255,0.08); text-align:center; min-width:74px;">' +
            '<div style="font-size:1.05rem; font-weight:900; color:#fbbf24;">' + (prof && prof.streakDays || 1) + ' дн.</div>' +
            '<div style="font-size:0.68rem; text-transform:uppercase; letter-spacing:0.6px; color:#94a3b8; margin-top:2px;">Серия</div>' +
          '</div>' +
          '<div class="lt-stat-card is-link" onclick="ProfilePage.openLearnedModal(\'' + targetUid + '\', ' + isOwner + ')" style="padding:8px 14px; background:rgba(15,17,24,0.85); border:1px solid rgba(255,255,255,0.08); text-align:center; min-width:74px;">' +
            '<div style="font-size:1.05rem; font-weight:900; color:#34d399;">' + Math.max(Number(prof && prof.learnedCount || 0), Array.isArray(prof && prof.learnedWords) ? prof.learnedWords.length : 0) + '</div>' +
            '<div style="font-size:0.68rem; text-transform:uppercase; letter-spacing:0.6px; color:#94a3b8; margin-top:2px;">Слов</div>' +
          '</div>' +
        '</div>' +
                  '<div class="lt-prof-actions" style="display:flex; align-items:center; gap:8px;">' +
          (!isOwner && AppState.user ? this.renderFriendActionBtn(targetUid) : '') +
          ((!isOwner && priv.allowMessages !== false)
            ? '<button class="lt-btn-primary" style="padding:6px 14px; font-size:0.8rem; border-radius:0;" onclick="Router.go(\'messages\', { uid: \'' + targetUid + '\' })">Написать сообщение</button>'
            : '') +
          (isOwner
            ? '<button class="lt-arrow-toggle" style="padding:6px 12px; border-radius:0;" onclick="ProfilePage.openSectionsMenu(this)">Разделы <span class="lt-arr"></span></button>'
            : '') +
        '</div>' +
            '</div>' +
          '</div>' +

          /* ВКЛАДКИ ДЛЯ МОБИЛЬНЫХ (на десктопе скрыты) */
          '<div id="ltProfTabs">' +
            '<button type="button" data-tab="wall" class="' + (this.mobileTab === 'wall' ? 'is-active' : '') + '" onclick="ProfilePage.setMobileTab(\'wall\')">Стена</button>' +
            '<button type="button" data-tab="info" class="' + (this.mobileTab === 'info' ? 'is-active' : '') + '" onclick="ProfilePage.setMobileTab(\'info\')">Прогресс и инфо</button>' +
            '<button type="button" data-tab="social" class="' + (this.mobileTab === 'social' ? 'is-active' : '') + '" onclick="ProfilePage.setMobileTab(\'social\')">Друзья и клубы</button>' +
          '</div>' +

          /* ТРЁХКОЛОНОЧНАЯ СЕТКА */
          '<div class="lt-prof-grid" data-mtab="' + (this.mobileTab || 'wall') + '">' +
            /* ЛЕВАЯ КОЛОНКА */
            '<div class="lt-prof-col lt-prof-col-info">' +
              '<div class="lt-prof-box">' +
                '<div style="font-size:1.15rem; font-weight:800; color:#fff;">' + (prof && prof.nick || 'Ученик') + (prof && prof.isAdmin ? ' <span style="color:#f87171; font-size:0.72rem;">[МОДЕРАТОР]</span>' : '') + '</div>' +
                '<div style="font-size:0.78rem; color:#9ca3af; margin-bottom:10px;">' + (prof && prof.handle || '@user') + '</div>' +
                '<div style="border-left:2px solid #dc2626; padding-left:9px; font-size:0.82rem; color:#e5e7eb; margin-bottom:12px;">' + (prof && prof.status || 'Изучаю корейский и английский каждый день') + '</div>' +
                '<div style="font-size:0.76rem; color:#9ca3af; line-height:1.65;">' +
                  '<div>Адрес страницы: <span style="color:#d1d5db;">' + (prof && prof.handle || '@user') + '</span></div>' +
                  ((isOwner || priv.showBirthday !== false) ? '<div>Дата рождения: <span style="color:#d1d5db;">' + (prof && prof.birthday || 'не указана') + '</span></div>' : '') +
                  ((isOwner || priv.showCity !== false) ? '<div>Город проживания: <span style="color:#d1d5db;">' + (prof && prof.city || 'не указан') + '</span></div>' : '') +
                  ((isOwner || priv.showEmail !== false) ? '<div>Почта: <span style="color:#d1d5db;">' + (prof && prof.email || '') + '</span></div>' : '') +
                '</div>' +
              '</div>' +

                      (() => {
            const learnedArr = Array.isArray(prof && prof.learnedWords) ? prof.learnedWords : [];
            const koAll = (window.WordsDataBase?.words?.ko || []);
            const enAll = (window.WordsDataBase?.words?.en || []);
            const koDone = koAll.filter(w => learnedArr.includes(w.id)).length;
            const enDone = enAll.filter(w => learnedArr.includes(w.id)).length;
            const koPct = koAll.length ? Math.min(100, Math.round((koDone / koAll.length) * 100)) : 0;
            const enPct = enAll.length ? Math.min(100, Math.round((enDone / enAll.length) * 100)) : 0;
            const xpVal = Number(prof && prof.xp || 0);
            const totalLearned = Math.max(Number(prof && prof.learnedCount || 0), learnedArr.length);

            return '<div class="lt-prof-box">' +
              '<div class="lt-box-title"><span>Освоение курсов</span><span style="font-size:0.72rem; color:#f87171;">' + xpVal + ' душ ⚡</span></div>' +
              '<div style="margin-bottom:12px;">' +
                '<div style="display:flex; justify-content:space-between; font-size:0.78rem; margin-bottom:5px;">' +
                  '<span style="color:#e5e7eb; font-weight:700;">KR Корейский</span>' +
                  '<span style="color:#94a3b8; font-weight:700;">' + koDone + '/' + (koAll.length || 0) + ' • <strong style="color:#f87171;">' + koPct + '%</strong></span>' +
                '</div>' +
                '<div style="width:100%; height:6px; background:rgba(255,255,255,0.06); overflow:hidden;">' +
                  '<div style="width:' + koPct + '%; height:100%; background:linear-gradient(90deg, #991b1b, #ef4444); box-shadow:0 0 8px rgba(239,68,68,0.5);"></div>' +
                '</div>' +
              '</div>' +
              '<div style="margin-bottom:14px;">' +
                '<div style="display:flex; justify-content:space-between; font-size:0.78rem; margin-bottom:5px;">' +
                  '<span style="color:#e5e7eb; font-weight:700;">GB Английский</span>' +
                  '<span style="color:#94a3b8; font-weight:700;">' + enDone + '/' + (enAll.length || 0) + ' • <strong style="color:#38bdf8;">' + enPct + '%</strong></span>' +
                '</div>' +
                '<div style="width:100%; height:6px; background:rgba(255,255,255,0.06); overflow:hidden;">' +
                  '<div style="width:' + enPct + '%; height:100%; background:linear-gradient(90deg, #1d4ed8, #38bdf8); box-shadow:0 0 8px rgba(56,189,248,0.5);"></div>' +
                '</div>' +
              '</div>' +
              '<div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:6px; padding-top:10px; border-top:1px solid rgba(255,255,255,0.07); text-align:center;">' +
                '<div style="padding:6px 4px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.06);">' +
                  '<div style="font-size:0.86rem; font-weight:800; color:#f8fafc;">' + totalLearned + '</div>' +
                  '<div style="font-size:0.65rem; color:#94a3b8; text-transform:uppercase;">Изучено</div>' +
                '</div>' +
                '<div style="padding:6px 4px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.06);">' +
                  '<div style="font-size:0.86rem; font-weight:800; color:#fbbf24;">' + (prof && prof.streakDays || 1) + ' дн.</div>' +
                  '<div style="font-size:0.65rem; color:#94a3b8; text-transform:uppercase;">Ударно</div>' +
                '</div>' +
                '<div style="padding:6px 4px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.06);">' +
                  '<div style="font-size:0.86rem; font-weight:800; color:#f87171;">' + xpVal + '</div>' +
                  '<div style="font-size:0.65rem; color:#94a3b8; text-transform:uppercase;">Душ ⚡</div>' +
                '</div>' +
              '</div>' +
            '</div>';
          })() +

'<div class="lt-prof-box">' +
                '<div class="lt-box-title is-link" onclick="Router.go(\'friends\', { tab: \'friends\', uid: \'' + targetUid + '\' })"><span>Друзья</span><span style="color:#9ca3af;">(' + myFriends.length + ')</span></div>' +
                (myFriends.length
                  ? '<div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px;">' +
                      myFriends.slice(0, 6).map(fUid => {
                        const fu = this.cachedUsersMap[fUid];
                        if (!fu) return '';
                        return '<div style="text-align:center; cursor:pointer;" onclick="Router.go(\'profile\', { uid: \'' + fUid + '\' })">' +
                          '<div style="width:44px; height:44px; margin:0 auto 4px; background:#1f222d; border:1px solid rgba(255,255,255,0.14); display:flex; align-items:center; justify-content:center; font-weight:800; overflow:hidden;">' +
                            (fu.avatarUrl ? '<img src="' + fu.avatarUrl + '" style="width:100%; height:100%; object-fit:cover;" />' : (fu.nick || 'U').charAt(0).toUpperCase()) +
                          '</div>' +
                          '<div style="font-size:0.72rem; color:#e5e7eb; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + (fu.nick || 'Друг') + '</div>' +
                        '</div>';
                      }).join('') +
                    '</div>'
                  : '<div style="font-size:0.78rem; color:#9ca3af;">Список друзей пока пуст</div>') +
              '</div>' +

'<div class="lt-prof-box">' +
                '<div class="lt-box-title is-link" onclick="Router.go(\'albums\', { uid: \'' + targetUid + '\' })"><span>Альбомы</span><span style="color:#9ca3af;">→</span></div>' +
                '<div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:6px;">' +
                  '<div class="lt-album-mini" style="' + (prof && prof.avatarUrl ? 'background-image:linear-gradient(transparent, rgba(0,0,0,0.82)), url(\'' + prof.avatarUrl + '\'); background-size:cover; background-position:center; align-items:flex-end;' : '') + '" onclick="Router.go(\'albums\', { uid: \'' + targetUid + '\', album: \'avatars\' })">Фото профиля</div>' +
                  '<div class="lt-album-mini" style="' + (prof && prof.coverUrl ? 'background-image:linear-gradient(transparent, rgba(0,0,0,0.82)), url(\'' + prof.coverUrl + '\'); background-size:cover; background-position:center; align-items:flex-end;' : '') + '" onclick="Router.go(\'albums\', { uid: \'' + targetUid + '\', album: \'covers\' })">Обложки</div>' +
                  '<div class="lt-album-mini" style="' + ((posts.find(p => p.imageUrl) || {}).imageUrl ? 'background-image:linear-gradient(transparent, rgba(0,0,0,0.82)), url(\'' + posts.find(p => p.imageUrl).imageUrl + '\'); background-size:cover; background-position:center; align-items:flex-end;' : '') + '" onclick="Router.go(\'albums\', { uid: \'' + targetUid + '\', album: \'wall\' })">Фото со стены</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            /* ЦЕНТРАЛЬНАЯ КОЛОНКА (СТЕНА) */
            '<div class="lt-prof-col lt-prof-col-wall">' +
              (isOwner ?
                '<div class="lt-prof-box">' +
                  '<textarea id="newPostText" class="lt-post-textarea" placeholder="Поделитесь прогрессом, новой фразой или заметкой..."></textarea>' +
                  '<div id="postWordAttachBox" style="display:none; margin-bottom:8px; padding:7px 10px; background:rgba(220,38,38,0.14); border-left:2px solid #dc2626; font-size:0.8rem;"></div>' +
                  '<div style="display:flex; justify-content:flex-end; gap:6px; align-items:center;">' +
                    '<button class="lt-btn-primary" style="padding:7px 14px; font-size:0.8rem;" onclick="ProfilePage.publishPost()">Добавить запись на стену</button>' +
                    '<button class="lt-arrow-toggle" style="padding:7px 10px;" title="Прикрепить" onclick="ProfilePage.openAttachMenu(this)"><span class="lt-arr">▾</span></button>' +
                  '</div>' +
                '</div>' : '') +
              '<div style="display:flex; flex-direction:column; gap:10px;">' + postsHtml + '</div>' +
            '</div>' +

            /* ПРАВАЯ КОЛОНКА */
            '<div class="lt-prof-col lt-prof-col-social">' +
              '<div class="lt-prof-box">' +
                '<div class="lt-box-title is-link" onclick="Router.go(\'friends\', { tab: \'suggested\' })"><span>Возможные друзья</span><span style="color:#9ca3af;">Все</span></div>' +
                suggestedHtml +
              '</div>' +

                      '<div class="lt-prof-box">' +
          '<div class="lt-box-title is-link" onclick="Router.go(\'communities\')"><span>Сообщества по интересам</span><span style="font-size:0.72rem; color:#ff3b5c;">Все &rarr;</span></div>' +
          '<div id="ltProfileClubsBox" style="display:flex; flex-direction:column; gap:7px; font-size:0.8rem;">' +
            '<div style="color:#6b7280;">Загрузка клубов...</div>' +
          '</div>' +
        '</div>' +
            '</div>' +
          '</div>' +
               '</div>';
      if (window.CommunitiesPage) CommunitiesPage.loadProfileWidget('ltProfileClubsBox');
    } catch (e) {
      root.innerHTML = '<div class="lt-form-msg" style="text-align:center;">Ошибка загрузки профиля: ' + e.message + '</div>';
    }
  },

  setMobileTab(tab) {
    this.mobileTab = tab;
    const grid = document.querySelector('.lt-prof-grid');
    if (grid) grid.setAttribute('data-mtab', tab);
    document.querySelectorAll('#ltProfTabs button').forEach(b => {
      b.classList.toggle('is-active', b.getAttribute('data-tab') === tab);
    });
  },

  renderPostCard(p, isOwner, priv) {
    const canManage = isOwner || AppState.isAdmin;
    const likes = p.likes || [];
    const comments = p.comments || [];
    const isLiked = AppState.user && likes.includes(AppState.user.uid);
    const allowComments = priv.allowComments !== false;
    const dateStr = p.createdAtMs
      ? new Date(p.createdAtMs).toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
      : 'Сегодня';

    const likersListHtml = likes.length
      ? likes.map(uid => {
          const u = this.cachedUsersMap[uid];
          const name = u ? u.nick : 'Ученик';
          return '<div class="lt-popover-user" onclick="Router.go(\'profile\', { uid: \'' + uid + '\' })">' + name + '</div>';
        }).join('')
      : '<div style="font-size:0.74rem; color:#9ca3af;">Пока никто не оценил</div>';

    const commentsHtml = comments.map((c, idx) => {
      const cLikes = c.likes || [];
      const cLiked = AppState.user && cLikes.includes(AppState.user.uid);
      const canDelComment = isOwner || AppState.isAdmin || (AppState.user && AppState.user.uid === c.uid);
      return (
        '<div class="lt-comment-item">' +
          '<div style="display:flex; justify-content:space-between; align-items:center;">' +
            '<strong style="font-size:0.78rem; color:#fff; cursor:pointer;" onclick="Router.go(\'profile\', { uid: \'' + c.uid + '\' })">' + (c.nick || 'Ученик') + '</strong>' +
            '<div style="display:flex; gap:8px; align-items:center;">' +
              '<button class="lt-mini-action" style="color:' + (cLiked ? '#ef4444' : '#9ca3af') + ';" onclick="ProfilePage.toggleCommentLike(\'' + p.id + '\', ' + idx + ')">♡ ' + cLikes.length + '</button>' +
              '<button class="lt-mini-action" title="Пожаловаться" onclick="alert(\'Жалоба отправлена модератору trenazer.support@gmail.com\')">!</button>' +
              (canDelComment ? '<button class="lt-mini-action" title="Удалить" onclick="ProfilePage.deleteComment(\'' + p.id + '\', ' + idx + ')">✕</button>' : '') +
            '</div>' +
          '</div>' +
          '<div style="font-size:0.8rem; color:#e5e7eb; margin-top:3px;">' + c.text + '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="lt-prof-box" id="postCard_' + p.id + '">' +
             '<div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:10px;">' +
        '<div style="display:flex; align-items:center; gap:9px; cursor:pointer;" onclick="Router.go(\'profile\', { uid: \'' + (p.authorUid || p.uid || '') + '\' })">' +
          '<div style="width:32px; height:32px; background:#1f222d; border:1px solid rgba(255,255,255,0.14); display:flex; align-items:center; justify-content:center; font-weight:800;">' + (p.authorNick || 'U').charAt(0).toUpperCase() + '</div>' +
          '<div>' +
            '<div style="font-size:0.85rem; font-weight:700; color:#fff;">' + (p.authorNick || 'Ученик') + '</div>' +
            '<div style="font-size:0.7rem; color:#9ca3af;">' + dateStr + '</div>' +
          '</div>' +
        '</div>' +
        '<button class="lt-arrow-toggle" style="padding:2px 8px;" onclick="ProfilePage.openPostMenu(this, \'' + p.id + '\', ' + canManage + ')"><span class="lt-arr">▾</span></button>' +
      '</div>' +

        '<div id="postText_' + p.id + '" style="font-size:0.88rem; color:#f3f4f6; line-height:1.45; margin-bottom:10px; white-space:pre-wrap;">' + (p.text || '') + '</div>' +
        (p.wordNote ? '<div style="border-left:2px solid #dc2626; padding:5px 10px; background:rgba(220,38,38,0.1); font-size:0.82rem; color:#fca5a5; margin-bottom:10px;">' + p.wordNote + '</div>' : '') +
        (p.imageUrl ? '<div style="margin-bottom:10px;"><img src="' + p.imageUrl + '" style="max-width:100%; max-height:360px; border:1px solid rgba(255,255,255,0.12);" /></div>' : '') +
        '<div style="display:flex; justify-content:flex-end; gap:16px; border-top:1px solid rgba(255,255,255,0.06); padding-top:8px; position:relative;">' +
          '<div class="lt-like-hover-wrap">' +
            '<button class="lt-link-btn" style="text-decoration:none; color:' + (isLiked ? '#ef4444' : '#9ca3af') + '; font-weight:700;" onclick="ProfilePage.toggleLike(\'' + p.id + '\')">♡ ' + likes.length + '</button>' +
            '<div class="lt-glass-popover">' +
              '<div style="font-size:0.7rem; color:#f87171; font-weight:700; margin-bottom:4px;">Оценили запись:</div>' +
              likersListHtml +
            '</div>' +
          '</div>' +

          '<button class="lt-link-btn" style="text-decoration:none; color:#9ca3af; font-weight:700;" onclick="ProfilePage.toggleCommentsDrawer(\'' + p.id + '\')">💬 ' + comments.length + '</button>' +
        '</div>' +

        '<div id="commentsDrawer_' + p.id + '" style="display:none; margin-top:10px; padding-top:10px; border-top:1px solid rgba(255,255,255,0.08);">' +
          '<div style="display:flex; flex-direction:column; gap:6px; margin-bottom:10px;">' +
            (commentsHtml || '<div style="font-size:0.76rem; color:#9ca3af;">Комментариев пока нет.</div>') +
          '</div>' +
          (allowComments
            ? '<textarea id="commentInp_' + p.id + '" class="lt-post-textarea" style="min-height:54px; margin-bottom:6px;" placeholder="Написать комментарий..."></textarea>' +
              '<div style="display:flex; justify-content:flex-end; gap:6px;">' +
                '<button class="lt-btn-primary" style="padding:5px 12px; font-size:0.76rem;" onclick="ProfilePage.addComment(\'' + p.id + '\')">Добавить комментарий</button>' +
                '<button class="lt-arrow-toggle" style="padding:5px 9px;" onclick="ProfilePage.openAttachMenu(this)"><span class="lt-arr">▾</span></button>' +
              '</div>'
            : '<div style="font-size:0.75rem; color:#9ca3af;">Владелец страницы ограничил комментирование.</div>') +
        '</div>' +
      '</div>'
    );
  },

  toggleCommentsDrawer(postId) {
    const el = document.getElementById('commentsDrawer_' + postId);
    if (el) el.style.display = el.style.display === 'none' ? 'block' : 'none';
  },

  async addComment(postId) {
    if (!AppState.user) return AuthUI.open();
    const inp = document.getElementById('commentInp_' + postId);
    const text = (inp.value || '').trim();
    if (!text) return;

    const ref = window.fbDb.collection('posts').doc(postId);
    const snap = await ref.get();
    if (!snap.exists) return;
    const comments = snap.data().comments || [];
    comments.push({
      uid: AppState.user.uid,
      nick: (AppState.profile && AppState.profile.nick) || 'Ученик',
      text: text,
      likes: [],
      createdAtMs: Date.now()
    });
    await ref.update({ comments });
    await Router.renderCurrent();
    const drawer = document.getElementById('commentsDrawer_' + postId);
    if (drawer) drawer.style.display = 'block';
  },

  async toggleCommentLike(postId, idx) {
    if (!AppState.user) return AuthUI.open();
    const ref = window.fbDb.collection('posts').doc(postId);
    const snap = await ref.get();
    if (!snap.exists) return;
    const comments = snap.data().comments || [];
    if (!comments[idx]) return;
    const likes = comments[idx].likes || [];
    const uid = AppState.user.uid;
    comments[idx].likes = likes.includes(uid) ? likes.filter(id => id !== uid) : [...likes, uid];
    await ref.update({ comments });
    await Router.renderCurrent();
    const drawer = document.getElementById('commentsDrawer_' + postId);
    if (drawer) drawer.style.display = 'block';
  },

  async deleteComment(postId, idx) {
    const ref = window.fbDb.collection('posts').doc(postId);
    const snap = await ref.get();
    if (!snap.exists) return;
    const comments = snap.data().comments || [];
    comments.splice(idx, 1);
    await ref.update({ comments });
    await Router.renderCurrent();
    const drawer = document.getElementById('commentsDrawer_' + postId);
    if (drawer) drawer.style.display = 'block';
  },

   openPostMenu(btn, postId, canManage) {
    const items = [
      {
        title: 'Поделиться',
        sub: 'Отправить другу или в диалог',
        onClick: () => {
          const friends = (AppState.profile && AppState.profile.friends) || [];
          const listHtml = friends.length
            ? friends.map(uid => {
                const u = this.cachedUsersMap[uid];
                return '<div class="lt-glass-drop-item" style="border:1px solid rgba(255,255,255,0.1); margin-bottom:6px;" onclick="GlassUI.closeModal()">' +
                  '<span class="lt-glass-drop-title">' + (u ? u.nick : 'Друг') + '</span>' +
                  '<span class="lt-glass-drop-sub">Отправить запись в личные сообщения</span>' +
                '</div>';
              }).join('')
            : '<p class="lt-muted-text">У вас пока нет добавленных друзей. Добавьте участников из блока «Возможные друзья» справа, чтобы делиться с ними записями.</p>';
          GlassUI.openModal('Поделиться записью', listHtml, '<button class="lt-btn-secondary" onclick="GlassUI.closeModal()">Закрыть</button>');
        }
      }
    ];

    if (canManage) {
      items.unshift({
        title: 'Редактировать запись',
        onClick: () => this.startInlineEdit(postId)
      });
      items.push({
        title: 'Удалить запись',
        danger: true,
        onClick: () => this.deletePost(postId)
      });
    }
    GlassUI.toggleDropdown(btn, items);
  },

  startInlineEdit(postId) {
    const el = document.getElementById('postText_' + postId);
    if (!el || el.dataset.editing === '1') return;
    const oldText = el.textContent;
    el.dataset.editing = '1';
    el.innerHTML =
      '<textarea id="editArea_' + postId + '" class="lt-post-textarea" style="min-height:70px; margin-bottom:8px;">' + oldText + '</textarea>' +
      '<div style="display:flex; justify-content:flex-end; gap:8px;">' +
        '<button class="lt-btn-secondary" style="padding:5px 12px; font-size:0.78rem;" onclick="Router.renderCurrent()">Отмена</button>' +
        '<button class="lt-btn-primary" style="padding:5px 14px; font-size:0.78rem;" onclick="ProfilePage.saveInlineEdit(\'' + postId + '\')">Сохранить</button>' +
      '</div>';
  },

  async saveInlineEdit(postId) {
    const area = document.getElementById('editArea_' + postId);
    if (!area) return;
    const next = area.value.trim();
    if (!next) return;
    await window.fbDb.collection('posts').doc(postId).update({ text: next });
    Router.renderCurrent();
  },

    async publishPost() {
    if (!AppState.user) return;
    const inp = document.getElementById('newPostText');
    const text = (inp.value || '').trim();
    const wordNote = inp.dataset.wordNote || '';
    const imageUrl = inp.dataset.imageUrl || '';
    if (!text && !wordNote && !imageUrl) return;

    await window.fbDb.collection('posts').add({
      authorUid: AppState.user.uid,
      authorNick: AppState.profile.nick || 'Ученик',
      text: text,
      wordNote: wordNote,
      imageUrl: imageUrl,
      likes: [],
      comments: [],
      createdAtMs: Date.now()
    });
    Router.renderCurrent();
  },

  async deletePost(postId) {
    await window.fbDb.collection('posts').doc(postId).delete();
    Router.renderCurrent();
  },

  async toggleLike(postId) {
    if (!AppState.user) return AuthUI.open();
    const ref = window.fbDb.collection('posts').doc(postId);
    const snap = await ref.get();
    if (!snap.exists) return;
    const likes = snap.data().likes || [];
    const uid = AppState.user.uid;
    const next = likes.includes(uid) ? likes.filter(id => id !== uid) : [...likes, uid];
    await ref.update({ likes: next });
    Router.renderCurrent();
  },

  renderFriendActionBtn(targetUid) {
    const me = AppState.profile || {};
    if ((me.friends || []).includes(targetUid)) {
      return '<button class="lt-btn-secondary" style="padding:6px 12px; font-size:0.8rem;" onclick="FriendsPage.removeFriend(\'' + targetUid + '\')">✓ В друзьях</button>';
    }
    if ((me.outgoingRequests || []).includes(targetUid)) {
      return '<button class="lt-btn-secondary" style="padding:6px 12px; font-size:0.8rem; opacity:0.75;" disabled>Заявка отправлена</button>';
    }
    if ((me.friendRequests || []).includes(targetUid)) {
      return '<button class="lt-btn-primary" style="padding:6px 12px; font-size:0.8rem;" onclick="FriendsPage.acceptRequest(\'' + targetUid + '\')">Принять заявку</button>';
    }
    return '<button class="lt-btn-primary" style="padding:6px 12px; font-size:0.8rem;" onclick="ProfilePage.addFriend(\'' + targetUid + '\')">+ Добавить в друзья</button>';
  },

  async addFriend(targetUid) {
    if (window.FriendsPage) {
      await FriendsPage.sendRequest(targetUid);
    }
  },

  openAttachMenu(btn) {
    GlassUI.toggleDropdown(btn, [
      {
        title: 'Карточка слова (KO / EN)',
        sub: 'Прикрепить слово с переводом к посту',
        onClick: () => {
          GlassUI.openModal(
            'Прикрепить карточку слова',
            '<label class="lt-label">Слово, транскрипция и перевод</label>' +
            '<input type="text" id="modalWordInput" class="lt-input" placeholder="Например: 사랑 [саран] — любовь" />',
            '<button class="lt-btn-secondary" onclick="GlassUI.closeModal()">Отмена</button>' +
            '<button class="lt-btn-primary" onclick="ProfilePage.confirmWordAttach()">Прикрепить</button>'
          );
        }
      },
      {
        title: 'Фото или конспект с устройства',
        sub: 'Выбрать картинку с компьютера или телефона',
        onClick: () => this.attachPostImage()
      }
    ]);
  },

  confirmWordAttach() {
    const val = (document.getElementById('modalWordInput').value || '').trim();
    if (!val) return;
    const inp = document.getElementById('newPostText');
    const box = document.getElementById('postWordAttachBox');
    inp.dataset.wordNote = val;
    box.style.display = 'flex';
    box.style.justifyContent = 'space-between';
    box.style.alignItems = 'center';
    box.innerHTML = '<span>Прикреплённое слово: <strong>' + val + '</strong></span>' +
      '<button type="button" class="lt-close-btn" style="font-size:0.85rem;" onclick="ProfilePage.clearAttachments()">✕</button>';
    GlassUI.closeModal();
  },

  attachPostImage() {
    const fileInp = document.createElement('input');
    fileInp.type = 'file';
    fileInp.accept = 'image/*';
    fileInp.onchange = function (e) {
      const file = e.target.files && e.target.files.item(0);
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function (ev) {
        const img = new Image();
        img.onload = function () {
          const maxW = 900;
          const scale = Math.min(1, maxW / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);

          const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
          const inp = document.getElementById('newPostText');
          const box = document.getElementById('postWordAttachBox');
          inp.dataset.imageUrl = dataUrl;
          box.style.display = 'flex';
          box.style.justifyContent = 'space-between';
          box.style.alignItems = 'center';
          box.innerHTML = '<span>Прикреплено фото: <strong>' + file.name + '</strong></span>' +
            '<button type="button" class="lt-close-btn" style="font-size:0.85rem;" onclick="ProfilePage.clearAttachments()">✕</button>';
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    };
    fileInp.click();
  },

  clearAttachments() {
    const inp = document.getElementById('newPostText');
    const box = document.getElementById('postWordAttachBox');
    if (inp) {
      inp.dataset.wordNote = '';
      inp.dataset.imageUrl = '';
    }
    if (box) {
      box.style.display = 'none';
      box.innerHTML = '';
    }
  },

   openSectionsMenu(btn) {
    const uid = this.viewingUid || (AppState.user && AppState.user.uid);
    const isOwn = Boolean(AppState.user && AppState.user.uid === uid);
    const items = [
      { title: 'Курсы (KR / GB)', sub: 'Слова, грамматика и практика', onClick: () => Router.go('courses') },
      { title: 'Друзья и подписчики', sub: 'Список друзей пользователя', onClick: () => Router.go('friends', { uid }) },
      { title: 'Альбомы и фото', sub: 'Фото профиля, обложки и конспекты', onClick: () => Router.go('albums', { uid }) },
      { title: 'Рейтинг учеников', sub: 'Общая таблица лидеров', onClick: () => Router.go('rating') }
    ];
    if (isOwn) {
      items.push({ title: 'Настройки профиля', sub: 'Редактирование данных и приватность', onClick: () => Router.go('settings') });
    }
    GlassUI.toggleDropdown(btn, items);
  },

  

   async compressImage(file, type) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = function (ev) {
        const img = new Image();
        img.onload = function () {
          const canvas = document.createElement('canvas');
          let maxWidth, maxHeight, quality;
          
          if (type === 'avatar') {
            maxWidth = 500;
            maxHeight = 500;
            quality = 0.90;
                  } else {
            maxWidth = 1100;
            maxHeight = Math.round((img.height / img.width) * 1100);
            quality = 0.78;
          }
          
          const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(dataUrl);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  },

   async saveImageDataToStorage(uid, dataUrl, type) {
    try {
      const storageKey = `lingvo_${type}_${uid}`;
      localStorage.setItem(storageKey, dataUrl);
      
      const storageData = {
        uid: uid,
        type: type,
        dataUrl: dataUrl,
        timestamp: Date.now()
      };
      localStorage.setItem(`lingvo_${type}_meta_${uid}`, JSON.stringify(storageData));
    } catch (error) {
      console.warn('Failed to save image data to localStorage:', error);
    }
  },

   async loadImageDataFromStorage(uid, type) {
    try {
      const storageKey = `lingvo_${type}_${uid}`;
      const dataUrl = localStorage.getItem(storageKey);
      
      if (dataUrl) {
        const metaKey = `lingvo_${type}_meta_${uid}`;
        const meta = localStorage.getItem(metaKey);
        
        if (meta) {
          const metaData = JSON.parse(meta);
          if (Date.now() - metaData.timestamp < 7 * 24 * 60 * 60 * 1000) {
            return dataUrl;
          }
        }
      }
      return null;
    } catch (error) {
      console.warn('Failed to load image data from localStorage:', error);
      return null;
    }
  },

   async changePhoto(type) {
    if (!AppState.user) return;
    
    const cachedData = await this.loadImageDataFromStorage(AppState.user.uid, type);
    if (cachedData) {
      const field = type === 'avatar' ? 'avatarUrl' : 'coverUrl';
      if (!AppState.profile) AppState.profile = {};
      AppState.profile[field] = cachedData;
      Router.renderCurrent();
      return;
    }
    
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.value = ''; // Сброс значения перед каждым кликом
    inp.onchange = async function (e) {
      const file = e.target.files && e.target.files.item(0);
      if (!file) return;
      
      try {
        const dataUrl = await ProfilePage.compressImage(file, type);
        const field = type === 'avatar' ? 'avatarUrl' : 'coverUrl';
        const albumId = type === 'avatar' ? 'avatars' : 'covers';

        // Save to localStorage first as backup
        await ProfilePage.saveImageDataToStorage(AppState.user.uid, dataUrl, type);

        // Try to save to Firestore with error handling
        try {
          await Promise.all([
            window.fbDb.collection('users').doc(AppState.user.uid).update({ [field]: dataUrl }),
            window.fbDb.collection('photos').add({
              ownerUid: AppState.user.uid,
              ownerNick: (AppState.profile && AppState.profile.nick) || 'Ученик',
              albumId: albumId,
              url: dataUrl,
              caption: `Добавлено ${new Date().toLocaleDateString('ru-RU')}`,
              comments: [],
              createdAtMs: Date.now()
            })
          ]);
        } catch (firestoreError) {
          console.warn('Firestore save failed, but image saved to localStorage:', firestoreError);
          // Image is already in localStorage, so continue
        }
        
        if (!AppState.profile) AppState.profile = {};
        AppState.profile[field] = dataUrl;
        Router.renderCurrent();
    } catch (error) {
      console.error('Failed to process image:', error);
      alert('Ошибка при обработке изображения. Попробуйте другой файл.');
    }
    };
    
    // Добавляем делегирование событий для аватара и обложки
    this.setupProfileClickHandlers();
    inp.click();
  },

  async handleCoverUpload(input) {
    if (!AppState.user) return;
    
    const file = input.files && input.files.item(0);
    if (!file) return;
    
    // Сбрасываем значение, чтобы можно было выбрать тот же файл снова
    input.value = '';
    
    try {
      const dataUrl = await ProfilePage.compressImage(file, 'cover');
      const field = 'coverUrl';
      const albumId = 'covers';

      // Save to localStorage first as backup
      await ProfilePage.saveImageDataToStorage(AppState.user.uid, dataUrl, 'cover');

      // Try to save to Firestore with error handling
      try {
        await Promise.all([
          window.fbDb.collection('users').doc(AppState.user.uid).update({ [field]: dataUrl }),
          window.fbDb.collection('photos').add({
            ownerUid: AppState.user.uid,
            ownerNick: (AppState.profile && AppState.profile.nick) || 'Ученик',
            albumId: albumId,
            url: dataUrl,
            caption: '',
            comments: [],
            createdAtMs: Date.now()
          })
        ]);
      } catch (firestoreError) {
        console.warn('Firestore save failed, but image saved to localStorage:', firestoreError);
        // Image is already in localStorage, so continue
      }
      
      if (!AppState.profile) AppState.profile = {};
      AppState.profile[field] = dataUrl;
      Router.renderCurrent();
    } catch (error) {
      console.error('Failed to process image:', error);
      alert('Ошибка при обработке изображения. Попробуйте другой файл.');
    }
  },

  setupProfileClickHandlers() {
    const profileWrap = document.querySelector('.lt-prof-wrap');
    if (!profileWrap) return;

    // Делигирование событий для аватара
    profileWrap.addEventListener('click', (e) => {
      const avatarBox = e.target.closest('.lt-prof-avatar-box');
      if (avatarBox && AppState.user && !e.target.closest('.lt-avatar-menu-item')) {
        // Prevent immediate photo change on avatar click
        e.preventDefault();
        e.stopPropagation();
      }
    });

    // Делигирование событий для обложки
    profileWrap.addEventListener('click', (e) => {
      const coverArea = e.target.closest('.lt-prof-cover');
      if (coverArea && AppState.user && !e.target.closest('.lt-cover-edit-btn')) {
        this.changePhoto('cover');
      }
    });
  },

    async openLearnedModal(targetUid, isOwner) {
    const title = isOwner ? 'Мой сводный словарь изученных слов' : 'Изученные слова пользователя';
    GlassUI.openModal(title, '<p class="lt-muted-text">Загрузка изученных слов...</p>', '');

    let prof = isOwner ? (AppState.profile || {}) : {};
    if (window.fbDb && targetUid) {
      try {
        const snap = await window.fbDb.collection('users').doc(targetUid).get();
        if (snap.exists) prof = snap.data() || prof;
      } catch (e) {}
    }
    const ids = [
      ...(Array.isArray(prof && prof.learnedWords) ? prof.learnedWords : []),
      ...(Array.isArray(prof && prof.learnedIds) ? prof.learnedIds : [])
    ];
    const dbWords = window.WordsDatabase?.words || {};
    const allBase = [
      ...(dbWords.ko || []).map(w => ({ ...w, lang: 'ko' })),
      ...(dbWords.en || []).map(w => ({ ...w, lang: 'en' }))
    ];

    const items = [];
    ids.forEach(entry => {
      if (entry && typeof entry === 'object' && entry.word) {
        if (!items.some(x => x.word === entry.word)) items.push(entry);
        return;
      }
      const found = allBase.find(w => String(w.id) === String(entry));
      if (found) {
        if (!items.some(x => String(x.id) === String(found.id))) items.push(found);
           } else if (entry) {
        const raw = String(entry);
        const cleanWord = raw.startsWith('hj_') ? raw.slice(3) : raw;
        items.push({ id: entry, word: cleanWord, tr: '', mean: raw.startsWith('hj_') ? 'Корейский · Ханча' : 'Изученное слово', lang: 'ko' });
      }
    });

    if (!items.length) {
      GlassUI.openModal(
        title,
        '<p class="lt-muted-text">Пока нет изученных слов. Отмечайте слова как выученные в разделах курса!</p>',
        '<button class="lt-btn-primary" onclick="Router.go(\'courses\'); GlassUI.closeModal();">Перейти к курсам</button>'
      );
      return;
    }

    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const rowsHtml = items.map(w => {
      const langCode = w.lang === 'en' ? 'en-US' : 'ko-KR';
      const meaning = w.mean || w.ru || '';
      const safeWord = String(w.word || '').replace(/'/g, "\\'");
      const safeTr = String(w.tr || '').replace(/'/g, "\\'");
      const safeRu = String(meaning).replace(/'/g, "\\'");
      const grabBtn = (!isOwner && AppState.user)
        ? '<button type="button" class="lt-icon-btn" style="padding:4px 8px; font-size:0.74rem;" onclick="ProfilePage.grabLearnedWord(\'' + safeWord + '\', \'' + safeTr + '\', \'' + safeRu + '\', \'' + (w.lang || 'ko') + '\', this)">+ Себе</button>'
        : '';
      return '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:8px 10px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08); border-radius:6px;">' +
        '<div style="min-width:0;">' +
          '<div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">' +
            '<span style="font-size:0.68rem; padding:1px 5px; border-radius:4px; background:rgba(220,38,38,0.22); color:#fca5a5; text-transform:uppercase;">' + esc(w.lang || 'ko') + '</span>' +
            '<strong style="color:#fff; font-size:0.95rem;">' + esc(w.word) + '</strong>' +
            (w.tr ? '<span style="color:#f87171; font-size:0.8rem;">[' + esc(w.tr) + ']</span>' : '') +
          '</div>' +
          '<div style="color:#cbd5e1; font-size:0.82rem; margin-top:2px;">' + esc(meaning) + '</div>' +
        '</div>' +
        '<div style="display:flex; align-items:center; gap:4px; flex-shrink:0;">' +
          '<button type="button" class="lt-icon-btn" style="padding:4px 8px; font-size:0.74rem;" onclick="ProfilePage.speakLearned(\'' + safeWord + '\', \'' + langCode + '\')">Звук</button>' +
          grabBtn +
        '</div>' +
      '</div>';
    }).join('');

        GlassUI.openModal(
      title + ' (' + items.length + ')',
      '<div style="max-height:360px; overflow-y:auto; display:flex; flex-direction:column; gap:6px; padding-right:2px;">' + rowsHtml + '</div>',
      ''
    );
  },
  speakLearned(text, langCode) {
    if (!('speechSynthesis' in window) || !text) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = langCode || 'ko-KR';
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  },

  async grabLearnedWord(word, tr, ru, lang, btn) {
    if (!AppState.user || !window.fbDb || !word) return;
    const item = { word, tr, ru, lang: lang || 'ko', addedAt: Date.now() };
    await window.fbDb.collection('users').doc(AppState.user.uid).set({
      myWords: firebase.firestore.FieldValue.arrayUnion(item)
    }, { merge: true });
    if (btn) {
      btn.textContent = 'Добавлено';
      btn.disabled = true;
    }
  },



  async deleteAvatarPhoto() {
    if (!AppState.user || !AppState.profile || !AppState.profile.avatarUrl) return;
    
    try {
      // Удаляем из Firestore
      await window.fbDb.collection('users').doc(AppState.user.uid).update({ avatarUrl: null });
      
      // Удаляем из localStorage
      await ProfilePage.saveImageDataToStorage(AppState.user.uid, null, 'avatar');
      
      // Обновляем AppState
      AppState.profile.avatarUrl = null;
      Router.renderCurrent();
      
      // Добавляем в альбом удаленных
      await window.fbDb.collection('photos').add({
        ownerUid: AppState.user.uid,
        ownerNick: (AppState.profile && AppState.profile.nick) || 'Ученик',
        albumId: 'deleted_avatars',
        url: AppState.profile.avatarUrl,
        caption: `Удалено ${new Date().toLocaleDateString('ru-RU')}`,
        comments: [],
        createdAtMs: Date.now()
      });
      
    } catch (error) {
      console.error('Ошибка при удалении аватара:', error);
      alert('Ошибка при удалении аватара.');
    }
  },

      // Открытие текущего аватара сразу в большом просмотрщике AlbumsPage с комментариями
  async openAvatarViewer() {
    const uid = AppState.user && AppState.user.uid;
    const domImg = document.querySelector('.lt-prof-avatar-box img');
    const url = (domImg && domImg.src) || (AppState.profile && AppState.profile.avatarUrl);
    if (!url) {
      alert('Фото профиля ещё не загружено.');
      return;
    }

    if (uid && window.AlbumsPage && typeof AlbumsPage.fetchUserPhotos === 'function') {
      try {
        const data = await AlbumsPage.fetchUserPhotos(uid);
        const avatarPhotos = (data.allPhotos || []).filter(function (p) { return p.albumId === 'avatars'; });
        if (avatarPhotos.length > 0) {
          AlbumsPage.viewerList = avatarPhotos;
          AlbumsPage.openViewer(0);
          return;
        }
      } catch (e) {
        console.warn('Ошибка загрузки альбома аватаров:', e);
      }
    }

    if (window.AlbumsPage) {
      AlbumsPage.viewerList = [{
        id: 'cur_avatar',
        source: 'virtual',
        albumId: 'avatars',
        ownerUid: uid || '',
        ownerNick: (AppState.profile && AppState.profile.nick) || 'Ученик',
        url: url,
        caption: '',
        likes: [],
        comments: [],
        createdAtMs: Date.now()
      }];
      AlbumsPage.openViewer(0);
    }
  },

  // Выбор файла и открытие круглой рамки кадрирования
  openAvatarCropper() {
    let input = document.getElementById('ltAvatarHiddenInput');
    if (!input) {
      input = document.createElement('input');
      input.type = 'file';
      input.id = 'ltAvatarHiddenInput';
      input.accept = 'image/*';
      input.style.display = 'none';
      document.body.appendChild(input);
    }
    input.value = '';
    input.onchange = function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function (ev) {
        ProfilePage._showAvatarCropModal(ev.target.result);
      };
      reader.readAsDataURL(file);
    };
    input.click();
  },

  _showAvatarCropModal(dataUrl) {
    const old = document.getElementById('ltAvatarCropModal');
    if (old) old.remove();

    const modal = document.createElement('div');
    modal.id = 'ltAvatarCropModal';
    modal.className = 'lt-avatar-modal-backdrop';
    modal.innerHTML =
      '<div class="lt-avatar-modal-card">' +
        '<div style="font-size:15px; font-weight:600; margin-bottom:4px;">Кадрирование аватара</div>' +
        '<div style="font-size:12px; color:#9ca3af;">Перетащите фото и настройте масштаб</div>' +
        '<div class="lt-crop-stage" id="ltCropStage">' +
          '<img id="ltCropImg" src="' + dataUrl + '" draggable="false" style="position:absolute; top:50%; left:50%; transform-origin:center center; user-select:none; max-width:none;">' +
          '<div class="lt-crop-circle-mask"></div>' +
        '</div>' +
        '<div style="display:flex; align-items:center; gap:10px; margin:12px 0 16px;">' +
          '<span style="font-size:12px; color:#9ca3af;">Масштаб</span>' +
          '<input type="range" id="ltCropZoom" min="1" max="3" step="0.02" value="1" style="flex:1; accent-color:#ff3b5c; cursor:pointer;">' +
        '</div>' +
        '<div style="display:flex; gap:10px; justify-content:flex-end;">' +
          '<button type="button" id="ltCropCancel" style="padding:8px 14px; border-radius:8px; border:1px solid rgba(255,255,255,0.15); background:transparent; color:#d1d5db; cursor:pointer;">Отмена</button>' +
          '<button type="button" id="ltCropSave" class="lt-btn-primary" style="padding:8px 16px; border-radius:8px; cursor:pointer;">Сохранить</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);

    const stage = document.getElementById('ltCropStage');
    const img = document.getElementById('ltCropImg');
    const zoomInput = document.getElementById('ltCropZoom');
    const circleSize = 220;
    let baseScale = 1;
    let zoom = 1;
    let offsetX = 0;
    let offsetY = 0;
    let dragging = false;
    let startX = 0;
    let startY = 0;

    function updateTransform() {
      const s = baseScale * zoom;
      img.style.transform = 'translate(calc(-50% + ' + offsetX + 'px), calc(-50% + ' + offsetY + 'px)) scale(' + s + ')';
    }

    img.onload = function () {
      baseScale = Math.max(circleSize / img.naturalWidth, circleSize / img.naturalHeight);
      updateTransform();
    };

    zoomInput.oninput = function () {
      zoom = parseFloat(zoomInput.value) || 1;
      updateTransform();
    };

    stage.onwheel = function (e) {
      e.preventDefault();
      zoom = Math.min(3, Math.max(1, zoom + (e.deltaY < 0 ? 0.1 : -0.1)));
      zoomInput.value = zoom.toFixed(2);
      updateTransform();
    };

    stage.onpointerdown = function (e) {
      dragging = true;
      startX = e.clientX - offsetX;
      startY = e.clientY - offsetY;
      stage.setPointerCapture(e.pointerId);
    };

    stage.onpointermove = function (e) {
      if (!dragging) return;
      offsetX = e.clientX - startX;
      offsetY = e.clientY - startY;
      updateTransform();
    };

    stage.onpointerup = function () {
      dragging = false;
    };

    document.getElementById('ltCropCancel').onclick = function () {
      modal.remove();
    };

    document.getElementById('ltCropSave').onclick = async function () {
      const saveBtn = document.getElementById('ltCropSave');
      saveBtn.disabled = true;
      saveBtn.textContent = 'Сохранение...';

      try {
        const outSize = 512;
        const canvas = document.createElement('canvas');
        canvas.width = outSize;
        canvas.height = outSize;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        const ratio = outSize / circleSize;
        const totalScale = baseScale * zoom * ratio;
        const drawW = img.naturalWidth * totalScale;
        const drawH = img.naturalHeight * totalScale;
        const drawX = (outSize - drawW) / 2 + offsetX * ratio;
        const drawY = (outSize - drawH) / 2 + offsetY * ratio;

        ctx.drawImage(img, drawX, drawY, drawW, drawH);
        const compressedUrl = canvas.toDataURL('image/jpeg', 0.94);

                // Полноразмерная HD-версия оригинала (до 1600px) для альбома «Фото профиля»
        const hdMax = 1600;
        const hdScale = Math.min(1, hdMax / img.naturalWidth, hdMax / img.naturalHeight);
        const hdCanvas = document.createElement('canvas');
        hdCanvas.width = Math.round(img.naturalWidth * hdScale);
        hdCanvas.height = Math.round(img.naturalHeight * hdScale);
        const hdCtx = hdCanvas.getContext('2d');
        hdCtx.imageSmoothingEnabled = true;
        hdCtx.imageSmoothingQuality = 'high';
        hdCtx.drawImage(img, 0, 0, hdCanvas.width, hdCanvas.height);
        const fullHdUrl = hdCanvas.toDataURL('image/jpeg', 0.92);

        const uid = AppState.user && AppState.user.uid;
        if (uid && window.fbDb) {
          await window.fbDb.collection('users').doc(uid).update({ avatarUrl: compressedUrl });
          if (typeof ProfilePage.saveImageDataToStorage === 'function') {
            await ProfilePage.saveImageDataToStorage(uid, compressedUrl, 'avatar');
          }
          await window.fbDb.collection('photos').add({
            ownerUid: uid,
            ownerNick: (AppState.profile && AppState.profile.nick) || 'Ученик',
            albumId: 'avatars',
            url: fullHdUrl,
            caption: 'Обновлено ' + new Date().toLocaleDateString('ru-RU'),
            likes: [],
            comments: [],
            createdAtMs: Date.now()
          });
        }

        if (AppState.profile) {
          AppState.profile.avatarUrl = compressedUrl;
        }
        modal.remove();
        Router.renderCurrent();
      } catch (err) {
        console.error('Ошибка сохранения аватара:', err);
        alert('Не удалось сохранить аватар.');
        saveBtn.disabled = false;
        saveBtn.textContent = 'Сохранить';
      }
    };
  }
};
