/* === СООБЩЕСТВА, БЛОГИ И ОФИЦИАЛЬНЫЕ КАНАЛЫ (communities.page.js) === */
window.CommunitiesPage = {
  activeTab: 'all',
  searchQuery: '',
  _pendingPostImg: '',

  categories: [
    { id: 'official', label: 'Официальное' },
    { id: 'music', label: 'Музыка и переводы' },
    { id: 'blog', label: 'Личный блог' },
    { id: 'dorama', label: 'Дорамы и кино' },
    { id: 'lang', label: 'Языковой клуб' }
  ],

  getCategoryLabel(id) {
    const found = this.categories.find(c => c.id === id);
    return found ? found.label : 'Клуб';
  },

  async ensureInitialCommunities() {
    if (!window.fbDb) return;
    try {
      const snap = await window.fbDb.collection('communities').limit(1).get();
      if (!snap.empty) return;

      const adminUid = (AppState.user && AppState.user.uid) || 'system_admin';
      const starters = [
        {
          id: 'official_news',
          title: 'Lingvo News • Официальный канал',
          description: 'Обновления тренажёра, игры, турниры за Души и анонсы от администрации.',
          category: 'official',
          isOfficial: true,
          privacy: 'public',
          wallMode: 'author_only',
          ownerUid: adminUid,
          admins: [adminUid],
          members: [adminUid],
          avatarUrl: '',
          coverUrl: '',
          createdAtMs: Date.now()
        },
        {
          id: 'official_korean_lyrics',
          title: 'Корейский по песням и TOPIK',
          description: 'Разборы строк из K-POP треков, грамматика в примерах и карточки слов.',
          category: 'music',
          isOfficial: true,
          privacy: 'public',
          wallMode: 'open',
          ownerUid: adminUid,
          admins: [adminUid],
          members: [adminUid],
          avatarUrl: '',
          coverUrl: '',
          createdAtMs: Date.now() - 1000
        },
        {
          id: 'official_english_daily',
          title: 'Английский на каждый день',
          description: 'Живой сленг, разборы сцен из сериалов, идиомы и практика общения.',
          category: 'lang',
          isOfficial: true,
          privacy: 'public',
          wallMode: 'open',
          ownerUid: adminUid,
          admins: [adminUid],
          members: [adminUid],
          avatarUrl: '',
          coverUrl: '',
          createdAtMs: Date.now() - 2000
        }
      ];

      for (const item of starters) {
        const id = item.id;
        const payload = Object.assign({}, item);
        delete payload.id;
        await window.fbDb.collection('communities').doc(id).set(payload);
      }
    } catch (e) {
      console.warn('Ошибка инициализации сообществ:', e);
    }
  },

  async fetchAllCommunities() {
    await this.ensureInitialCommunities();
    const snap = await window.fbDb.collection('communities').get();
    const list = [];
    snap.forEach(doc => {
      list.push(Object.assign({ id: doc.id }, doc.data()));
    });
    list.sort((a, b) => {
      if (a.isOfficial !== b.isOfficial) return a.isOfficial ? -1 : 1;
      return (b.members ? b.members.length : 0) - (a.members ? a.members.length : 0);
    });
    return list;
  },

  async loadProfileWidget(containerId) {
    const box = document.getElementById(containerId);
    if (!box) return;
    try {
      const list = await this.fetchAllCommunities();
      const myUid = AppState.user ? AppState.user.uid : '';
      const sorted = [...list].sort((a, b) => {
        const aIn = Array.isArray(a.members) && a.members.includes(myUid) ? 1 : 0;
        const bIn = Array.isArray(b.members) && b.members.includes(myUid) ? 1 : 0;
        return bIn - aIn;
      }).slice(0, 4);

      if (!sorted.length) {
        box.innerHTML = '<div style="font-size:0.78rem; color:#9ca3af;">Пока нет сообществ</div>';
        return;
      }

      box.innerHTML = sorted.map(c => {
        const count = Array.isArray(c.members) ? c.members.length : 0;
        const badge = c.isOfficial
          ? '<span style="font-size:0.62rem; padding:1px 4px; border:1px solid #ff3b5c; color:#ff3b5c; margin-left:6px;">OFFICIAL</span>'
          : '';
        return (
          '<div class="lt-club-row" style="cursor:pointer; justify-content:space-between;" ' +
            'onclick="Router.go(\'community\', { id: \'' + c.id + '\' })">' +
            '<div style="display:flex; align-items:center; gap:8px; min-width:0;">' +
              '<span class="lt-club-hash">#</span>' +
              '<span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + c.title + '</span>' +
              badge +
            '</div>' +
            '<span style="font-size:0.7rem; color:#6b7280; flex-shrink:0;">' + count + '</span>' +
          '</div>'
        );
      }).join('');
    } catch (e) {
      box.innerHTML = '<div style="font-size:0.78rem; color:#9ca3af;">Не удалось загрузить клубы</div>';
    }
  },
  async renderHub(root) {
    const myUid = AppState.user ? AppState.user.uid : '';
    root.innerHTML = '<div style="padding:40px; text-align:center; color:#9ca3af;">Загрузка сообществ...</div>';

    try {
      const all = await this.fetchAllCommunities();
      const recentIds = JSON.parse(localStorage.getItem('lt_recent_comms') || '[]');
      const recentComms = recentIds
        .map(id => all.find(c => c.id === id))
        .filter(Boolean)
        .slice(0, 5);

      const q = this.searchQuery.trim().toLowerCase();
      const filtered = all.filter(c => {
        const isMember = Array.isArray(c.members) && c.members.includes(myUid);
        const isAdmin = c.ownerUid === myUid || (Array.isArray(c.admins) && c.admins.includes(myUid));
        if (this.activeTab === 'my' && !isMember) return false;
        if (this.activeTab === 'managed' && !isAdmin) return false;
        if (this.activeTab === 'official' && !c.isOfficial) return false;
        if (q && !(c.title || '').toLowerCase().includes(q) && !(c.description || '').toLowerCase().includes(q)) return false;
        return true;
      });

      const tabs = [
        { id: 'all', label: 'Все (' + all.length + ')' },
        { id: 'my', label: 'Мои подписки' },
        { id: 'managed', label: 'Управляемые' },
        { id: 'official', label: 'Официальные' }
      ];

      const tabsHtml = tabs.map(t =>
        '<button class="' + (this.activeTab === t.id ? 'lt-btn-primary' : 'lt-btn-secondary') + '" ' +
          'style="padding:6px 12px; font-size:0.8rem;" ' +
          'onclick="CommunitiesPage.setTab(\'' + t.id + '\')">' + t.label + '</button>'
      ).join('');

      const recentHtml = recentComms.length ? (
        '<div style="background:#111116; border:1px solid rgba(255,255,255,0.08); padding:14px; margin-bottom:16px;">' +
          '<div style="font-size:0.75rem; color:#9ca3af; margin-bottom:10px; text-transform:uppercase;">Недавно посещали</div>' +
          '<div style="display:flex; gap:14px; overflow-x:auto;">' +
            recentComms.map(rc => {
              const ini = (rc.title || 'К').slice(0, 2).toUpperCase();
              const ava = rc.avatarUrl
                ? '<img src="' + rc.avatarUrl + '" style="width:48px; height:48px; object-fit:cover; border:1px solid #ff3b5c;">'
                : '<div style="width:48px; height:48px; background:#1a1a22; border:1px solid rgba(255,59,92,0.5); display:flex; align-items:center; justify-content:center; font-weight:700; color:#ff3b5c;">' + ini + '</div>';
              return (
                '<div style="width:80px; text-align:center; cursor:pointer; flex-shrink:0;" onclick="Router.go(\'community\', { id: \'' + rc.id + '\' })">' +
                  '<div style="display:flex; justify-content:center; margin-bottom:5px;">' + ava + '</div>' +
                  '<div style="font-size:0.72rem; color:#e5e7eb; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + rc.title + '</div>' +
                '</div>'
              );
            }).join('') +
          '</div>' +
        '</div>'
      ) : '';

            const cardsHtml = filtered.length ? filtered.map(c => {
        const members = Array.isArray(c.members) ? c.members : [];
        const isMember = members.includes(myUid);
        const isCommAdmin = c.ownerUid === myUid || (Array.isArray(c.admins) && c.admins.includes(myUid)) || !!AppState.isAdmin;
        const ini = (c.title || 'К').slice(0, 2).toUpperCase();
        const ava = c.avatarUrl
          ? '<img src="' + c.avatarUrl + '" style="width:54px; height:54px; object-fit:cover; border:1px solid rgba(255,59,92,0.6); flex-shrink:0;">'
          : '<div style="width:54px; height:54px; background:#181820; border:1px solid rgba(255,59,92,0.5); display:flex; align-items:center; justify-content:center; font-weight:800; font-size:1rem; color:#ff3b5c; flex-shrink:0;">' + ini + '</div>';

        const officialTag = c.isOfficial
          ? '<span style="font-size:0.65rem; padding:2px 6px; background:rgba(255,59,92,0.15); border:1px solid #ff3b5c; color:#ff3b5c; font-weight:700;">OFFICIAL</span>'
          : '<span style="font-size:0.68rem; padding:2px 6px; border:1px solid rgba(255,255,255,0.14); color:#9ca3af;">' + this.getCategoryLabel(c.category) + '</span>';

        const actionBtn = isCommAdmin
          ? '<button class="lt-btn-secondary lt-sharp-btn" style="padding:7px 14px; font-size:0.78rem; flex-shrink:0;" ' +
              'onclick="CommunitiesPage.openManageScreen(&apos;' + c.id + '&apos;)">Управление</button>'
          : '<button class="' + (isMember ? 'lt-btn-secondary' : 'lt-btn-primary') + ' lt-sharp-btn" style="padding:7px 14px; font-size:0.78rem; flex-shrink:0;" ' +
              'onclick="CommunitiesPage.toggleJoin(&apos;' + c.id + '&apos;)">' +
              (isMember ? 'Вы участник' : 'Подписаться') +
            '</button>';

        return (
          '<div style="background:#111116; border:1px solid rgba(255,255,255,0.09); padding:14px; display:flex; align-items:center; justify-content:space-between; gap:14px;">' +
            '<div style="display:flex; align-items:center; gap:14px; min-width:0; flex:1; cursor:pointer;" onclick="Router.go(&apos;community&apos;, { id: &apos;' + c.id + '&apos; })">' +
              ava +
              '<div style="min-width:0; flex:1;">' +
                '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:4px;">' +
                  '<span style="font-weight:700; color:#fff; font-size:0.95rem;">' + c.title + '</span>' +
                  officialTag +
                '</div>' +
                '<div style="font-size:0.8rem; color:#9ca3af; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-bottom:4px;">' + (c.description || 'Описание сообщества') + '</div>' +
                '<div style="font-size:0.73rem; color:#6b7280;">Участников: ' + members.length + ' · ' + (c.wallMode === 'author_only' ? 'Блог / Канал автора' : 'Открытые обсуждения') + '</div>' +
              '</div>' +
            '</div>' +
            actionBtn +
          '</div>'
        );
      }).join('') : '<div style="padding:30px; text-align:center; color:#9ca3af; border:1px solid rgba(255,255,255,0.08);">Сообщества не найдены.</div>';

      const popularHtml = all.slice(0, 5).map(p =>
        '<div style="display:flex; align-items:center; justify-content:space-between; padding:8px 0; border-bottom:1px solid rgba(255,255,255,0.06); cursor:pointer;" onclick="Router.go(&apos;community&apos;, { id: &apos;' + p.id + '&apos; })">' +
          '<div style="min-width:0;">' +
            '<div style="font-size:0.83rem; color:#f3f4f6; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + p.title + '</div>' +
            '<div style="font-size:0.7rem; color:#6b7280;">' + (p.members ? p.members.length : 0) + ' подписчиков</div>' +
          '</div>' +
          '<span style="color:#ff3b5c; font-size:0.8rem;">&rarr;</span>' +
        '</div>'
      ).join('');

      root.innerHTML =
        '<div style="max-width:1100px; margin:0 auto; padding:18px;">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; flex-wrap:wrap; gap:10px;">' +
            '<div>' +
              '<h2 style="margin:0; font-size:1.3rem;">Сообщества и клубы</h2>' +
              '<div style="font-size:0.82rem; color:#9ca3af;">Официальные каналы платформы, фан-клубы с переводами и блоги учеников</div>' +
            '</div>' +
            '<button class="lt-btn-primary" style="padding:9px 16px;" onclick="CommunitiesPage.openCreateModal()">+ Создать сообщество</button>' +
          '</div>' +
          '<div class="lt-comm-grid" style="display:grid; grid-template-columns:1fr 290px; gap:18px; align-items:start;">' +
            '<div>' +
              recentHtml +
              '<div style="background:#111116; border:1px solid rgba(255,255,255,0.08); padding:14px; margin-bottom:14px;">' +
                '<div class="lt-comm-tabs" style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;">' + tabsHtml + '</div>' +
                '<input type="text" class="lt-input" placeholder="Поиск по названию, группе, теме..." value="' + this.searchQuery.replace(/"/g, '&quot;') + '" ' +
                  'oninput="CommunitiesPage.onSearch(this.value)" style="width:100%;">' +
              '</div>' +
              '<div style="display:flex; flex-direction:column; gap:10px;">' + cardsHtml + '</div>' +
            '</div>' +
            '<div style="background:#111116; border:1px solid rgba(255,59,92,0.3); padding:14px;">' +
              '<div style="font-size:0.88rem; font-weight:700; margin-bottom:10px; color:#fff;">Популярные клубы</div>' +
              popularHtml +
            '</div>' +
          '</div>' +
        '</div>';
    } catch (e) {
      root.innerHTML = '<div style="padding:30px; color:#f87171;">Ошибка загрузки сообществ: ' + e.message + '</div>';
    }
  },

  setTab(tabId) {
    this.activeTab = tabId;
    Router.renderCurrent();
  },

  onSearch(val) {
    this.searchQuery = val;
    Router.renderCurrent();
  },

  async toggleJoin(commId) {
    if (!AppState.user) {
      if (window.AuthUI) AuthUI.open();
      return;
    }
    const uid = AppState.user.uid;
    const ref = window.fbDb.collection('communities').doc(commId);
    const doc = await ref.get();
    if (!doc.exists) return;
    const members = Array.isArray(doc.data().members) ? doc.data().members : [];
    const isMember = members.includes(uid);
    await ref.update({
      members: isMember
        ? firebase.firestore.FieldValue.arrayRemove(uid)
        : firebase.firestore.FieldValue.arrayUnion(uid)
    });
    Router.renderCurrent();
  },

  openCreateModal() {
    if (!AppState.user) {
      if (window.AuthUI) AuthUI.open();
      return;
    }
    const cats = this.categories
      .filter(c => c.id !== 'official' || AppState.isAdmin)
      .map(c => '<option value="' + c.id + '">' + c.label + '</option>')
      .join('');

    const html =
      '<div style="display:grid; gap:10px; text-align:left;">' +
        '<div>' +
          '<label class="lt-label">Название сообщества</label>' +
          '<input type="text" id="ltCommTitle" class="lt-input" placeholder="Например: Переводы песен Stray Kids">' +
        '</div>' +
        '<div>' +
          '<label class="lt-label">Категория</label>' +
          '<select id="ltCommCat" class="lt-input">' + cats + '</select>' +
        '</div>' +
        '<div>' +
          '<label class="lt-label">Описание и правила</label>' +
          '<textarea id="ltCommDesc" rows="3" class="lt-input" placeholder="О чём это сообщество..."></textarea>' +
        '</div>' +
        '<div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">' +
          '<div>' +
            '<label class="lt-label">Доступ</label>' +
            '<select id="ltCommPrivacy" class="lt-input">' +
              '<option value="public">Открытое</option>' +
              '<option value="private">Закрытое</option>' +
            '</select>' +
          '</div>' +
          '<div>' +
            '<label class="lt-label">Режим стены</label>' +
            '<select id="ltCommWallMode" class="lt-input">' +
              '<option value="author_only">Только автор (блог/канал)</option>' +
              '<option value="open">Открытая стена</option>' +
            '</select>' +
          '</div>' +
        '</div>' +
      '</div>';

    GlassUI.openModal(
      'Создать сообщество',
      html,
      '<button class="lt-btn-secondary" onclick="GlassUI.closeModal()">Отмена</button>' +
      '<button class="lt-btn-primary" onclick="CommunitiesPage.createCommunity()">Создать</button>'
    );
  },

  async createCommunity() {
    const title = (document.getElementById('ltCommTitle')?.value || '').trim();
    const category = document.getElementById('ltCommCat')?.value || 'lang';
    const description = (document.getElementById('ltCommDesc')?.value || '').trim();
    const privacy = document.getElementById('ltCommPrivacy')?.value || 'public';
    const wallMode = document.getElementById('ltCommWallMode')?.value || 'author_only';

    if (!title) {
      alert('Введите название сообщества.');
      return;
    }
    const uid = AppState.user.uid;
    const isOfficial = category === 'official' && !!AppState.isAdmin;

    const added = await window.fbDb.collection('communities').add({
      title,
      category,
      description,
      privacy,
      wallMode,
      isOfficial,
      ownerUid: uid,
      admins: [uid],
      members: [uid],
      avatarUrl: '',
      coverUrl: '',
      createdAtMs: Date.now()
    });

    GlassUI.closeModal();
    Router.go('community', { id: added.id });
  },
    activeWallTab: 'all',
  wallSearch: '',

   async renderCommunity(root, commId) {
    if (!commId) {
      Router.go('communities');
      return;
    }
    root.innerHTML = '<div style="padding:40px; text-align:center; color:#9ca3af;">Открываем сообщество...</div>';

    try {
      const doc = await window.fbDb.collection('communities').doc(commId).get();
      if (!doc.exists) {
        root.innerHTML = '<div style="padding:30px; color:#f87171;">Сообщество не найдено.</div>';
        return;
      }

      const recent = JSON.parse(localStorage.getItem('lt_recent_comms') || '[]').filter(x => x !== commId);
      recent.unshift(commId);
      localStorage.setItem('lt_recent_comms', JSON.stringify(recent.slice(0, 6)));

          const c = doc.data();

      // Гарантируем, что в официальном канале создателем и админом стоит настоящий Администратор
      if (c.isOfficial) {
        const admSnap = await window.fbDb.collection('users').where('isAdmin', '==', true).limit(1).get();
        if (!admSnap.empty) {
          const realAdminUid = admSnap.docs[0].id;
          if (c.ownerUid !== realAdminUid) {
            c.ownerUid = realAdminUid;
            c.admins = [realAdminUid];
            if (!Array.isArray(c.members) || !c.members.includes(realAdminUid)) {
              c.members = [realAdminUid];
            }
            await window.fbDb.collection('communities').doc(commId).update({
              ownerUid: realAdminUid,
              admins: [realAdminUid],
              members: c.members
            });
          }
        }
      }

      const myUid = AppState.user ? AppState.user.uid : '';
      const members = Array.isArray(c.members) ? c.members : [];
      const isMember = members.includes(myUid);
      const isAdmin = (c.ownerUid === myUid) || (Array.isArray(c.admins) && c.admins.includes(myUid)) || !!AppState.isAdmin;
      const canPost = isAdmin || (c.wallMode === 'open' && isMember);

      // Подгружаем 6 участников для квадратной сетки 3x2 в левой колонке
      const previewUids = members.slice(0, 6);
      const memberProfiles = await Promise.all(previewUids.map(async (uid) => {
        try {
          const uDoc = await window.fbDb.collection('users').doc(uid).get();
          const ud = uDoc.exists ? uDoc.data() : {};
          return { uid, nick: ud.nick || 'Ученик', avatarUrl: ud.avatarUrl || '' };
        } catch (e) {
          return { uid, nick: 'Ученик', avatarUrl: '' };
        }
      }));

      // Загружаем посты сообщества
      const postsSnap = await window.fbDb.collection('community_posts')
        .where('communityId', '==', commId)
        .get();
      const allPosts = [];
      postsSnap.forEach(p => allPosts.push(Object.assign({ id: p.id }, p.data())));
      allPosts.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
      const commPhotosSnap = await window.fbDb.collection('community_photos')
        .where('communityId', '==', commId)
        .get();
      const showcasePhotos = [];
      commPhotosSnap.forEach(d => {
        const pd = d.data();
        if (!pd.archivedFromShowcase) showcasePhotos.push(Object.assign({ id: d.id }, pd));
      });
      showcasePhotos.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
      const top6Photos = showcasePhotos.slice(0, 6);

      const q = (this.wallSearch || '').trim().toLowerCase();
      const posts = allPosts.filter(p => {
        if (this.activeWallTab === 'words' && !p.wordTerm && !p.wordTrans) return false;
        if (this.activeWallTab === 'media' && !p.imageUrl) return false;
        if (q && !(p.text || '').toLowerCase().includes(q) && !(p.wordTerm || '').toLowerCase().includes(q) && !(p.wordTrans || '').toLowerCase().includes(q)) return false;
        return true;
      });

      const ini = (c.title || 'К').slice(0, 2).toUpperCase();
      const coverStyle = c.coverUrl
        ? 'background-image:url(\'' + c.coverUrl + '\'); background-size:cover; background-position:center;'
        : 'background:linear-gradient(135deg, #1b0a10 0%, #0d0d12 60%, #240c14 100%);';

            const avaImg = c.avatarUrl
        ? '<img src="' + c.avatarUrl + '" style="width:100%; height:100%; object-fit:cover; display:block;">'
        : '<div style="width:100%; height:100%; display:flex; align-items:center; justify-content:center; font-size:2rem; font-weight:800; color:#ff3b5c;">' + ini + '</div>';

      const avaBoxHtml = isAdmin
        ? '<div class="lt-comm-ava-box" style="width:124px; height:124px;">' +
            avaImg +
            '<div class="lt-comm-ava-shade">' +
              '<button type="button" onclick="CommunitiesPage.updateMedia(\'' + commId + '\', \'avatar\')">Обновить</button>' +
              '<button type="button" onclick="CommunitiesPage.openCommunityAlbum(\'' + commId + '\', \'avatars\')">Открыть</button>' +
            '</div>' +
          '</div>'
        : '<div class="lt-comm-ava-box" style="width:124px; height:124px; cursor:pointer;" onclick="CommunitiesPage.openCommunityAlbum(\'' + commId + '\', \'avatars\')">' + avaImg + '</div>';

      const coverShadeHtml = isAdmin
        ? '<div class="lt-comm-cover-shade">' +
            '<button type="button" onclick="event.stopPropagation(); CommunitiesPage.updateMedia(\'' + commId + '\', \'cover\')">Обновить</button>' +
            '<button type="button" onclick="event.stopPropagation(); CommunitiesPage.openCommunityAlbum(\'' + commId + '\', \'covers\')">Посмотреть</button>' +
          '</div>'
        : '';

      const officialBadge = c.isOfficial
        ? '<span style="font-size:0.68rem; padding:2px 8px; background:rgba(255,59,92,0.22); border:1px solid #ff3b5c; color:#ff3b5c; font-weight:700;">OFFICIAL</span>'
        : '<span style="font-size:0.72rem; padding:2px 8px; background:rgba(10,10,14,0.8); border:1px solid rgba(255,255,255,0.2); color:#e5e7eb;">' + this.getCategoryLabel(c.category) + '</span>';

      // ЛЕВАЯ КОЛОНКА: 1. Описание -> 2. Подписчики 3x2 -> 3. Разделы полосками
      const membersTitle = (c.category === 'blog' || c.isOfficial) ? 'Подписчики' : 'Участники';
      const grid3x2Html = memberProfiles.map(mp => {
        const mAva = mp.avatarUrl
          ? '<img src="' + mp.avatarUrl + '" style="width:100%; height:68px; object-fit:cover; border:1px solid rgba(255,255,255,0.14); display:block;">'
          : '<div style="width:100%; height:68px; background:#181822; border:1px solid rgba(255,255,255,0.14); display:flex; align-items:center; justify-content:center; font-weight:700; color:#ff3b5c;">' + (mp.nick || 'У').slice(0, 1).toUpperCase() + '</div>';
        return (
          '<div style="cursor:pointer; min-width:0; text-align:center;" onclick="Router.go(\'profile\', { uid: \'' + mp.uid + '\' })">' +
            mAva +
            '<div style="font-size:0.7rem; color:#d1d5db; margin-top:4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + mp.nick + '</div>' +
          '</div>'
        );
      }).join('');

      const enabledSections = [
        { id: 'albums', title: 'Фото и альбомы', icon: 'Ф', enabled: c.secAlbums !== false, onClick: "CommunitiesPage.openCommunityAlbum('" + commId + "', 'all')" },
        { id: 'words', title: 'Карточки слов', icon: 'С', enabled: c.secWords !== false, onClick: "CommunitiesPage.setWallTab('words')" },
        { id: 'media', title: 'Вырезки и медиа', icon: 'М', enabled: c.secMedia !== false, onClick: "CommunitiesPage.setWallTab('media')" }
      ].filter(s => s.enabled);

      const sectionsBarsHtml = enabledSections.map(s =>
        '<div style="display:flex; align-items:center; gap:10px; padding:7px 8px; background:#16161f; border:1px solid rgba(255,255,255,0.08); cursor:pointer; min-width:0;" ' +
          'onmouseover="this.style.borderColor=\'rgba(255,59,92,0.5)\'" onmouseout="this.style.borderColor=\'rgba(255,255,255,0.08)\'" ' +
          'onclick="' + s.onClick + '">' +
          '<div style="width:28px; height:28px; background:#0e0e14; border:1px solid rgba(255,59,92,0.5); display:flex; align-items:center; justify-content:center; font-weight:800; font-size:0.78rem; color:#ff3b5c; flex-shrink:0;">' + s.icon + '</div>' +
          '<div style="font-size:0.8rem; color:#f3f4f6; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + s.title + '</div>' +
        '</div>'
      ).join('');

      const leftColHtml =
        '<div style="display:flex; flex-direction:column; gap:14px;">' +
          /* 1. ОПИСАНИЕ СООБЩЕСТВА */
          '<div style="background:#111116; border:1px solid rgba(255,255,255,0.09); padding:14px; cursor:pointer;" onclick="CommunitiesPage.openAboutModal(\'' + commId + '\')">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">' +
              '<span style="font-weight:700; font-size:0.86rem; color:#fff;">Описание сообщества</span>' +
              '<span style="font-size:0.72rem; color:#ff3b5c;">&rarr;</span>' +
            '</div>' +
            '<div style="font-size:0.81rem; color:#d1d5db; line-height:1.45; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden;">' +
              (c.description || 'Официальный или тематический клуб для изучения языков.') +
            '</div>' +
          '</div>' +

          /* 2. ПОДПИСЧИКИ / УЧАСТНИКИ (СЕТКА 3x2) */
          '<div style="background:#111116; border:1px solid rgba(255,255,255,0.09); padding:14px;">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; cursor:pointer;" onclick="CommunitiesPage.openMembersPage(\'' + commId + '\')">' +
              '<span style="font-weight:700; font-size:0.86rem; color:#fff;">' + membersTitle + ' <span style="color:#9ca3af; font-weight:400;">' + members.length + '</span></span>' +
              '<span style="font-size:0.72rem; color:#ff3b5c;">Все &rarr;</span>' +
            '</div>' +
            '<div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px;">' + grid3x2Html + '</div>' +
          '</div>' +

          /* 3. РАЗДЕЛЫ ПОЛОСКАМИ */
          (enabledSections.length ? (
            '<div style="background:#111116; border:1px solid rgba(255,255,255,0.09); padding:14px;">' +
              '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; cursor:pointer;" onclick="CommunitiesPage.openAllSectionsModal(\'' + commId + '\')">' +
                '<span style="font-weight:700; font-size:0.86rem; color:#fff;">Разделы</span>' +
                '<span style="font-size:0.72rem; color:#ff3b5c;">Все &rarr;</span>' +
              '</div>' +
              '<div style="display:flex; flex-direction:column; gap:7px;">' + sectionsBarsHtml + '</div>' +
            '</div>'
          ) : '') +
        '</div>';

                    const emptySlotsCount = Math.max(0, 4 - top6Photos.length);
    const emptySlotsHtml = Array(emptySlotsCount).fill(
      '<div style="height:118px; border:1px solid rgba(255,59,92,0.28); background:#0d0d12;"></div>'
    ).join('');

    const showcasePhotosHtml =
      '<div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:8px;">' +
         top6Photos.map(ph =>
          '<div class="lt-comm-photo-item" style="cursor:pointer;" ' +
              'onclick="CommunitiesPage.openPhotoInAlbum(\'' + commId + '\', \'' + ph.id + '\', \'' + (ph.albumId || ph.albumType || 'all') + '\')">' +
            '<img src="' + ph.url + '">' +
            (isAdmin
              ? '<button type="button" class="lt-comm-archive-btn" title="Архивировать (скрыть с главной)" ' +
                'onclick="event.stopPropagation(); CommunitiesPage.archiveShowcasePhoto(\'' + ph.id + '\')">&times;</button>'
              : '') +
          '</div>'
        ).join('') +
        emptySlotsHtml +
      '</div>';

    const showcaseBoxHtml =
      '<div style="background:#111116; border:1px solid rgba(255,255,255,0.09); padding:12px 14px; margin-bottom:14px;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; cursor:pointer;" ' +
        'onclick="CommunitiesPage.openCommunityAlbum(\'' + commId + '\', null)">' +
          '<div style="display:flex; align-items:center; gap:8px;">' +
            '<span style="font-weight:700; font-size:0.86rem; color:#fff;" ' +
            'onmouseover="this.style.color=\'#ff3b5c\'" onmouseout="this.style.color=\'#fff\'">Фотографии сообщества</span>' +
            '<span style="font-size:0.76rem; color:#6b7280;">' + showcasePhotos.length + '</span>' +
          '</div>' +
          '<span style="font-size:0.74rem; color:#ff3b5c;">Все альбомы &rarr;</span>' +
        '</div>' +
        showcasePhotosHtml +
      '</div>';

           const canSuggest = !canPost && isMember;
     const submitBtnLabel = canPost ? 'Добавить запись' : 'Предложить новость';

      const composerHtml = (canPost || canSuggest) ? (
        '<div style="background:#111116; border:1px solid rgba(255,255,255,0.1); padding:16px; margin-bottom:16px;">' +
          '<textarea id="ltCommPostText" rows="3" class="lt-input" placeholder="Поделитесь разбором песни, новой фразой или заметкой..." style="width:100%; margin-bottom:12px; resize:vertical;"></textarea>' +
          '<div id="ltCommWordAttach" style="display:none; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:12px; padding:10px; background:rgba(255,59,92,0.06); border:1px solid rgba(255,59,92,0.3);">' +
            '<input type="text" id="ltCommWordTerm" class="lt-input" placeholder="Слово / строка (KO или EN)">' +
            '<input type="text" id="ltCommWordTrans" class="lt-input" placeholder="Перевод и пояснение">' +
          '</div>' +
          '<div id="ltCommImgPreview" style="margin-bottom:10px;"></div>' +
          '<div style="display:flex; justify-content:flex-end; align-items:center; gap:8px;">' +
            '<button type="button" class="lt-btn-primary lt-sharp-btn" style="padding:8px 18px; font-size:0.84rem;" onclick="CommunitiesPage.publishPost(\'' + commId + '\')">' + submitBtnLabel + '</button>' +
            '<button type="button" class="lt-btn-secondary lt-sharp-btn" style="padding:8px 12px; font-size:0.84rem;" title="Прикрепить" onclick="CommunitiesPage.openComposerAttachMenu(this)">&#9662;</button>' +
          '</div>' +
        '</div>'
      ) : '';

      const postsHtml = posts.length ? posts.map(p => {
        const likes = Array.isArray(p.likes) ? p.likes : [];
        const isLiked = likes.includes(myUid);
        const comments = Array.isArray(p.comments) ? p.comments : [];
        const canDel = isAdmin || p.authorUid === myUid;
        const postAva = c.avatarUrl
          ? '<img src="' + c.avatarUrl + '" style="width:36px; height:36px; object-fit:cover; border:1px solid rgba(255,59,92,0.55); flex-shrink:0;">'
          : '<div style="width:36px; height:36px; background:#181822; border:1px solid rgba(255,59,92,0.55); display:flex; align-items:center; justify-content:center; font-weight:800; color:#ff3b5c; font-size:0.85rem; flex-shrink:0;">' + ini + '</div>';

        const wordCardHtml = (p.wordTerm || p.wordTrans) ? (
          '<div style="margin:10px 0; padding:10px 12px; background:rgba(255,59,92,0.08); border-left:3px solid #ff3b5c; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">' +
            '<div>' +
              '<div style="font-weight:700; color:#fff; font-size:0.95rem;">' + (p.wordTerm || '') + '</div>' +
              '<div style="color:#d1d5db; font-size:0.84rem; margin-top:2px;">' + (p.wordTrans || '') + '</div>' +
            '</div>' +
            '<button type="button" class="lt-btn-secondary" style="padding:5px 10px; font-size:0.74rem;" ' +
              'onclick="CommunitiesPage.saveWordToDict(\'' + (p.wordTerm || '').replace(/'/g, "\\'") + '\', \'' + (p.wordTrans || '').replace(/'/g, "\\'") + '\')">+ В словарь</button>' +
          '</div>'
        ) : '';

        const imgHtml = p.imageUrl
          ? '<img src="' + p.imageUrl + '" style="width:100%; max-height:480px; object-fit:contain; background:#09090d; border:1px solid rgba(255,255,255,0.08); margin-top:10px;">'
          : '';

        const dateStr = p.createdAtMs
          ? new Date(p.createdAtMs).toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
          : '';

        const commentsListHtml = comments.map((cm, idx) =>
          '<div style="padding:7px 0; border-top:1px solid rgba(255,255,255,0.06); display:flex; justify-content:space-between; gap:8px; font-size:0.8rem;">' +
            '<div><strong style="color:#f3f4f6;">' + (cm.nick || 'Ученик') + ':</strong> <span style="color:#d1d5db;">' + (cm.text || '') + '</span></div>' +
            ((isAdmin || cm.uid === myUid) ? '<button type="button" style="background:none; border:none; color:#f87171; cursor:pointer; font-size:0.75rem;" onclick="CommunitiesPage.deleteComment(\'' + p.id + '\', ' + idx + ')">&times;</button>' : '') +
          '</div>'
        ).join('');

        return (
          '<div style="background:#111116; border:1px solid rgba(255,255,255,0.09); padding:15px; margin-bottom:12px;">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">' +
              '<div style="display:flex; align-items:center; gap:10px;">' +
                postAva +
                '<div>' +
                  '<div style="font-weight:700; color:#fff; font-size:0.9rem;">' + (c.isOfficial || c.wallMode === 'author_only' ? c.title : (p.authorNick || c.title)) + '</div>' +
                  '<div style="font-size:0.72rem; color:#6b7280;">' + dateStr + '</div>' +
                '</div>' +
              '</div>' +
              '<button type="button" class="lt-btn-secondary" style="padding:3px 9px; font-size:0.78rem;" ' +
                'onclick="CommunitiesPage.openPostMenu(this, \'' + commId + '\', \'' + p.id + '\', ' + (canDel ? 'true' : 'false') + ')">&#9662;</button>' +
            '</div>' +
            (p.text ? '<div style="font-size:0.9rem; color:#e5e7eb; line-height:1.5; white-space:pre-wrap;">' + p.text + '</div>' : '') +
            wordCardHtml +
            imgHtml +
            '<div style="display:flex; justify-content:flex-end; align-items:center; gap:14px; margin-top:12px; padding-top:8px; border-top:1px solid rgba(255,255,255,0.06);">' +
              '<button type="button" style="background:none; border:none; cursor:pointer; font-size:0.82rem; color:' + (isLiked ? '#ff3b5c' : '#9ca3af') + ';" ' +
                'onclick="CommunitiesPage.togglePostLike(\'' + p.id + '\')">&#9825; ' + likes.length + '</button>' +
              '<button type="button" style="background:none; border:none; cursor:pointer; font-size:0.82rem; color:#9ca3af;" ' +
                'onclick="CommunitiesPage.toggleCommentsBox(\'' + p.id + '\')">&#128172; ' + comments.length + '</button>' +
            '</div>' +
            '<div id="ltCommComments_' + p.id + '" style="display:' + (comments.length ? 'block' : 'none') + '; margin-top:8px;">' +
              commentsListHtml +
              '<div style="display:flex; gap:8px; margin-top:8px;">' +
                '<input type="text" id="ltCommCommentInp_' + p.id + '" class="lt-input" placeholder="Написать комментарий..." style="flex:1; padding:6px 10px; font-size:0.8rem;" ' +
                  'onkeydown="if(event.key===\'Enter\') CommunitiesPage.addComment(\'' + p.id + '\')">' +
                '<button type="button" class="lt-btn-primary" style="padding:6px 12px; font-size:0.78rem;" onclick="CommunitiesPage.addComment(\'' + p.id + '\')">Отправить</button>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('') : '<div style="padding:34px; text-align:center; background:#111116; border:1px solid rgba(255,255,255,0.08); color:#9ca3af;">На стене сообщества пока нет записей.</div>';
        const coverClickAttr = isAdmin
        ? ''
        : ' style="cursor:pointer;" onclick="CommunitiesPage.openCommunityAlbum(\'' + commId + '\', \'covers\')"';

           root.innerHTML =
             root.innerHTML =
        '<div style="max-width:1680px; width:95%; margin:0 auto; padding:18px 20px;">' +
          '<div style="margin-bottom:12px;">' +
            '<button class="lt-btn-secondary lt-sharp-btn" style="padding:6px 14px; font-size:0.82rem;" onclick="Router.go(\'communities\')">&larr; Все сообщества</button>' +
          '</div>' +

          /* КРУПНАЯ ПАНОРАМНАЯ ОБЛОЖКА 380px */
          '<div style="background:#111116; border:1px solid rgba(255,59,92,0.45); margin-bottom:18px; overflow:hidden;">' +
            '<div class="lt-comm-cover-zone" style="height:380px; ' + coverStyle + '"' + coverClickAttr + '>' +
              coverShadeHtml +
              '<div style="position:absolute; left:0; right:0; bottom:0; background:linear-gradient(to top, rgba(11,11,16,0.98) 14%, rgba(11,11,16,0.72) 65%, transparent 100%); padding:26px 24px 20px 24px; display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:16px;" onclick="event.stopPropagation()">' +
                '<div style="display:flex; align-items:center; gap:20px; min-width:0; flex:1;">' +
                  avaBoxHtml +
                  '<div style="min-width:0;">' +
                                        '<div style="display:flex; align-items:center; gap:10px; flex-wrap:nowrap; margin-bottom:6px;">' +
                      '<h2 style="margin:0; font-size:1.5rem; color:#fff; white-space:nowrap;">' + c.title + '</h2>' +
                      officialBadge +
                    '</div>' +
                    '<div style="font-size:0.88rem; color:#d1d5db; max-width:760px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + (c.description || 'Сообщество для изучения языков') + '</div>' +
                  '</div>' +
                '</div>' +
                '<div style="display:flex; gap:8px; flex-shrink:0;">' +
                  '<button class="' + (isMember ? 'lt-btn-secondary' : 'lt-btn-primary') + ' lt-sharp-btn" style="padding:9px 18px; font-size:0.84rem;" onclick="CommunitiesPage.toggleJoin(\'' + commId + '\')">' +
                    (isMember ? 'Вы подписаны' : 'Подписаться') +
                  '</button>' +
                  '<button type="button" class="lt-btn-secondary lt-sharp-btn" style="padding:9px 13px; font-size:0.84rem;" onclick="CommunitiesPage.openHeaderArrowMenu(this, \'' + commId + '\', ' + (isAdmin ? 'true' : 'false') + ', ' + (isMember ? 'true' : 'false') + ')">&#9662;</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +

          /* СЛЕВА КОЛОНКА 330px (1 -> 2 -> 3), СПРАВА ШИРОКАЯ ЛЕНТА */
          '<div class="lt-comm-page-grid" style="display:grid; grid-template-columns:355px minmax(0, 820px); gap:24px; align-items:start;">' +
            leftColHtml +
            '<div>' +
              showcaseBoxHtml +
              composerHtml +
              postsHtml +
            '</div>' +
          '</div>' +
        '</div>';

    } catch (e) {
      root.innerHTML = '<div style="padding:30px; color:#f87171;">Ошибка загрузки сообщества: ' + e.message + '</div>';
    }
  },

  setWallTab(tabId) {
    this.activeWallTab = tabId;
    Router.renderCurrent();
  },

  onWallSearch(val) {
    this.wallSearch = val;
    Router.renderCurrent();
  },
      toggleWordAttach() {
    const box = document.getElementById('ltCommWordAttach');
    if (!box) return;
    box.style.display = box.style.display === 'none' ? 'grid' : 'none';
  },

  pickPostImage() {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.onchange = (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const max = 1200;
          const sc = Math.min(1, max / img.width, max / img.height);
          const cv = document.createElement('canvas');
          cv.width = Math.round(img.width * sc);
          cv.height = Math.round(img.height * sc);
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          this._pendingPostImg = cv.toDataURL('image/jpeg', 0.88);
          const prev = document.getElementById('ltCommImgPreview');
          if (prev) prev.innerHTML = '<span style="font-size:0.75rem; color:#4ade80;">Фото прикреплено к посту</span>';
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    };
    inp.click();
  },

  async publishPost(commId) {
    if (!AppState.user) return;
    const text = (document.getElementById('ltCommPostText')?.value || '').trim();
    const wordTerm = (document.getElementById('ltCommWordTerm')?.value || '').trim();
    const wordTrans = (document.getElementById('ltCommWordTrans')?.value || '').trim();
    const imageUrl = this._pendingPostImg || '';

    if (!text && !wordTerm && !imageUrl) {
      alert('Добавьте текст, карточку слова или фото.');
      return;
    }

    await window.fbDb.collection('community_posts').add({
      communityId: commId,
      authorUid: AppState.user.uid,
      authorNick: (AppState.profile && AppState.profile.nick) || 'Автор',
      text,
      wordTerm,
      wordTrans,
      imageUrl,
      likes: [],
      createdAtMs: Date.now()
    });

    this._pendingPostImg = '';
    Router.renderCurrent();
  },

  async togglePostLike(postId) {
    if (!AppState.user) return;
    const uid = AppState.user.uid;
    const ref = window.fbDb.collection('community_posts').doc(postId);
    const doc = await ref.get();
    if (!doc.exists) return;
    const likes = Array.isArray(doc.data().likes) ? doc.data().likes : [];
    await ref.update({
      likes: likes.includes(uid)
        ? firebase.firestore.FieldValue.arrayRemove(uid)
        : firebase.firestore.FieldValue.arrayUnion(uid)
    });
    Router.renderCurrent();
  },

  async deletePost(postId) {
    await window.fbDb.collection('community_posts').doc(postId).delete();
    Router.renderCurrent();
  },

    updateMedia(commId, type) {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.onchange = (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = async () => {
          const max = type === 'cover' ? 1600 : 600;
          const sc = Math.min(1, max / img.width, max / img.height);
          const cv = document.createElement('canvas');
          cv.width = Math.round(img.width * sc);
          cv.height = Math.round(img.height * sc);
          const ctx = cv.getContext('2d');
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, cv.width, cv.height);
          const url = cv.toDataURL('image/jpeg', 0.92);

          await window.fbDb.collection('communities').doc(commId).update(
            type === 'cover' ? { coverUrl: url } : { avatarUrl: url }
          );
  
          // Авто-сохранение в системный альбом сообщества («Фото сообщества» или «Обложки сообщества»)
          await window.fbDb.collection('community_photos').add({
            communityId: commId,
            albumType: type === 'cover' ? 'covers' : 'avatars',
            url: url,
            uploadedBy: (AppState.user && AppState.user.uid) || '',
            createdAtMs: Date.now()
          });

          Router.renderCurrent();
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    };
    inp.click();
  },

   openCommunityAlbum(commId, albumId = null) {
    if (window.AlbumsPage) {
      AlbumsPage.openCommunityGallery(commId, albumId);
    }
  },

  openPhotoInAlbum(commId, photoId, albumId) {
    if (window.AlbumsPage) {
      AlbumsPage.openCommunityGallery(commId, albumId || 'wall', photoId);
    }
  },
async archiveShowcasePhoto(photoId) {
    await window.fbDb.collection('community_photos').doc(photoId).update({
      archivedFromShowcase: true
    });
    Router.renderCurrent();
  },

  uploadShowcasePhoto(commId) {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.onchange = (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = async () => {
          const max = 1400;
          const sc = Math.min(1, max / img.width, max / img.height);
          const cv = document.createElement('canvas');
          cv.width = Math.round(img.width * sc);
          cv.height = Math.round(img.height * sc);
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          const url = cv.toDataURL('image/jpeg', 0.9);
          await window.fbDb.collection('community_photos').add({
            communityId: commId,
            albumType: 'showcase',
            url: url,
            archivedFromShowcase: false,
            uploadedBy: (AppState.user && AppState.user.uid) || '',
            createdAtMs: Date.now()
          });
          Router.renderCurrent();
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    };
    inp.click();
  },
  openHeaderArrowMenu(btn, commId, isAdmin, isMember) {
    const items = isAdmin
      ? [
          { title: 'Управление сообществом', sub: 'Настройки, ссылки и разделы', onClick: () => CommunitiesPage.openManageScreen(commId) },
          { title: 'Участники и роли', sub: 'Подписчики и модераторы', onClick: () => CommunitiesPage.openMembersPage(commId) },
          { title: 'Альбомы сообщества', sub: 'Фото профиля и обложки', onClick: () => CommunitiesPage.openCommunityAlbum(commId, 'all') },
          { title: 'Скопировать ссылку', sub: 'Поделиться клубом', onClick: () => CommunitiesPage.copyCommLink(commId) },
          { title: 'Удалить сообщество', danger: true, onClick: () => CommunitiesPage.deleteCommunity(commId) }
        ]
      : [
          { title: 'Участники клуба', sub: 'Посмотреть всех подписчиков', onClick: () => CommunitiesPage.openMembersPage(commId) },
          { title: 'Альбомы сообщества', sub: 'Фотографии и обложки', onClick: () => CommunitiesPage.openCommunityAlbum(commId, 'all') },
          { title: 'Скопировать ссылку', sub: 'Поделиться с друзьями', onClick: () => CommunitiesPage.copyCommLink(commId) },
          ...(isMember ? [{ title: 'Отписаться', danger: true, onClick: () => CommunitiesPage.toggleJoin(commId) }] : [])
        ];
    GlassUI.toggleDropdown(btn, items);
  },

  copyCommLink(commId) {
    const url = window.location.origin + window.location.pathname + '#community?id=' + commId;
    if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
    if (window.WordsPage && WordsPage.showToast) {
      WordsPage.showToast('Ссылка на сообщество скопирована', true);
    } else {
      alert('Ссылка скопирована: ' + url);
    }
  },

   openComposerAttachMenu(btn) {
    GlassUI.toggleDropdown(btn, [
      { title: 'Карточка слова (KO / EN)', sub: 'Слово и перевод', onClick: () => CommunitiesPage.toggleWordAttach() },
      { title: 'Фото или вырезка', sub: 'Загрузить с устройства', onClick: () => CommunitiesPage.pickPostImage() }
    ]);
  },

  toggleCommentsBox(postId) {
    const box = document.getElementById('ltCommComments_' + postId);
    if (!box) return;
    box.style.display = box.style.display === 'none' ? 'block' : 'none';
  },

  async addComment(postId) {
    if (!AppState.user) return;
    const inp = document.getElementById('ltCommCommentInp_' + postId);
    const text = (inp?.value || '').trim();
    if (!text) return;
    const nick = (AppState.profile && AppState.profile.nick) || 'Ученик';
    await window.fbDb.collection('community_posts').doc(postId).update({
      comments: firebase.firestore.FieldValue.arrayUnion({
        uid: AppState.user.uid,
        nick,
        text,
        createdAtMs: Date.now()
      })
    });
    Router.renderCurrent();
  },

  async deleteComment(postId, idx) {
    const ref = window.fbDb.collection('community_posts').doc(postId);
    const doc = await ref.get();
    if (!doc.exists) return;
    const arr = Array.isArray(doc.data().comments) ? [...doc.data().comments] : [];
    arr.splice(idx, 1);
    await ref.update({ comments: arr });
    Router.renderCurrent();
  },

  async saveWordToDict(term, trans) {
    if (!AppState.user || !term) return;
    try {
      await window.fbDb.collection('words').add({
        uid: AppState.user.uid,
        word: term,
        translation: trans || '',
        lang: /[가-힣]/.test(term) ? 'ko' : 'en',
        status: 'new',
        createdAtMs: Date.now()
      });
      if (window.WordsPage && WordsPage.showToast) {
        WordsPage.showToast('Слово «' + term + '» сохранено в ваш словарь!', true);
      } else {
        alert('Слово «' + term + '» добавлено в ваш словарь!');
      }
    } catch (e) {
      alert('Не удалось сохранить слово: ' + e.message);
    }
  },

  openPostMenu(btn, commId, postId, canDel) {
    const items = [
      { title: 'Сохранить к себе', sub: 'На стену или в сообщения', onClick: () => CommunitiesPage.openSavePostModal(commId, postId) },
      { title: 'Пожаловаться', sub: 'Отправить заявку администратору', onClick: () => CommunitiesPage.openReportModal(commId, postId) }
    ];
    if (canDel) {
      items.push({ title: 'Удалить запись', danger: true, onClick: () => CommunitiesPage.deletePost(postId) });
    }
    GlassUI.toggleDropdown(btn, items);
  },

  openSavePostModal(commId, postId) {
    if (!AppState.user) return;
    const html =
      '<div style="display:grid; gap:10px;">' +
        '<button type="button" class="lt-btn-primary" style="padding:10px; text-align:left;" onclick="CommunitiesPage.repostToWall(\'' + commId + '\', \'' + postId + '\')">' +
          '<strong>На стену профиля</strong><div style="font-size:0.75rem; opacity:0.85;">Опубликовать запись у себя на странице</div>' +
        '</button>' +
        '<button type="button" class="lt-btn-secondary" style="padding:10px; text-align:left;" onclick="CommunitiesPage.sendPostToMessages(\'' + commId + '\', \'' + postId + '\')">' +
          '<strong>В личные сообщения</strong><div style="font-size:0.75rem; color:#9ca3af;">Сохранить в диалог «Избранное»</div>' +
        '</button>' +
      '</div>';
    GlassUI.openModal('Сохранить запись к себе', html, '<button class="lt-btn-secondary" onclick="GlassUI.closeModal()">Отмена</button>');
  },

  async repostToWall(commId, postId) {
    const pDoc = await window.fbDb.collection('community_posts').doc(postId).get();
    const cDoc = await window.fbDb.collection('communities').doc(commId).get();
    if (!pDoc.exists) return;
    const p = pDoc.data();
    const cTitle = cDoc.exists ? cDoc.data().title : 'Сообщество';
    const body = 'Репост из клуба «' + cTitle + '»:\n' + (p.text || '') + (p.wordTerm ? '\n' + p.wordTerm + ' — ' + (p.wordTrans || '') : '');

    await window.fbDb.collection('posts').add({
      authorUid: AppState.user.uid,
      authorNick: (AppState.profile && AppState.profile.nick) || 'Ученик',
      authorAvatar: (AppState.profile && AppState.profile.avatarUrl) || '',
      text: body.trim(),
      imageUrl: p.imageUrl || '',
      likes: [],
      comments: [],
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      createdAtMs: Date.now()
    });
    GlassUI.closeModal();
    alert('Запись сохранена на вашу стену!');
  },

  async sendPostToMessages(commId, postId) {
    const pDoc = await window.fbDb.collection('community_posts').doc(postId).get();
    const cDoc = await window.fbDb.collection('communities').doc(commId).get();
    if (!pDoc.exists) return;
    const p = pDoc.data();
    const cTitle = cDoc.exists ? cDoc.data().title : 'Сообщество';
    const uid = AppState.user.uid;
    const selfThreadId = uid + '_' + uid;

    await window.fbDb.collection('threads').doc(selfThreadId).set({
      participants: [uid],
      isGroup: false,
      lastText: 'Сохранено из клуба «' + cTitle + '»',
      lastSender: uid,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      readBy: { [uid]: true }
    }, { merge: true });

    await window.fbDb.collection('threads').doc(selfThreadId).collection('messages').add({
      senderUid: uid,
      text: 'Из сообщества «' + cTitle + '»:\n' + (p.text || ''),
      imageUrl: p.imageUrl || '',
      wordCard: p.wordTerm ? (p.wordTerm + ' — ' + (p.wordTrans || '')) : '',
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    GlassUI.closeModal();
    alert('Запись отправлена в ваши личные сообщения!');
  },

  openReportModal(commId, postId) {
    if (!AppState.user) return;
    const autoLink = window.location.origin + window.location.pathname + '#community?id=' + commId + '&post=' + postId;
    const html =
      '<div style="display:grid; gap:10px; text-align:left;">' +
        '<div>' +
          '<label class="lt-label">Ссылка на запись (заполнена автоматически)</label>' +
          '<input type="text" id="ltRepLink" class="lt-input" value="' + autoLink + '" readonly style="color:#9ca3af;">' +
        '</div>' +
        '<div>' +
          '<label class="lt-label">Причина жалобы</label>' +
          '<select id="ltRepReason" class="lt-input">' +
            '<option value="Спам или реклама">Спам или реклама</option>' +
            '<option value="Оскорбления или токсичность">Оскорбления или токсичность</option>' +
            '<option value="Нарушение правил платформы">Нарушение правил платформы</option>' +
            '<option value="Неприемлемый контент">Неприемлемый контент</option>' +
          '</select>' +
        '</div>' +
        '<div>' +
          '<label class="lt-label">Комментарий для администратора</label>' +
          '<textarea id="ltRepDetails" rows="3" class="lt-input" placeholder="Опишите суть нарушения..."></textarea>' +
        '</div>' +
      '</div>';

    GlassUI.openModal(
      'Пожаловаться на запись',
      html,
      '<button class="lt-btn-secondary" onclick="GlassUI.closeModal()">Отмена</button>' +
      '<button class="lt-btn-primary" onclick="CommunitiesPage.submitReport(\'' + commId + '\', \'' + postId + '\')">Отправить</button>'
    );
  },

  async submitReport(commId, postId) {
    const reason = document.getElementById('ltRepReason')?.value || 'Нарушение правил';
    const details = (document.getElementById('ltRepDetails')?.value || '').trim();
    const myUid = AppState.user.uid;

    // Находим аккаунт администратора платформы
    let adminUid = '';
    const admSnap = await window.fbDb.collection('users').where('isAdmin', '==', true).limit(1).get();
    if (!admSnap.empty) {
      adminUid = admSnap.docs[0].id;
    } else {
      const cDoc = await window.fbDb.collection('communities').doc(commId).get();
      adminUid = cDoc.exists ? cDoc.data().ownerUid : '';
    }
    if (!adminUid) {
      alert('Не удалось найти аккаунт администратора.');
      return;
    }

    const threadId = [myUid, adminUid].sort().join('_');
    const cDoc = await window.fbDb.collection('communities').doc(commId).get();
    const cTitle = cDoc.exists ? cDoc.data().title : 'Сообщество';

    await window.fbDb.collection('threads').doc(threadId).set({
      participants: [myUid, adminUid],
      isGroup: false,
      lastText: 'Жалоба на запись в клубе «' + cTitle + '»',
      lastSender: myUid,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      readBy: { [myUid]: true, [adminUid]: false }
    }, { merge: true });

    await window.fbDb.collection('threads').doc(threadId).collection('messages').add({
      senderUid: myUid,
      text: '',
      reportCard: {
        commId,
        postId,
        linkLabel: cTitle,
        reason,
        details,
        status: 'pending',
        createdAtMs: Date.now()
      },
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    GlassUI.closeModal();
    alert('Жалоба отправлена администратору! Статус в диалоге: «На рассмотрении» до ответа администратора.');
  },
  async openAboutModal(commId) {
    const doc = await window.fbDb.collection('communities').doc(commId).get();
    if (!doc.exists) return;
    const c = doc.data();
    const dateCreated = c.createdAtMs
      ? new Date(c.createdAtMs).toLocaleDateString('ru-RU', { day: '2-digit', month: 'long', year: 'numeric' })
      : 'Недавно';

    const adminUids = Array.from(new Set([c.ownerUid, ...(Array.isArray(c.admins) ? c.admins : [])].filter(Boolean)));
    const adminsList = await Promise.all(adminUids.map(async (uid) => {
      try {
        const uDoc = await window.fbDb.collection('users').doc(uid).get();
        const ud = uDoc.exists ? uDoc.data() : {};
        return { uid, nick: ud.nick || 'Администратор', role: uid === c.ownerUid ? 'Создатель' : 'Редактор' };
      } catch (e) {
        return { uid, nick: 'Администратор', role: 'Администратор' };
      }
    }));

    const links = Array.isArray(c.links) ? c.links.filter(l => l && l.title && l.url) : [];
    const linksHtml = links.length
      ? '<div style="margin-top:12px; padding-top:10px; border-top:1px solid rgba(255,255,255,0.08);">' +
          '<div style="font-size:0.76rem; color:#9ca3af; margin-bottom:6px;">Ссылки сообщества</div>' +
          links.map(l =>
            '<a href="' + l.url + '" target="_blank" rel="noopener" style="display:block; padding:6px 10px; margin-bottom:5px; background:#16161f; border:1px solid rgba(255,59,92,0.35); color:#ff3b5c; font-size:0.8rem; text-decoration:none;">' + l.title + ' &nearr;</a>'
          ).join('') +
        '</div>'
      : '';

    const adminsHtml =
      '<div style="margin-top:12px; padding-top:10px; border-top:1px solid rgba(255,255,255,0.08);">' +
        '<div style="font-size:0.76rem; color:#9ca3af; margin-bottom:8px;">Управленцы и контакты</div>' +
        adminsList.map(a =>
          '<div style="display:flex; align-items:center; justify-content:space-between; padding:6px 8px; margin-bottom:6px; background:#16161f; border:1px solid rgba(255,255,255,0.08); cursor:pointer;" ' +
            'onclick="GlassUI.closeModal(); Router.go(\'profile\', { uid: \'' + a.uid + '\' })">' +
            '<span style="font-weight:700; color:#fff; font-size:0.82rem;">' + a.nick + '</span>' +
            '<span style="font-size:0.72rem; color:#ff3b5c;">' + a.role + ' &rarr;</span>' +
          '</div>'
        ).join('') +
      '</div>';

    const html =
      '<div style="text-align:left;">' +
        '<div style="font-size:0.86rem; color:#e5e7eb; line-height:1.5; margin-bottom:10px;">' + (c.description || 'Описание не указано.') + '</div>' +
        '<div style="font-size:0.78rem; color:#9ca3af;">Дата создания: <strong style="color:#fff;">' + dateCreated + '</strong></div>' +
        linksHtml +
        adminsHtml +
      '</div>';

    GlassUI.openModal('Подробная информация', html, '<button class="lt-btn-secondary" onclick="GlassUI.closeModal()">Закрыть</button>');
  },

  async openMembersPage(commId) {
    const doc = await window.fbDb.collection('communities').doc(commId).get();
    if (!doc.exists) return;
    const members = Array.isArray(doc.data().members) ? doc.data().members : [];
    const profiles = await Promise.all(members.map(async (uid) => {
      try {
        const uDoc = await window.fbDb.collection('users').doc(uid).get();
        const ud = uDoc.exists ? uDoc.data() : {};
        return { uid, nick: ud.nick || 'Ученик', avatarUrl: ud.avatarUrl || '' };
      } catch (e) {
        return { uid, nick: 'Ученик', avatarUrl: '' };
      }
    }));

    const grid = profiles.map(p => {
      const ava = p.avatarUrl
        ? '<img src="' + p.avatarUrl + '" style="width:52px; height:52px; object-fit:cover; border:1px solid rgba(255,59,92,0.5);">'
        : '<div style="width:52px; height:52px; background:#181822; border:1px solid rgba(255,59,92,0.5); display:flex; align-items:center; justify-content:center; font-weight:700; color:#ff3b5c;">' + (p.nick || 'У').slice(0, 1).toUpperCase() + '</div>';
      return (
        '<div style="display:flex; align-items:center; gap:10px; padding:8px; background:#16161f; border:1px solid rgba(255,255,255,0.08); cursor:pointer;" ' +
          'onclick="GlassUI.closeModal(); Router.go(\'profile\', { uid: \'' + p.uid + '\' })">' +
          ava +
          '<div style="font-weight:700; color:#fff; font-size:0.84rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + p.nick + '</div>' +
        '</div>'
      );
    }).join('');

    GlassUI.openModal(
      'Участники сообщества (' + profiles.length + ')',
      '<div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:8px; max-height:380px; overflow-y:auto;">' + grid + '</div>',
      '<button class="lt-btn-secondary" onclick="GlassUI.closeModal()">Закрыть</button>'
    );
  },

  openAllSectionsModal(commId) {
    const html =
      '<div style="display:grid; gap:8px;">' +
        '<button type="button" class="lt-btn-secondary" style="padding:10px; text-align:left;" onclick="GlassUI.closeModal(); CommunitiesPage.openCommunityAlbum(\'' + commId + '\', \'all\')">Фото и альбомы сообщества</button>' +
        '<button type="button" class="lt-btn-secondary" style="padding:10px; text-align:left;" onclick="GlassUI.closeModal(); CommunitiesPage.setWallTab(\'words\')">Карточки слов и разборы</button>' +
        '<button type="button" class="lt-btn-secondary" style="padding:10px; text-align:left;" onclick="GlassUI.closeModal(); CommunitiesPage.setWallTab(\'media\')">Вырезки и медиа</button>' +
      '</div>';
    GlassUI.openModal('Все разделы сообщества', html, '<button class="lt-btn-secondary" onclick="GlassUI.closeModal()">Закрыть</button>');
  },

   async openManageScreen(commId, tab = 'main') {
    const root = document.getElementById('appRoot');
    if (!root) return;
    const doc = await window.fbDb.collection('communities').doc(commId).get();
    if (!doc.exists) return;
    const c = doc.data();
    const links = Array.isArray(c.links) ? c.links : [];
    const admins = Array.isArray(c.admins) ? c.admins : [];
    const members = Array.isArray(c.members) ? c.members : [];

    const navItems = [
      { id: 'main', label: 'Основное' },
      { id: 'sections', label: 'Стена и разделы' },
      { id: 'links', label: 'Ссылки и навигация' },
      { id: 'members', label: 'Участники и роли' },
      { id: 'comments', label: 'Комментарии' },
      { id: 'danger', label: 'Удаление сообщества', danger: true }
    ];

    const navHtml = navItems.map(item => {
      const isActive = tab === item.id;
      const borderLeft = isActive ? 'border-left:3px solid #ff3b5c;' : 'border-left:3px solid transparent;';
      const bg = isActive ? 'background:#1a1a24;' : 'background:transparent;';
      const color = item.danger ? 'color:#f87171;' : (isActive ? 'color:#ffffff; font-weight:700;' : 'color:#d1d5db;');

      return (
        '<button type="button" style="width:100%; text-align:left; padding:12px 14px; font-size:0.86rem; ' +
        'border:none; border-radius:0 !important; cursor:pointer; transition:background 0.15s; ' +
        borderLeft + bg + color + '" ' +
        'onmouseover="if(!' + isActive + ') this.style.background=\'#16161f\'" ' +
        'onmouseout="if(!' + isActive + ') this.style.background=\'transparent\'" ' +
        'onclick="CommunitiesPage.openManageScreen(\'' + commId + '\', \'' + item.id + '\')">' +
          item.label +
        '</button>'
      );
    }).join('');

    const ini = (c.title || 'К').slice(0, 2).toUpperCase();
    const miniAvaHtml = c.avatarUrl
      ? '<img src="' + c.avatarUrl + '" style="width:42px; height:42px; object-fit:cover; border:1px solid rgba(255,59,92,0.5); border-radius:0 !important; flex-shrink:0;">'
      : '<div style="width:42px; height:42px; background:#181822; border:1px solid rgba(255,59,92,0.5); border-radius:0 !important; display:flex; align-items:center; justify-content:center; font-weight:800; color:#ff3b5c; flex-shrink:0;">' + ini + '</div>';

    let rightPanel = '';

    if (tab === 'main') {
      const cat = c.category || 'general';
      rightPanel =
        '<div style="display:grid; gap:18px;">' +
          '<div style="font-size:1.05rem; font-weight:800; color:#fff; padding-bottom:12px; border-bottom:1px solid rgba(255,255,255,0.08);">Основная информация</div>' +
          '<div style="display:grid; gap:14px; max-width:720px;">' +
            '<div>' +
              '<label class="lt-label" style="display:block; margin-bottom:6px;">Название сообщества *</label>' +
              '<input type="text" id="ltMngTitle" class="lt-input" style="border-radius:0 !important; width:100%;" value="' + (c.title || '').replace(/"/g, '&quot;') + '">' +
            '</div>' +
            '<div>' +
              '<label class="lt-label" style="display:block; margin-bottom:6px;">Описание *</label>' +
              '<textarea id="ltMngDesc" rows="4" class="lt-input" style="border-radius:0 !important; width:100%; resize:vertical;">' + (c.description || '') + '</textarea>' +
            '</div>' +
            '<div style="display:grid; grid-template-columns:1fr 1fr; gap:14px;">' +
              '<div>' +
                '<label class="lt-label" style="display:block; margin-bottom:6px;">Тематика / Направление</label>' +
                '<select id="ltMngCategory" class="lt-input" style="border-radius:0 !important; width:100%;">' +
                  '<option value="korean"' + (cat === 'korean' ? ' selected' : '') + '>Корейский язык</option>' +
                  '<option value="english"' + (cat === 'english' ? ' selected' : '') + '>Английский язык</option>' +
                  '<option value="blog"' + (cat === 'blog' ? ' selected' : '') + '>Блог</option>' +
                  '<option value="interests"' + (cat === 'interests' ? ' selected' : '') + '>Сообщество по интересам</option>' +
                  '<option value="general"' + (cat === 'general' ? ' selected' : '') + '>Общее / Мультиязычное</option>' +
                '</select>' +
              '</div>' +
              '<div>' +
                '<label class="lt-label" style="display:block; margin-bottom:6px;">Тип доступа</label>' +
                '<select id="ltMngPrivacy" class="lt-input" style="border-radius:0 !important; width:100%;">' +
                  '<option value="public"' + (c.privacy !== 'private' ? ' selected' : '') + '>Открытое (вступают все)</option>' +
                  '<option value="private"' + (c.privacy === 'private' ? ' selected' : '') + '>Закрытое (по приглашению / заявкам)</option>' +
                '</select>' +
              '</div>' +
            '</div>' +
            '<div style="padding-top:10px; border-top:1px solid rgba(255,255,255,0.08);">' +
              '<div class="lt-label" style="margin-bottom:8px;">Оформление страницы</div>' +
              '<div style="display:flex; gap:10px; flex-wrap:wrap;">' +
                '<button type="button" class="lt-btn-secondary" style="border-radius:0 !important; padding:8px 14px; font-size:0.82rem;" onclick="CommunitiesPage.updateMedia(\'' + commId + '\', \'cover\')">Обновить обложку (1600×380)</button>' +
                '<button type="button" class="lt-btn-secondary" style="border-radius:0 !important; padding:8px 14px; font-size:0.82rem;" onclick="CommunitiesPage.updateMedia(\'' + commId + '\', \'avatar\')">Обновить аватар сообщества</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div style="padding-top:12px; border-top:1px solid rgba(255,255,255,0.08);">' +
            '<button type="button" class="lt-btn-primary" style="border-radius:0 !important; padding:10px 22px; font-size:0.86rem;" onclick="CommunitiesPage.saveManageSettings(\'' + commId + '\', \'main\')">Сохранить изменения</button>' +
          '</div>' +
        '</div>';

    } else if (tab === 'sections') {
      const renderToggleRow = (id, title, desc, checked) =>
        '<label style="display:flex; align-items:center; justify-content:space-between; gap:16px; padding:12px 14px; background:#16161f; border:1px solid rgba(255,255,255,0.07); cursor:pointer;">' +
          '<div>' +
            '<div style="font-size:0.88rem; font-weight:700; color:#fff;">' + title + '</div>' +
            '<div style="font-size:0.78rem; color:#9ca3af; margin-top:2px;">' + desc + '</div>' +
          '</div>' +
          '<input type="checkbox" id="' + id + '" style="width:18px; height:18px; accent-color:#ff3b5c; border-radius:0 !important; cursor:pointer;"' + (checked ? ' checked' : '') + '>' +
        '</label>';

      rightPanel =
        '<div style="display:grid; gap:18px;">' +
          '<div style="font-size:1.05rem; font-weight:800; color:#fff; padding-bottom:12px; border-bottom:1px solid rgba(255,255,255,0.08);">Стена и разделы</div>' +
          '<div style="max-width:720px; display:grid; gap:16px;">' +
            '<div>' +
              '<label class="lt-label" style="display:block; margin-bottom:6px;">Кто может публиковать записи на стене</label>' +
              '<select id="ltMngWall" class="lt-input" style="border-radius:0 !important; width:100%;">' +
                '<option value="author_only"' + (c.wallMode === 'author_only' ? ' selected' : '') + '>Только администрация и редакторы</option>' +
                '<option value="open"' + (c.wallMode === 'open' ? ' selected' : '') + '>Открытая стена (все подписчики)</option>' +
              '</select>' +
            '</div>' +
            '<div>' +
              '<div class="lt-label" style="margin-bottom:8px;">Активные модули в левом блоке сообщества</div>' +
              '<div style="display:grid; gap:8px;">' +
                renderToggleRow('ltSecWords', 'Карточки слов', 'Лексика, разборы фраз и сохранение в личный словарь', c.secWords !== false) +
                renderToggleRow('ltSecAlbums', 'Фото и альбомы', 'Галерея сообщества, витрина фотографий и обложки', c.secAlbums !== false) +
                renderToggleRow('ltSecMedia', 'Вырезки и медиа', 'Посты с изображениями, скриншотами и наглядными материалами', c.secMedia !== false) +
                renderToggleRow('ltSecDiscussions', 'Обсуждения', 'Тематические ветки для вопросов и общения участников', c.secDiscussions === true) +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div style="padding-top:12px; border-top:1px solid rgba(255,255,255,0.08);">' +
            '<button type="button" class="lt-btn-primary" style="border-radius:0 !important; padding:10px 22px; font-size:0.86rem;" onclick="CommunitiesPage.saveManageSettings(\'' + commId + '\', \'sections\')">Сохранить настройки разделов</button>' +
          '</div>' +
        '</div>';
    } else if (tab === 'links') {
      const linkRows = [0, 1, 2, 3].map(idx => {
        const item = links[idx] || { title: '', url: '' };
        return (
          '<div style="display:grid; grid-template-columns:1fr 1.4fr; gap:10px;">' +
            '<input type="text" id="ltLinkT' + idx + '" class="lt-input" style="border-radius:0 !important;" placeholder="Название ссылки ' + (idx + 1) + '" value="' + (item.title || '').replace(/"/g, '&quot;') + '">' +
            '<input type="text" id="ltLinkU' + idx + '" class="lt-input" style="border-radius:0 !important;" placeholder="https://..." value="' + (item.url || '').replace(/"/g, '&quot;') + '">' +
          '</div>'
        );
      }).join('');

      rightPanel =
        '<div style="display:grid; gap:18px;">' +
          '<div style="font-size:1.05rem; font-weight:800; color:#fff; padding-bottom:12px; border-bottom:1px solid rgba(255,255,255,0.08);">Ссылки и навигация</div>' +
          '<div style="font-size:0.82rem; color:#9ca3af;">Добавьте ссылки на учебные материалы, грамматику, соцсети или правила клуба. Пустые строки скрываются.</div>' +
          '<div style="display:grid; gap:10px; max-width:720px;">' + linkRows + '</div>' +
          '<div style="padding-top:12px; border-top:1px solid rgba(255,255,255,0.08);">' +
            '<button type="button" class="lt-btn-primary" style="border-radius:0 !important; padding:10px 22px; font-size:0.86rem;" onclick="CommunitiesPage.saveManageSettings(\'' + commId + '\', \'links\')">Сохранить ссылки</button>' +
          '</div>' +
        '</div>';

    } else if (tab === 'members') {
      const profiles = await Promise.all(members.map(async (uid) => {
        try {
          const uDoc = await window.fbDb.collection('users').doc(uid).get();
          const ud = uDoc.exists ? uDoc.data() : {};
          return { uid, nick: ud.nick || 'Ученик', avatarUrl: ud.avatarUrl || '' };
        } catch (e) {
          return { uid, nick: 'Ученик', avatarUrl: '' };
        }
      }));

      const membersRowsHtml = profiles.length
        ? profiles.map(p => {
            const isOwner = p.uid === c.ownerUid;
            const isEditor = admins.includes(p.uid);
            const roleBadge = isOwner
              ? '<span style="font-size:0.72rem; padding:2px 6px; background:rgba(255,59,92,0.18); color:#ff3b5c; border:1px solid rgba(255,59,92,0.4);">Создатель</span>'
              : (isEditor
                  ? '<span style="font-size:0.72rem; padding:2px 6px; background:rgba(59,130,246,0.18); color:#60a5fa; border:1px solid rgba(59,130,246,0.4);">Редактор</span>'
                  : '<span style="font-size:0.72rem; color:#9ca3af;">Участник</span>');

            const ava = p.avatarUrl
              ? '<img src="' + p.avatarUrl + '" style="width:38px; height:38px; object-fit:cover; border-radius:0 !important;">'
              : '<div style="width:38px; height:38px; background:#181822; border:1px solid rgba(255,255,255,0.12); display:flex; align-items:center; justify-content:center; font-weight:700; color:#fff;">' + (p.nick || 'У').slice(0, 1).toUpperCase() + '</div>';

            const actions = isOwner ? '' : (
              '<div style="display:flex; gap:8px;">' +
                '<button type="button" class="lt-btn-secondary" style="border-radius:0 !important; padding:6px 10px; font-size:0.76rem;" onclick="CommunitiesPage.toggleEditorRole(\'' + commId + '\', \'' + p.uid + '\')">' +
                  (isEditor ? 'Снять редактора' : 'Назначить редактором') +
                '</button>' +
                '<button type="button" class="lt-btn-secondary" style="border-radius:0 !important; padding:6px 10px; font-size:0.76rem; color:#f87171; border-color:rgba(248,113,113,0.35);" onclick="CommunitiesPage.kickMember(\'' + commId + '\', \'' + p.uid + '\')">' +
                  'Исключить' +
                '</button>' +
              '</div>'
            );

            return (
              '<div style="display:flex; align-items:center; justify-content:space-between; gap:12px; padding:10px 12px; background:#16161f; border:1px solid rgba(255,255,255,0.07);">' +
                '<div style="display:flex; align-items:center; gap:12px;">' +
                  ava +
                  '<div>' +
                    '<div style="font-size:0.88rem; font-weight:700; color:#fff;">' + p.nick + '</div>' +
                    '<div style="margin-top:2px;">' + roleBadge + '</div>' +
                  '</div>' +
                '</div>' +
                actions +
              '</div>'
            );
          }).join('')
        : '<div style="font-size:0.84rem; color:#9ca3af;">В сообществе пока нет участников.</div>';

      rightPanel =
        '<div style="display:grid; gap:18px;">' +
          '<div style="font-size:1.05rem; font-weight:800; color:#fff; padding-bottom:12px; border-bottom:1px solid rgba(255,255,255,0.08);">Участники и роли (' + profiles.length + ')</div>' +
          '<div style="display:grid; gap:8px; max-width:780px;">' + membersRowsHtml + '</div>' +
        '</div>';

    } else if (tab === 'comments') {
      const stopWordsStr = Array.isArray(c.commentStopWords) ? c.commentStopWords.join(', ') : '';
      rightPanel =
        '<div style="display:grid; gap:18px;">' +
          '<div style="font-size:1.05rem; font-weight:800; color:#fff; padding-bottom:12px; border-bottom:1px solid rgba(255,255,255,0.08);">Комментарии и модерация</div>' +
          '<div style="max-width:720px; display:grid; gap:16px;">' +
            '<label style="display:flex; align-items:center; justify-content:space-between; gap:16px; padding:12px 14px; background:#16161f; border:1px solid rgba(255,255,255,0.07); cursor:pointer;">' +
              '<div>' +
                '<div style="font-size:0.88rem; font-weight:700; color:#fff;">Комментарии под записями</div>' +
                '<div style="font-size:0.78rem; color:#9ca3af; margin-top:2px;">Разрешить подписчикам комментировать посты сообщества</div>' +
              '</div>' +
              '<input type="checkbox" id="ltMngCommentsEnabled" style="width:18px; height:18px; accent-color:#ff3b5c; border-radius:0 !important; cursor:pointer;"' + (c.commentsEnabled !== false ? ' checked' : '') + '>' +
            '</label>' +
            '<div>' +
              '<label class="lt-label" style="display:block; margin-bottom:6px;">Фильтр стоп-слов (через запятую)</label>' +
              '<textarea id="ltMngStopWords" rows="3" class="lt-input" style="border-radius:0 !important; width:100%;" placeholder="спам, реклама, ссылка...">' + stopWordsStr + '</textarea>' +
            '</div>' +
          '</div>' +
          '<div style="padding-top:12px; border-top:1px solid rgba(255,255,255,0.08);">' +
            '<button type="button" class="lt-btn-primary" style="border-radius:0 !important; padding:10px 22px; font-size:0.86rem;" onclick="CommunitiesPage.saveManageSettings(\'' + commId + '\', \'comments\')">Сохранить настройки модерации</button>' +
          '</div>' +
        '</div>';

      } else {
      const safeTitle = (c.title || '').replace(/"/g, '&quot;');
      rightPanel = c.isOfficial
        ? '<div style="display:grid; gap:18px;">' +
            '<div style="font-size:1.05rem; font-weight:800; color:#f87171; padding-bottom:12px; border-bottom:1px solid rgba(255,255,255,0.08);">Удаление сообщества</div>' +
            '<div style="padding:16px; background:#16161f; border:1px solid rgba(255,255,255,0.1); max-width:640px; color:#d1d5db; font-size:0.84rem;">' +
              'Официальное сообщество защищено от удаления через интерфейс.' +
            '</div>' +
          '</div>'
        : '<div style="display:grid; gap:18px;">' +
            '<div style="font-size:1.05rem; font-weight:800; color:#f87171; padding-bottom:12px; border-bottom:1px solid rgba(255,255,255,0.08);">Удаление сообщества</div>' +
            '<div style="padding:16px; background:rgba(153,27,27,0.16); border:1px solid rgba(248,113,113,0.4); max-width:640px;">' +
              '<div style="font-size:0.9rem; font-weight:700; color:#fca5a5; margin-bottom:6px;">Это действие необратимо</div>' +
              '<div style="font-size:0.82rem; color:#d1d5db; line-height:1.5;">Чтобы разблокировать кнопку удаления, введите точное название сообщества: <strong style="color:#fff;">' + safeTitle + '</strong></div>' +
            '</div>' +
            '<div style="max-width:640px;">' +
              '<input type="text" id="ltDelConfirmInput" class="lt-input" style="border-radius:0 !important; width:100%;" placeholder="Введите название сообщества для подтверждения" ' +
              'oninput="const btn=document.getElementById(\'ltDelConfirmBtn\'); const ok=this.value.trim()===this.dataset.expected; btn.disabled=!ok; btn.style.opacity=ok?\'1\':\'0.35\'; btn.style.cursor=ok?\'pointer\':\'not-allowed\';" ' +
              'data-expected="' + safeTitle + '">' +
            '</div>' +
            '<div>' +
              '<button type="button" id="ltDelConfirmBtn" disabled class="lt-btn-primary" style="border-radius:0 !important; padding:10px 22px; font-size:0.86rem; background:#991b1b; opacity:0.35; cursor:not-allowed;" onclick="CommunitiesPage.deleteCommunity(\'' + commId + '\')">Удалить сообщество навсегда</button>' +
            '</div>' +
          '</div>';
    }

    root.innerHTML =
      '<div style="max-width:1440px; width:95%; margin:0 auto; padding:24px 0;">' +
        '<div class="lt-comm-manage-grid" style="display:grid; grid-template-columns:280px minmax(0, 1fr); gap:24px; align-items:start;">' +
          '<div style="background:#111116; border:1px solid rgba(255,255,255,0.09); border-radius:0 !important;">' +
            '<div style="padding:16px; border-bottom:1px solid rgba(255,255,255,0.08); display:flex; align-items:center; gap:12px;">' +
              miniAvaHtml +
              '<div style="min-width:0;">' +
                '<div style="font-weight:800; font-size:0.9rem; color:#fff; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + (c.title || 'Сообщество') + '</div>' +
                '<a href="javascript:void(0)" style="display:inline-block; margin-top:4px; font-size:0.78rem; color:#9ca3af; text-decoration:none;" onmouseover="this.style.color=\'#ff3b5c\'" onmouseout="this.style.color=\'#9ca3af\'" onclick="Router.go(\'community\', { id: \'' + commId + '\' })">← Вернуться на страницу</a>' +
              '</div>' +
            '</div>' +
            '<div style="padding:8px 0; display:flex; flex-direction:column;">' +
              navHtml +
            '</div>' +
          '</div>' +
          '<div style="background:#111116; border:1px solid rgba(255,255,255,0.09); border-radius:0 !important; padding:24px; min-height:460px;">' +
            rightPanel +
          '</div>' +
        '</div>' +
      '</div>';
  },
  async saveManageSettings(commId, tab) {
    const upd = {};
    if (tab === 'main') {
      const title = (document.getElementById('ltMngTitle')?.value || '').trim();
      const description = (document.getElementById('ltMngDesc')?.value || '').trim();
      if (!title || !description) {
        alert('Название и описание сообщества обязательны.');
        return;
      }
      upd.title = title;
      upd.description = description;
      upd.category = document.getElementById('ltMngCategory')?.value || 'general';
      upd.privacy = document.getElementById('ltMngPrivacy')?.value || 'public';
    } else if (tab === 'sections') {
      upd.wallMode = document.getElementById('ltMngWall')?.value || 'author_only';
      upd.secAlbums = !!document.getElementById('ltSecAlbums')?.checked;
      upd.secWords = !!document.getElementById('ltSecWords')?.checked;
      upd.secMedia = !!document.getElementById('ltSecMedia')?.checked;
      upd.secDiscussions = !!document.getElementById('ltSecDiscussions')?.checked;
    } else if (tab === 'links') {
      upd.links = [0, 1, 2, 3].map(idx => ({
        title: (document.getElementById('ltLinkT' + idx)?.value || '').trim(),
        url: (document.getElementById('ltLinkU' + idx)?.value || '').trim()
      })).filter(x => x.title && x.url);
    } else if (tab === 'comments') {
      upd.commentsEnabled = !!document.getElementById('ltMngCommentsEnabled')?.checked;
      const rawStop = (document.getElementById('ltMngStopWords')?.value || '').trim();
      upd.commentStopWords = rawStop
        ? rawStop.split(',').map(s => s.trim().toLowerCase()).filter(Boolean)
        : [];
    }

    await window.fbDb.collection('communities').doc(commId).update(upd);
    if (window.WordsPage && WordsPage.showToast) {
      WordsPage.showToast('Настройки сообщества сохранены!', true);
    } else {
      alert('Настройки сообщества сохранены!');
    }
    this.openManageScreen(commId, tab);
  },

  async toggleEditorRole(commId, targetUid) {
    const ref = window.fbDb.collection('communities').doc(commId);
    const doc = await ref.get();
    if (!doc.exists) return;
    const admins = Array.isArray(doc.data().admins) ? doc.data().admins : [];
    if (admins.includes(targetUid)) {
      await ref.update({ admins: firebase.firestore.FieldValue.arrayRemove(targetUid) });
    } else {
      await ref.update({ admins: firebase.firestore.FieldValue.arrayUnion(targetUid) });
    }
    this.openManageScreen(commId, 'members');
  },

  async kickMember(commId, targetUid) {
    if (!confirm('Исключить участника из сообщества?')) return;
    const ref = window.fbDb.collection('communities').doc(commId);
    await ref.update({
      members: firebase.firestore.FieldValue.arrayRemove(targetUid),
      admins: firebase.firestore.FieldValue.arrayRemove(targetUid)
    });
    this.openManageScreen(commId, 'members');
  },

    async deleteCommunity(commId) {
    const inp = document.getElementById('ltDelConfirmInput');
    if (!inp || inp.value.trim() !== inp.dataset.expected) {
      alert('Введите точное название сообщества для подтверждения.');
      return;
    }
    if (!confirm('Последнее предупреждение: удалить сообщество навсегда?')) return;
    await window.fbDb.collection('communities').doc(commId).delete();
    Router.go('communities');
  }
};

