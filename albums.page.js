/* === АЛЬБОМЫ И ЕДИНЫЙ ПРОСМОТРЩИК ФОТО (albums.page.js) === */
window.AlbumsPage = {
  selectedAlbumId: null,
  albumOffset: 0,
  viewerList: [],
  viewerIndex: 0,
  commContext: null,

  defaultAlbums: [
    { id: 'avatars', title: 'Фото профиля', system: true },
    { id: 'wall', title: 'Фото со стены', system: true },
    { id: 'saved', title: 'Сохранённые фото', system: true },
    { id: 'covers', title: 'Обложки', system: true },
    { id: 'notes', title: 'Конспекты', system: false }
  ],

  communitySystemAlbums: [
    { id: 'wall', title: 'Фото со стены', system: true },
    { id: 'covers', title: 'Аватары и обложки', system: true }
  ],

  async openCommunityGallery(commId, albumId = null, openPhotoId = null) {
    const root = document.getElementById('appRoot');
    if (!root) return;
    this.selectedAlbumId = albumId;
    this.albumOffset = 0;
    await this.render(root, { commId, album: albumId, openPhotoId });
  },

  async fetchCommunityPhotos(commId) {
    const [commSnap, photosSnap] = await Promise.all([
      window.fbDb.collection('communities').doc(commId).get(),
      window.fbDb.collection('community_photos').where('communityId', '==', commId).get()
    ]);

    const comm = commSnap.exists ? commSnap.data() : {};
    const allPhotos = [];

    photosSnap.forEach(d => {
      const p = d.data();
      let alb = p.albumId || p.albumType || 'wall';
      if (alb === 'avatars') alb = 'covers';
      allPhotos.push({
        id: d.id,
        source: 'community_photo',
        commId,
        albumId: alb,
        ownerUid: p.authorUid || comm.ownerUid || '',
        ownerNick: p.authorNick || comm.title || 'Сообщество',
        url: p.url,
        caption: p.caption || '',
        likes: Array.isArray(p.likes) ? p.likes : [],
        comments: Array.isArray(p.comments) ? p.comments : [],
        createdAtMs: p.createdAtMs || 0
      });
    });

    if (comm.avatarUrl && !allPhotos.some(p => p.url === comm.avatarUrl)) {
      allPhotos.push({
        id: 'cur_comm_avatar',
        source: 'virtual_comm',
        commId,
        albumId: 'covers',
        ownerUid: comm.ownerUid || '',
        ownerNick: comm.title || 'Сообщество',
        url: comm.avatarUrl,
        caption: 'Аватар сообщества',
        likes: [],
        comments: [],
        createdAtMs: 0
      });
    }

    if (comm.coverUrl && !allPhotos.some(p => p.url === comm.coverUrl)) {
      allPhotos.push({
        id: 'cur_comm_cover',
        source: 'virtual_comm',
        commId,
        albumId: 'covers',
        ownerUid: comm.ownerUid || '',
        ownerNick: comm.title || 'Сообщество',
        url: comm.coverUrl,
        caption: 'Обложка сообщества',
        likes: [],
        comments: [],
        createdAtMs: 0
      });
    }

    allPhotos.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
    return { comm, allPhotos };
  },

  async fetchUserPhotos(targetUid) {
    const [userSnap, postsSnap, photoSnap] = await Promise.all([
      window.fbDb.collection('users').doc(targetUid).get(),
      window.fbDb.collection('posts').where('authorUid', '==', targetUid).get(),
      window.fbDb.collection('photos').where('ownerUid', '==', targetUid).get()
    ]);

    const prof = userSnap.exists ? userSnap.data() : {};
    const allPhotos = [];

    photoSnap.forEach(d => {
      allPhotos.push({ id: d.id, source: 'photos', ...d.data() });
    });

    if (prof.avatarUrl && !allPhotos.some(p => p.albumId === 'avatars' && p.url === prof.avatarUrl)) {
      allPhotos.push({ id: 'cur_avatar', source: 'virtual', albumId: 'avatars', ownerUid: targetUid, ownerNick: prof.nick, url: prof.avatarUrl, caption: '', likes: [], comments: [], createdAtMs: 0 });
    }
    if (prof.coverUrl && !allPhotos.some(p => p.albumId === 'covers' && p.url === prof.coverUrl)) {
      allPhotos.push({ id: 'cur_cover', source: 'virtual', albumId: 'covers', ownerUid: targetUid, ownerNick: prof.nick, url: prof.coverUrl, caption: '', likes: [], comments: [], createdAtMs: 0 });
    }

    postsSnap.forEach(d => {
      const p = d.data();
      if (p.imageUrl) {
        allPhotos.push({
          id: 'post_' + d.id,
          postId: d.id,
          source: 'post',
          albumId: 'wall',
          ownerUid: targetUid,
          ownerNick: p.authorNick || prof.nick,
          url: p.imageUrl,
          caption: p.text || '',
          likes: p.likes || [],
          comments: p.comments || [],
          createdAtMs: p.createdAtMs || 0
        });
      }
    });

    allPhotos.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
    return { prof, allPhotos };
  },
  async render(root, params = {}) {
    const isCommMode = !!params.commId;
    if (!isCommMode && !AppState.user && !params.uid) {
      root.innerHTML =
        '<div class="lt-glass-modal" style="max-width:440px; margin:30px auto; text-align:center;">' +
          '<h3 style="margin-bottom:10px;">Войдите в аккаунт</h3>' +
          '<p class="lt-muted-text">Раздел «Альбомы и фото» доступен авторизованным пользователям.</p>' +
          '<button class="lt-btn-primary" onclick="AuthUI.open()">Войти / Регистрация</button>' +
        '</div>';
      return;
    }

    if (params.album !== undefined) {
      this.selectedAlbumId = params.album || null;
    }

    root.innerHTML = '<div style="text-align:center; padding:40px; color:#9ca3af;">Загрузка альбомов...</div>';

    try {
      const myUid = AppState.user ? AppState.user.uid : '';
      let albums = [];
      let allPhotos = [];
      let isAdminOrOwner = false;
      let backBtnHtml = '';
      let targetUid = params.uid || myUid;

      if (isCommMode) {
        const commId = params.commId;
        const data = await this.fetchCommunityPhotos(commId);
        const comm = data.comm;
        allPhotos = data.allPhotos;

        const isAdmin = !!myUid && (
          comm.ownerUid === myUid ||
          (Array.isArray(comm.admins) && comm.admins.includes(myUid)) ||
          AppState.isAdmin
        );
        const isMember = !!myUid && (isAdmin || (Array.isArray(comm.members) && comm.members.includes(myUid)));
        this.commContext = { commId, comm, isAdmin, isMember };
        isAdminOrOwner = isAdmin;

        const customAlbums = Array.isArray(comm.customAlbums) ? comm.customAlbums : [];
        albums = [...this.communitySystemAlbums, ...customAlbums];
        backBtnHtml = '<button class="lt-icon-btn" style="border-color:#dc2626; font-weight:800; border-radius:0;" title="Вернуться в сообщество" onclick="Router.go(\'community\', { id: \'' + commId + '\' })">&times;</button>';
      } else {
        this.commContext = null;
        isAdminOrOwner = !!myUid && myUid === targetUid;
        const data = await this.fetchUserPhotos(targetUid);
        const prof = data.prof;
        allPhotos = data.allPhotos;
        const customAlbums = prof.customAlbums || [];
        const privacyMap = prof.albumPrivacy || {};
        const isFriend = !isAdminOrOwner && Array.isArray(prof.friends) && prof.friends.includes(myUid);

        const canViewAlbum = (albId) => {
          if (isAdminOrOwner) return true;
          const mode = privacyMap[albId] || 'public';
          if (mode === 'private') return false;
          if (mode === 'friends' && !isFriend) return false;
          return true;
        };
        albums = [...this.defaultAlbums, ...customAlbums].filter(alb => canViewAlbum(alb.id));
        backBtnHtml = '<button class="lt-icon-btn" style="border-color:#dc2626; font-weight:800;" title="Вернуться в профиль" onclick="Router.go(\'profile\', { uid: \'' + targetUid + '\' })">&times;</button>';
      }

      const maxOffset = Math.max(0, albums.length - 3);
      if (this.albumOffset > maxOffset) this.albumOffset = maxOffset;
      const visibleAlbums = albums.slice(this.albumOffset, this.albumOffset + 3);

      const albumsHtml = visibleAlbums.map(alb => {
        const albPhotos = allPhotos.filter(p => p.albumId === alb.id);
        const lastImg = albPhotos.length ? albPhotos[0].url : '';
        const isSelected = this.selectedAlbumId === alb.id;
        const badgeHtml = (isCommMode && alb.allowMembersUpload)
          ? '<div style="font-size:0.68rem; color:#4ade80; margin-top:2px;">Открыт для участников</div>'
          : '';
        const clickFn = isCommMode
          ? 'AlbumsPage.openCommunityGallery(\'' + params.commId + '\', \'' + alb.id + '\')'
          : 'AlbumsPage.selectAlbum(\'' + alb.id + '\', \'' + targetUid + '\')';

        return (
          '<div class="lt-alb-card' + (isSelected ? ' active' : '') + '" style="' + (isCommMode ? 'border-radius:0;' : '') +
            (lastImg ? 'background-image:url(\'' + lastImg + '\');' : '') + '" onclick="' + clickFn + '">' +
            '<div class="lt-alb-overlay">' +
              '<div class="lt-alb-title">' + alb.title + '</div>' +
              '<div class="lt-alb-count">' + albPhotos.length + ' фото</div>' +
              badgeHtml +
            '</div>' +
          '</div>'
        );
      }).join('');

      const allowedIds = new Set(albums.map(a => a.id));
      const visiblePhotos = allPhotos.filter(p => allowedIds.has(p.albumId));
      const shownPhotos = (this.selectedAlbumId && allowedIds.has(this.selectedAlbumId))
        ? visiblePhotos.filter(p => p.albumId === this.selectedAlbumId)
        : visiblePhotos;

      this.viewerList = shownPhotos;
      const topRow = shownPhotos.slice(0, 3);
      const bottomRows = shownPhotos.slice(3);

      const activeAlbObj = albums.find(a => a.id === this.selectedAlbumId);
      const sectionHeading = activeAlbObj ? 'Альбом: ' + activeAlbObj.title : 'Все фотографии (' + shownPhotos.length + ')';

      const canUploadHere = isCommMode
        ? (this.selectedAlbumId && activeAlbObj && (isAdminOrOwner || (this.commContext.isMember && activeAlbObj.allowMembersUpload)))
        : (isAdminOrOwner && (!this.selectedAlbumId || !['avatars', 'wall', 'saved', 'covers'].includes(this.selectedAlbumId)));

      const allPhotosClick = isCommMode
        ? 'AlbumsPage.openCommunityGallery(\'' + params.commId + '\', null)'
        : 'AlbumsPage.selectAlbum(null, \'' + targetUid + '\')';

      const uploadTargetAlb = this.selectedAlbumId || 'notes';

      root.innerHTML =
        '<div class="lt-alb-shell" style="' + (isCommMode ? 'border-radius:0;' : '') + '">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; flex-wrap:wrap; gap:8px;">' +
            '<div style="display:flex; align-items:center; gap:10px;">' +
              '<h3 style="font-size:1.05rem;">' + sectionHeading + '</h3>' +
              (this.selectedAlbumId ? '<button class="lt-btn-secondary" style="padding:4px 10px; font-size:0.75rem; border-radius:0;" onclick="' + allPhotosClick + '">Все фотографии (' + visiblePhotos.length + ')</button>' : '') +
            '</div>' +
            '<div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">' +
              (isCommMode && isAdminOrOwner && activeAlbObj && !activeAlbObj.system ? '<button class="lt-btn-secondary" style="padding:6px 12px; font-size:0.78rem; color:#f87171; border-radius:0;" onclick="AlbumsPage.deleteCommunityAlbum(\'' + activeAlbObj.id + '\')">Удалить альбом</button>' : '') +
              (!isCommMode && isAdminOrOwner && this.selectedAlbumId ? '<button class="lt-btn-secondary" style="padding:6px 12px; font-size:0.78rem;" onclick="AlbumsPage.openPrivacyModal(\'' + this.selectedAlbumId + '\')">Приватность</button>' : '') +
              (isAdminOrOwner ? '<button class="lt-btn-secondary" style="padding:6px 12px; font-size:0.78rem; border-radius:0;" onclick="AlbumsPage.openCreateAlbumModal()">+ Создать альбом</button>' : '') +
              (canUploadHere ? '<button class="lt-btn-primary" style="padding:6px 12px; font-size:0.78rem; border-radius:0;" onclick="AlbumsPage.uploadToAlbum(\'' + uploadTargetAlb + '\')">+ Загрузить фото</button>' : '') +
              backBtnHtml +
            '</div>' +
          '</div>' +

          '<div class="lt-alb-carousel">' +
            '<button class="lt-icon-btn" ' + (this.albumOffset === 0 ? 'disabled style="opacity:0.35; border-radius:0;"' : 'style="border-radius:0;"') + ' onclick="AlbumsPage.shiftAlbums(-1)">&lt;</button>' +
            '<div class="lt-alb-row">' + albumsHtml + '</div>' +
            '<button class="lt-icon-btn" ' + (this.albumOffset >= maxOffset ? 'disabled style="opacity:0.35; border-radius:0;"' : 'style="border-radius:0;"') + ' onclick="AlbumsPage.shiftAlbums(1)">&gt;</button>' +
          '</div>' +

          (shownPhotos.length
            ? '<div class="lt-photo-grid-top">' +
                topRow.map((ph, idx) =>
                  '<div class="lt-photo-tile-lg" style="background-image:url(\'' + ph.url + '\'); ' + (isCommMode ? 'border-radius:0;' : '') + '" onclick="AlbumsPage.openViewer(' + idx + ')"></div>'
                ).join('') +
              '</div>' +
              (bottomRows.length
                ? '<div class="lt-photo-grid-sm">' +
                    bottomRows.map((ph, idx) =>
                      '<div class="lt-photo-tile-sm" style="background-image:url(\'' + ph.url + '\'); ' + (isCommMode ? 'border-radius:0;' : '') + '" onclick="AlbumsPage.openViewer(' + (idx + 3) + ')"></div>'
                    ).join('') +
                  '</div>'
                : '')
            : '<div style="padding:36px; text-align:center; color:#9ca3af; font-size:0.86rem;">В этом разделе пока нет фотографий.</div>') +
        '</div>';

      if (params.openPhotoId) {
        const targetIdx = this.viewerList.findIndex(p => p.id === params.openPhotoId);
        if (targetIdx !== -1) {
          this.openViewer(targetIdx);
        }
      }
    } catch (e) {
      root.innerHTML = '<div class="lt-form-msg" style="text-align:center;">Ошибка загрузки альбомов: ' + e.message + '</div>';
    }
  },
  shiftAlbums(dir) {
    this.albumOffset = Math.max(0, this.albumOffset + dir);
    if (this.commContext) {
      this.openCommunityGallery(this.commContext.commId, this.selectedAlbumId);
    } else {
      Router.renderCurrent();
    }
  },

  selectAlbum(albId, targetUid) {
    this.selectedAlbumId = albId;
    Router.go('albums', { uid: targetUid, album: albId || '' }, true);
  },

  openCreateAlbumModal() {
    const isComm = !!this.commContext;
    const permCheckbox = isComm
      ? '<label style="display:flex; align-items:center; gap:8px; margin-top:12px; font-size:0.84rem; color:#d1d5db; cursor:pointer;">' +
          '<input type="checkbox" id="newAlbAllowMembers" style="accent-color:#ff3b5c; width:16px; height:16px;">' +
          'Разрешить участникам сообщества загружать фото в этот альбом' +
        '</label>'
      : '';

    GlassUI.openModal(
      'Создать новый альбом',
      '<label class="lt-label">Название альбома</label>' +
      '<input type="text" id="newAlbTitleInp" class="lt-input" style="border-radius:0;" placeholder="Например: Конспекты или Разборы песен" />' +
      permCheckbox,
      '<button class="lt-btn-secondary" style="border-radius:0;" onclick="GlassUI.closeModal()">Отмена</button>' +
      '<button class="lt-btn-primary" style="border-radius:0;" onclick="AlbumsPage.createAlbum()">Создать</button>'
    );
  },

  async createAlbum() {
    if (!AppState.user) return;
    const title = (document.getElementById('newAlbTitleInp')?.value || '').trim();
    if (!title) return;

    if (this.commContext) {
      const { commId } = this.commContext;
      const allowMembersUpload = !!document.getElementById('newAlbAllowMembers')?.checked;
      const ref = window.fbDb.collection('communities').doc(commId);
      const snap = await ref.get();
      const list = (snap.exists && Array.isArray(snap.data().customAlbums)) ? snap.data().customAlbums : [];
      const newId = 'calb_' + Date.now();
      list.push({ id: newId, title, allowMembersUpload, system: false });
      await ref.update({ customAlbums: list });
      GlassUI.closeModal();
      this.openCommunityGallery(commId, newId);
      return;
    }

    const ref = window.fbDb.collection('users').doc(AppState.user.uid);
    const snap = await ref.get();
    const list = (snap.exists && snap.data().customAlbums) || [];
    const newId = 'alb_' + Date.now();
    list.push({ id: newId, title });
    await ref.update({ customAlbums: list });
    AppState.profile.customAlbums = list;
    GlassUI.closeModal();
    this.selectAlbum(newId, AppState.user.uid);
  },

  async deleteCommunityAlbum(albId) {
    if (!this.commContext || !this.commContext.isAdmin) return;
    if (!confirm('Удалить этот альбом? Фотографии из него останутся в общем архиве.')) return;
    const { commId } = this.commContext;
    const ref = window.fbDb.collection('communities').doc(commId);
    const snap = await ref.get();
    const list = (snap.exists && Array.isArray(snap.data().customAlbums)) ? snap.data().customAlbums : [];
    const next = list.filter(a => a.id !== albId);
    await ref.update({ customAlbums: next });
    this.openCommunityGallery(commId, null);
  },

  uploadToAlbum(albumId) {
    if (!AppState.user) return;
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.onchange = (e) => {
      const file = e.target.files && e.target.files.item(0);
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = async () => {
          const scale = Math.min(1, 1000 / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);

          const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          if (this.commContext) {
            await window.fbDb.collection('community_photos').add({
              communityId: this.commContext.commId,
              albumId: albumId || 'wall',
              albumType: albumId || 'wall',
              authorUid: AppState.user.uid,
              authorNick: (AppState.profile && AppState.profile.nick) || 'Участник',
              url: dataUrl,
              caption: '',
              likes: [],
              comments: [],
              createdAtMs: Date.now()
            });
            this.openCommunityGallery(this.commContext.commId, albumId);
          } else {
            await window.fbDb.collection('photos').add({
              ownerUid: AppState.user.uid,
              ownerNick: (AppState.profile && AppState.profile.nick) || 'Ученик',
              albumId,
              url: dataUrl,
              caption: '',
              comments: [],
              createdAtMs: Date.now()
            });
            Router.renderCurrent();
          }
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    };
    inp.click();
  },

  closeViewer() {
    const old = document.getElementById('ltPhotoViewerModal');
    if (old) old.remove();
  },

  showUsersListModal(title, uids) {
    const uniqueUids = Array.from(new Set(uids || []));
    const listHtml = uniqueUids.length
      ? uniqueUids.map(u => {
          const info = (typeof AppState.usersMap !== 'undefined' && AppState.usersMap[u]) ? AppState.usersMap[u] : null;
          const nick = info ? (info.nick || 'Пользователь') : (AppState.user && u === AppState.user.uid && AppState.profile ? AppState.profile.nick : 'Пользователь');
          return (
            '<div class="lt-popover-user" style="padding:8px 10px; border-bottom:1px solid rgba(255,255,255,0.07); cursor:pointer;" ' +
            'onclick="GlassUI.closeModal(); AlbumsPage.closeViewer(); Router.go(\'profile\', { uid: \'' + u + '\' })">' +
              nick +
            '</div>'
          );
        }).join('')
      : '<div style="padding:14px; color:#9ca3af; font-size:0.84rem;">Пока никого нет.</div>';

    GlassUI.openModal(title, '<div style="max-height:320px; overflow-y:auto;">' + listHtml + '</div>', '<button class="lt-btn-secondary" style="border-radius:0;" onclick="GlassUI.closeModal()">Закрыть</button>');
  },

  openViewer(idx) {
    if (!this.viewerList || !this.viewerList.length) return;
    this.viewerIndex = (idx + this.viewerList.length) % this.viewerList.length;
    const ph = this.viewerList[this.viewerIndex];
    const curUser = AppState.user || (window.fbAuth && window.fbAuth.currentUser);
    const isComm = !!this.commContext;

    this.closeViewer();
    const overlay = document.createElement('div');
    overlay.id = 'ltPhotoViewerModal';
    overlay.className = 'lt-modal-overlay';
    overlay.onclick = (e) => { if (e.target === overlay) AlbumsPage.closeViewer(); };

    const ownerAvatar = (isComm && this.commContext.comm.avatarUrl)
      ? '<img src="' + this.commContext.comm.avatarUrl + '" style="width:32px; height:32px; object-fit:cover; border:1px solid rgba(255,255,255,0.16); border-radius:0;" />'
      : '<div style="width:32px; height:32px; background:#1f222d; border:1px solid rgba(255,255,255,0.16); display:flex; align-items:center; justify-content:center; font-weight:700; color:#fff;">' + (ph.ownerNick || 'К').slice(0, 1).toUpperCase() + '</div>';

    const comments = ph.comments || [];
    const commentsHtml = comments.length
      ? comments.map((c, cIdx) => {
          const cLikes = c.likes || [];
          const cLiked = AppState.user && cLikes.includes(AppState.user.uid);
          return (
            '<div class="lt-comment-item" style="margin-bottom:6px; border-radius:0;">' +
              '<div style="display:flex; justify-content:space-between; align-items:center;">' +
                '<strong style="font-size:0.78rem; color:#fff; cursor:pointer;" onclick="AlbumsPage.closeViewer(); Router.go(\'profile\', { uid: \'' + c.uid + '\' })">' + (c.nick || 'Ученик') + '</strong>' +
                '<div style="display:flex; gap:8px; align-items:center;">' +
                  '<button class="lt-mini-action" style="color:' + (cLiked ? '#ef4444' : '#9ca3af') + ';" onclick="AlbumsPage.togglePhotoCommentLike(' + cIdx + ')">&hearts; ' + cLikes.length + '</button>' +
                  '<button class="lt-arrow-toggle" style="padding:1px 7px; font-size:0.72rem; border-radius:0;" onclick="AlbumsPage.openCommentMenu(this, ' + cIdx + ')"><span class="lt-arr">&or;</span></button>' +
                '</div>' +
              '</div>' +
              '<div id="pvCommentBody_' + cIdx + '" style="font-size:0.8rem; color:#e5e7eb; margin-top:3px;">' + (c.text || '') +
                (c.attachNote ? '<div style="border-left:2px solid #dc2626; padding:3px 7px; margin-top:4px; font-size:0.74rem; color:#fca5a5;">' + c.attachNote + '</div>' : '') +
                (c.attachImg ? '<div style="margin-top:5px;"><img src="' + c.attachImg + '" style="max-width:140px; max-height:110px; border:1px solid rgba(255,255,255,0.12);" /></div>' : '') +
              '</div>' +
            '</div>'
          );
        }).join('')
      : '<div style="font-size:0.78rem; color:#9ca3af;">Комментариев пока нет.</div>';

    const likes = Array.isArray(ph.likes) ? ph.likes : [];
    const myUid = AppState.user ? AppState.user.uid : '';
    const isLiked = myUid && likes.includes(myUid);

    const renderUsersPopover = (uids, emptyText, titleText) => {
      const uniq = Array.from(new Set(uids));
      if (!uniq.length) return '<div style="font-size:0.74rem; color:#9ca3af;">' + emptyText + '</div>';
      const rows = uniq.slice(0, 6).map(u => {
        const info = (typeof AppState.usersMap !== 'undefined' && AppState.usersMap[u]) ? AppState.usersMap[u] : null;
        const nick = info ? (info.nick || 'Пользователь') : (u === myUid && AppState.profile ? AppState.profile.nick : 'Пользователь');
        return '<div class="lt-popover-user" onclick="AlbumsPage.closeViewer(); Router.go(\'profile\', { uid: \'' + u + '\' })">' + nick + '</div>';
      }).join('');
      return '<div style="font-size:0.72rem; color:#9ca3af; margin-bottom:4px;">' + titleText + '</div>' + rows;
    };

    const likersJson = JSON.stringify(likes).replace(/"/g, '&quot;');
    const commentersJson = JSON.stringify(comments.map(c => c.uid).filter(Boolean)).replace(/"/g, '&quot;');
    const headerNavClick = isComm
      ? 'AlbumsPage.closeViewer(); Router.go(\'community\', { id: \'' + this.commContext.commId + '\' })'
      : 'AlbumsPage.closeViewer(); Router.go(\'profile\', { uid: \'' + (ph.ownerUid || '') + '\' })';

    overlay.innerHTML =
      '<div class="lt-pv-wrap">' +
        '<button class="lt-icon-btn lt-pv-nav" style="border-radius:0;" onclick="AlbumsPage.openViewer(' + (this.viewerIndex - 1) + ')">&lt;</button>' +
        '<div class="lt-pv-box lt-true-glass" style="border-radius:0;">' +
          '<div class="lt-pv-left">' +
            '<div class="lt-pv-img-stage"><img src="' + ph.url + '" /></div>' +
            '<div class="lt-pv-bottom-bar">' +
              '<span style="font-size:0.76rem; color:#9ca3af;">Фото ' + (this.viewerIndex + 1) + ' из ' + this.viewerList.length + '</span>' +
              '<button class="lt-arrow-toggle" style="padding:5px 11px; border-radius:0;" title="Действия с фото" onclick="AlbumsPage.openPhotoActions(this)"><span class="lt-arr">&or;</span></button>' +
            '</div>' +
          '</div>' +
          '<div class="lt-pv-right">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:10px; border-bottom:1px solid rgba(255,255,255,0.08);">' +
              '<div style="display:flex; align-items:center; gap:9px; cursor:pointer;" onclick="' + headerNavClick + '">' +
                ownerAvatar +
                '<strong style="font-size:0.88rem; color:#fff;">' + (ph.ownerNick || 'Сообщество') + '</strong>' +
              '</div>' +
              '<button class="lt-close-btn" style="border-radius:0;" onclick="AlbumsPage.closeViewer()">&times;</button>' +
            '</div>' +
            '<div id="pvCaptionBox" style="padding:10px 0; border-bottom:1px solid rgba(255,255,255,0.08); font-size:0.84rem; color:#e5e7eb;">' +
              (ph.caption ? ph.caption : '<span style="color:#6b7280;">Без описания</span>') +
            '</div>' +
            '<div style="padding:8px 0; border-bottom:1px solid rgba(255,255,255,0.08); display:flex; align-items:center; gap:12px;">' +
              '<div class="lt-like-hover-wrap" style="display:inline-flex; align-items:center;">' +
                '<button type="button" class="lt-btn-secondary" style="padding:4px 8px; font-size:0.8rem; border-radius:0; color:' + (isLiked ? '#ff3b5c' : '#e5e7eb') + ';" onclick="AlbumsPage.togglePhotoLike()">' + (isLiked ? '&hearts;' : '&#9825;') + '</button>' +
                '<button type="button" class="lt-btn-secondary" style="padding:4px 8px; font-size:0.8rem; border-radius:0; border-left:none;" onclick="AlbumsPage.showUsersListModal(\'Оценили фото\', ' + likersJson + ')">' + likes.length + '</button>' +
                '<div class="lt-glass-popover" style="border-radius:0;">' + renderUsersPopover(likes, 'Пока никто не оценил', 'Оценили фото:') + '</div>' +
              '</div>' +
              '<div class="lt-like-hover-wrap" style="display:inline-flex; align-items:center;">' +
                '<button type="button" class="lt-btn-secondary" style="padding:4px 10px; font-size:0.8rem; border-radius:0;" onclick="AlbumsPage.showUsersListModal(\'Прокомментировали фото\', ' + commentersJson + ')">&#128172; ' + comments.length + '</button>' +
                '<div class="lt-glass-popover" style="border-radius:0;">' + renderUsersPopover(comments.map(c => c.uid).filter(Boolean), 'Комментариев пока нет', 'Комментировали:') + '</div>' +
              '</div>' +
            '</div>' +
            '<div style="flex:1; overflow-y:auto; padding:10px 0;">' + commentsHtml + '</div>' +
            (curUser
              ? '<div style="padding-top:8px; border-top:1px solid rgba(255,255,255,0.1);">' +
                  '<textarea id="pvCommentInp" class="lt-post-textarea" style="min-height:48px; margin-bottom:6px; border-radius:0;" placeholder="Написать комментарий..."></textarea>' +
                  '<div id="pvCommentAttachPreview" style="display:none; font-size:0.74rem; color:#fca5a5; margin-bottom:6px;"></div>' +
                  '<div style="display:flex; justify-content:flex-end; gap:6px; align-items:center;">' +
                    '<button class="lt-arrow-toggle" style="padding:5px 9px; border-radius:0;" title="Добавить вложение" onclick="AlbumsPage.openNewCommentAttach(this)"><span class="lt-arr">&or;</span></button>' +
                    '<button class="lt-btn-primary" style="padding:5px 14px; font-size:0.78rem; border-radius:0;" onclick="AlbumsPage.addPhotoComment()">Отправить</button>' +
                  '</div>' +
                '</div>'
              : '') +
          '</div>' +
        '</div>' +
        '<button class="lt-icon-btn lt-pv-nav" style="border-radius:0;" onclick="AlbumsPage.openViewer(' + (this.viewerIndex + 1) + ')">&gt;</button>' +
      '</div>';

    document.body.appendChild(overlay);
  },
          openCommentMenu(btn, cIdx) {
    const ph = this.viewerList[this.viewerIndex];
    const c = (ph.comments || [])[cIdx];
    if (!c) return;

    const myUid = AppState.user ? AppState.user.uid : '';
    const isCommentAuthor = myUid && myUid === c.uid;
    const isPageOwner = myUid && myUid === ph.ownerUid;
    const isCommMod = this.commContext && this.commContext.isAdmin;
    const items = [];

    if (AppState.user) {
      items.push({
        title: 'Ответить',
        sub: 'Упомянуть автора в комментарии',
        onClick: () => {
          const inp = document.getElementById('pvCommentInp');
          if (!inp) return;
          const prefix = '@' + (c.nick || 'Пользователь') + ', ';
          if (!inp.value.startsWith(prefix)) {
            inp.value = prefix + inp.value;
          }
          inp.focus();
        }
      });
    }

    if (isCommentAuthor) {
      items.push({
        title: 'Редактировать',
        sub: 'Изменить текст комментария',
        onClick: () => {
          const box = document.getElementById('pvCommentBody_' + cIdx);
          if (!box) return;
          const safeVal = (c.text || '').replace(/"/g, '&quot;');
          box.innerHTML =
            '<input type="text" id="pvEditCInp_' + cIdx + '" class="lt-input" style="margin:4px 0; padding:5px 8px; font-size:0.8rem; border-radius:0;" value="' + safeVal + '" />' +
            '<div style="display:flex; gap:6px; margin-top:4px;">' +
              '<button class="lt-btn-primary" style="padding:3px 10px; font-size:0.72rem; border-radius:0;" onclick="AlbumsPage.saveEditedComment(' + cIdx + ')">Сохранить</button>' +
              '<button class="lt-btn-secondary" style="padding:3px 10px; font-size:0.72rem; border-radius:0;" onclick="AlbumsPage.openViewer(' + this.viewerIndex + ')">Отмена</button>' +
            '</div>';
        }
      });
    }

    if (isCommentAuthor || isPageOwner || isCommMod || AppState.isAdmin) {
      items.push({
        title: 'Удалить комментарий',
        danger: true,
        onClick: () => this.deletePhotoComment(cIdx)
      });
    }

    if (!isCommentAuthor) {
      items.push({
        title: 'Пожаловаться',
        sub: 'Отправить на проверку модератору',
        onClick: () => GlassUI.openModal(
          'Жалоба отправлена',
          '<p class="lt-muted-text">Жалоба на комментарий передана модератору платформы.</p>',
          '<button class="lt-btn-primary" style="border-radius:0;" onclick="GlassUI.closeModal()">Понятно</button>'
        )
      });
    }

    GlassUI.toggleDropdown(btn, items);
  },

  async saveEditedComment(cIdx) {
    const ph = this.viewerList[this.viewerIndex];
    const inp = document.getElementById('pvEditCInp_' + cIdx);
    if (!inp || !inp.value.trim()) return;
    ph.comments[cIdx].text = inp.value.trim();
    await this.syncComments(ph);
    this.openViewer(this.viewerIndex);
  },

  openNewCommentAttach(btn) {
    GlassUI.toggleDropdown(btn, [
      {
        title: 'Фотография с устройства',
        sub: 'Загрузить снимок с компьютера или телефона',
        onClick: () => this.attachNewPvPhoto()
      },
      {
        title: 'Из моих фотографий',
        sub: 'Выбрать из личных или сохранённых альбомов',
        onClick: () => this.openPickMyPhotoForComment()
      },
      {
        title: 'Текстовая заметка',
        sub: 'Прикрепить цитату или пояснение',
        onClick: () => {
          GlassUI.openModal(
            'Прикрепить заметку',
            '<label class="lt-label">Текст заметки или цитаты</label>' +
            '<input type="text" id="newPvNoteInp" class="lt-input" style="border-radius:0;" placeholder="Введите текст заметки..." />',
            '<button class="lt-btn-secondary" style="border-radius:0;" onclick="GlassUI.closeModal()">Отмена</button>' +
            '<button class="lt-btn-primary" style="border-radius:0;" onclick="AlbumsPage.confirmNewPvNote()">Прикрепить</button>'
          );
        }
      }
    ]);
  },

  confirmNewPvNote() {
    const val = (document.getElementById('newPvNoteInp').value || '').trim();
    const inp = document.getElementById('pvCommentInp');
    const prev = document.getElementById('pvCommentAttachPreview');
    if (val && inp && prev) {
      inp.dataset.attachNote = val;
      prev.style.display = 'block';
      prev.textContent = 'Заметка: ' + val;
    }
    GlassUI.closeModal();
  },

  async openPickMyPhotoForComment() {
    if (!AppState.user) return;
    const data = await this.fetchUserPhotos(AppState.user.uid);
    const list = (data.allPhotos || []).slice(0, 24);
    if (!list.length) {
      GlassUI.openModal(
        'Мои фотографии',
        '<p class="lt-muted-text">У вас пока нет загруженных фотографий.</p>',
        '<button class="lt-btn-primary" style="border-radius:0;" onclick="GlassUI.closeModal()">Закрыть</button>'
      );
      return;
    }
    const grid = list.map((item, i) =>
      '<div style="aspect-ratio:1/1; overflow:hidden; cursor:pointer; border:1px solid rgba(255,255,255,0.14);" ' +
           'onclick="AlbumsPage.selectMyPhotoForComment(\'' + item.url.replace(/'/g, "\\'") + '\')">' +
        '<img src="' + item.url + '" style="width:100%; height:100%; object-fit:cover; display:block;" />' +
      '</div>'
    ).join('');

    GlassUI.openModal(
      'Выберите фото из альбомов',
      '<div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:6px; max-height:320px; overflow-y:auto;">' + grid + '</div>',
      '<button class="lt-btn-secondary" style="border-radius:0;" onclick="GlassUI.closeModal()">Отмена</button>'
    );
  },

  selectMyPhotoForComment(url) {
    const inp = document.getElementById('pvCommentInp');
    const prev = document.getElementById('pvCommentAttachPreview');
    if (inp && prev && url) {
      inp.dataset.attachImg = url;
      prev.style.display = 'block';
      prev.textContent = 'Прикреплено фото из альбома';
    }
    GlassUI.closeModal();
  },

  attachNewPvPhoto() {
    const f = document.createElement('input');
    f.type = 'file';
    f.accept = 'image/*';
    f.onchange = function (e) {
      const file = e.target.files && e.target.files.item(0);
      if (!file) return;
      const r = new FileReader();
      r.onload = function (ev) {
        const img = new Image();
        img.onload = function () {
          const sc = Math.min(1, 600 / img.width);
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * sc);
          c.height = Math.round(img.height * sc);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          const inp = document.getElementById('pvCommentInp');
          const prev = document.getElementById('pvCommentAttachPreview');
          if (inp && prev) {
            inp.dataset.attachImg = c.toDataURL('image/jpeg', 0.8);
            prev.style.display = 'block';
            prev.textContent = 'Прикреплено фото: ' + file.name;
          }
        };
        img.src = ev.target.result;
      };
      r.readAsDataURL(file);
    };
    f.click();
  },
  openPhotoActions(btn) {
    const ph = this.viewerList[this.viewerIndex];
    if (!ph) return;

    const myUid = AppState.user ? AppState.user.uid : '';
    const isComm = Boolean(this.commContext);
    const isCommAdmin = isComm && this.commContext.isAdmin;
    const isPhotoAuthor = Boolean(myUid && myUid === ph.ownerUid);
    const isOwner = isComm ? isCommAdmin : isPhotoAuthor;

    const canDelete = isComm
      ? (isCommAdmin || isPhotoAuthor || AppState.isAdmin)
      : (isPhotoAuthor || AppState.isAdmin);

    const canEditCaption = isOwner && ph.id !== 'cur_avatar' && ph.id !== 'cur_cover' && ph.source !== 'virtual';
    const items = [];

    items.push({
      title: 'Открыть оригинал',
      sub: 'Просмотреть изображение в полном размере',
      onClick: () => {
        const w = window.open();
        if (w) {
          w.document.write(
            '<html><head><title>Оригинал фото</title></head>' +
            '<body style="margin:0;background:#0a0b0e;display:flex;align-items:center;justify-content:center;min-height:100vh;">' +
              '<img src="' + ph.url + '" style="max-width:100%;max-height:100vh;object-fit:contain;" />' +
            '</body></html>'
          );
          w.document.close();
        }
      }
    });

    items.push({
      title: 'Скопировать ссылку',
      sub: 'Скопировать прямую ссылку на снимок',
      onClick: () => {
        const base = window.location.origin + window.location.pathname;
        const link = isComm
          ? base + '?comm=' + encodeURIComponent(this.commContext.commId) + '&photo=' + encodeURIComponent(ph.id)
          : base + '?uid=' + encodeURIComponent(ph.ownerUid || myUid) + '&photo=' + encodeURIComponent(ph.id);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(link).catch(() => {});
        }
        GlassUI.openModal(
          'Ссылка скопирована',
          '<p class="lt-muted-text">Ссылка на фотографию скопирована в буфер обмена.</p>',
          '<button class="lt-btn-primary" style="border-radius:0;" onclick="GlassUI.closeModal()">ОК</button>'
        );
      }
    });

    if (ph.albumId) {
      items.push({
        title: 'Перейти к альбому',
        sub: 'Открыть альбом, в котором находится фото',
        onClick: () => {
          this.closeViewer();
          if (isComm) {
            this.openCommunityGallery(this.commContext.commId, ph.albumId, null);
          } else {
            Router.go('albums', { uid: ph.ownerUid || myUid, albumId: ph.albumId });
          }
        }
      });
    }

    if (AppState.user && (!isPhotoAuthor || isComm) && ph.albumId !== 'saved') {
      items.push({
        title: 'Сохранить к себе',
        sub: 'Добавить снимок в «Сохранённые фото»',
        onClick: async () => {
          await window.fbDb.collection('photos').add({
            ownerUid: AppState.user.uid,
            ownerNick: (AppState.profile && AppState.profile.nick) || 'Ученик',
            albumId: 'saved',
            url: ph.url,
            caption: ph.caption || '',
            likes: [],
            comments: [],
            createdAtMs: Date.now()
          });
          GlassUI.openModal(
            'Сохранено',
            '<p class="lt-muted-text">Фотография добавлена в ваш альбом <strong>«Сохранённые фото»</strong>.</p>',
            '<button class="lt-btn-primary" style="border-radius:0;" onclick="GlassUI.closeModal()">ОК</button>'
          );
        }
      });
    }

    if (isComm && isCommAdmin) {
      items.push({
        title: 'Сделать аватаром сообщества',
        sub: 'Установить как главное фото паблика',
        onClick: async () => {
          await window.fbDb.collection('communities').doc(this.commContext.commId).update({ avatarUrl: ph.url });
          this.closeViewer();
          Router.go('community', { id: this.commContext.commId });
        }
      });
      items.push({
        title: 'Сделать обложкой сообщества',
        sub: 'Установить шапкой сообщества',
        onClick: async () => {
          await window.fbDb.collection('communities').doc(this.commContext.commId).update({ coverUrl: ph.url });
          this.closeViewer();
          Router.go('community', { id: this.commContext.commId });
        }
      });
    } else if (!isComm && isPhotoAuthor) {
      items.push({
        title: 'Сделать фото профиля',
        sub: 'Установить как главный аватар',
        onClick: async () => {
          await window.fbDb.collection('users').doc(AppState.user.uid).update({ avatarUrl: ph.url });
          if (AppState.profile) AppState.profile.avatarUrl = ph.url;
          if (window.ProfilePage && typeof ProfilePage.saveImageDataToStorage === 'function') {
            await ProfilePage.saveImageDataToStorage(AppState.user.uid, ph.url, 'avatar');
          }
          this.closeViewer();
          Router.go('profile', { uid: AppState.user.uid });
        }
      });
    }

    if (canEditCaption) {
      items.push({
        title: 'Редактировать описание',
        sub: 'Изменить подпись к фотографии',
        onClick: () => this.editCaption()
      });
    }

    if (AppState.user) {
      items.push({
        title: 'Поделиться',
        sub: 'Опубликовать записью на своей стене',
        onClick: () => GlassUI.openModal(
          'Поделиться фото',
          '<p class="lt-muted-text">Опубликовать этот снимок новой записью на вашей стене?</p>',
          '<button class="lt-btn-secondary" style="border-radius:0;" onclick="GlassUI.closeModal()">Отмена</button>' +
          '<button class="lt-btn-primary" style="border-radius:0;" onclick="AlbumsPage.repostToWall()">Опубликовать</button>'
        )
      });
    }

    if (canDelete) {
      items.push({
        title: 'Удалить фотографию',
        danger: true,
        onClick: async () => {
          try {
            if (ph.source === 'community_photo' && ph.id && ph.id !== 'cur_avatar' && ph.id !== 'cur_cover') {
              await window.fbDb.collection('community_photos').doc(ph.id).delete();
              const commData = this.commContext && this.commContext.comm;
              if (commData && commData.avatarUrl === ph.url) {
                await window.fbDb.collection('communities').doc(this.commContext.commId).update({ avatarUrl: '' });
              }
              if (commData && commData.coverUrl === ph.url) {
                await window.fbDb.collection('communities').doc(this.commContext.commId).update({ coverUrl: '' });
              }
            } else if (ph.source === 'post' && ph.postId) {
              await window.fbDb.collection('posts').doc(ph.postId).update({ imageUrl: '' });
            } else if (ph.id && ph.id !== 'cur_avatar' && ph.id !== 'cur_cover') {
              await window.fbDb.collection('photos').doc(ph.id).delete();
            }

            if (!isComm && AppState.user && (ph.id === 'cur_avatar' || (AppState.profile && AppState.profile.avatarUrl === ph.url))) {
              await window.fbDb.collection('users').doc(AppState.user.uid).update({ avatarUrl: '' });
              if (AppState.profile) AppState.profile.avatarUrl = '';
            }
            if (!isComm && AppState.user && (ph.id === 'cur_cover' || (AppState.profile && AppState.profile.coverUrl === ph.url))) {
              await window.fbDb.collection('users').doc(AppState.user.uid).update({ coverUrl: '' });
              if (AppState.profile) AppState.profile.coverUrl = '';
            }
          } catch (err) {
            console.error('Ошибка удаления фото:', err);
          }
          this.closeViewer();
          Router.renderCurrent();
        }
      });
    }

    if (!isPhotoAuthor) {
      items.push({
        title: 'Пожаловаться',
        sub: 'Отправить на проверку модератору',
        onClick: () => GlassUI.openModal(
          'Жалоба отправлена',
          '<p class="lt-muted-text">Обращение передано модератору платформы.</p>',
          '<button class="lt-btn-primary" style="border-radius:0;" onclick="GlassUI.closeModal()">Понятно</button>'
        )
      });
    }

    GlassUI.toggleDropdown(btn, items);
  },

  openPrivacyModal(albId) {
    const current = (AppState.profile && AppState.profile.albumPrivacy && AppState.profile.albumPrivacy[albId]) || 'public';
    const opts = [
      { id: 'public', label: 'Видно всем пользователям' },
      { id: 'friends', label: 'Только друзьям' },
      { id: 'private', label: 'Только мне (скрытый альбом)' }
    ];
    const html = opts.map(o =>
      '<label style="display:flex; align-items:center; gap:10px; padding:10px; border:1px solid ' + (current === o.id ? '#ff3b5c' : 'rgba(255,255,255,0.12)') + '; margin-bottom:8px; cursor:pointer;">' +
        '<input type="radio" name="ltAlbPriv" value="' + o.id + '"' + (current === o.id ? ' checked' : '') + ' style="accent-color:#ff3b5c;" />' +
        '<span>' + o.label + '</span>' +
      '</label>'
    ).join('');
    GlassUI.openModal(
      'Приватность альбома',
      html,
      '<button class="lt-btn-secondary" style="border-radius:0;" onclick="GlassUI.closeModal()">Отмена</button>' +
      '<button class="lt-btn-primary" style="border-radius:0;" onclick="AlbumsPage.saveAlbumPrivacy(\'' + albId + '\')">Сохранить</button>'
    );
  },

  async saveAlbumPrivacy(albId) {
    const checked = document.querySelector('input[name="ltAlbPriv"]:checked');
    if (!checked || !AppState.user) return;
    const mode = checked.value;
    const nextMap = Object.assign({}, (AppState.profile && AppState.profile.albumPrivacy) || {}, { [albId]: mode });
    await window.fbDb.collection('users').doc(AppState.user.uid).update({ albumPrivacy: nextMap });
    if (AppState.profile) AppState.profile.albumPrivacy = nextMap;
    GlassUI.closeModal();
    Router.renderCurrent();
  },

    async repostToWall() {
    const ph = this.viewerList[this.viewerIndex];
    if (!AppState.user || !ph) return;
    await window.fbDb.collection('posts').add({
      authorUid: AppState.user.uid,
      authorNick: (AppState.profile && AppState.profile.nick) || 'Ученик',
      text: ph.caption || '',
      wordNote: '',
      imageUrl: ph.url,
      likes: [],
      comments: [],
      createdAtMs: Date.now()
    });
    GlassUI.closeModal();
    this.closeViewer();
    Router.go('profile');
  },

  editCaption() {
    const ph = this.viewerList[this.viewerIndex];
    const box = document.getElementById('pvCaptionBox');
    if (!box) return;
    const safeVal = (ph.caption || '').replace(/"/g, '&quot;');
    box.innerHTML =
      '<input type="text" id="pvCapInp" class="lt-input" style="margin-bottom:6px; border-radius:0;" value="' + safeVal + '" />' +
      '<div style="display:flex; gap:6px;">' +
        '<button class="lt-btn-primary" style="padding:4px 10px; font-size:0.75rem; border-radius:0;" onclick="AlbumsPage.saveCaption()">Сохранить</button>' +
        '<button class="lt-btn-secondary" style="padding:4px 10px; font-size:0.75rem; border-radius:0;" onclick="AlbumsPage.openViewer(' + this.viewerIndex + ')">Отмена</button>' +
      '</div>';
  },

  async saveCaption() {
    const ph = this.viewerList[this.viewerIndex];
    const val = (document.getElementById('pvCapInp').value || '').trim();
    ph.caption = val;
    if (ph.source === 'community_photo') {
      await window.fbDb.collection('community_photos').doc(ph.id).update({ caption: val });
    } else if (ph.source === 'photos') {
      await window.fbDb.collection('photos').doc(ph.id).update({ caption: val });
    } else if (ph.source === 'post' && ph.postId) {
      await window.fbDb.collection('posts').doc(ph.postId).update({ text: val });
    }
    this.openViewer(this.viewerIndex);
  },

  async syncComments(ph) {
    if (ph.source === 'community_photo') {
      await window.fbDb.collection('community_photos').doc(ph.id).update({ comments: ph.comments });
    } else if (ph.source === 'photos') {
      await window.fbDb.collection('photos').doc(ph.id).update({ comments: ph.comments });
    } else if (ph.source === 'post' && ph.postId) {
      await window.fbDb.collection('posts').doc(ph.postId).update({ comments: ph.comments });
    }
  },
  async addPhotoComment() {
    if (!AppState.user) return;
    const ph = this.viewerList[this.viewerIndex];
    const inp = document.getElementById('pvCommentInp');
    const text = (inp.value || '').trim();
    const attachNote = inp.dataset.attachNote || '';
    const attachImg = inp.dataset.attachImg || '';
    if (!text && !attachNote && !attachImg) return;

    ph.comments = ph.comments || [];
    ph.comments.push({
      uid: AppState.user.uid,
      nick: (AppState.profile && AppState.profile.nick) || 'Ученик',
      text,
      attachNote,
      attachImg,
      likes: [],
      createdAtMs: Date.now()
    });
    await this.syncComments(ph);
    this.openViewer(this.viewerIndex);
  },

  async togglePhotoCommentLike(cIdx) {
    if (!AppState.user) return;
    const ph = this.viewerList[this.viewerIndex];
    const c = (ph.comments || [])[cIdx];
    if (!c) return;
    const likes = c.likes || [];
    const uid = AppState.user.uid;
    c.likes = likes.includes(uid) ? likes.filter(id => id !== uid) : [...likes, uid];
    await this.syncComments(ph);
    this.openViewer(this.viewerIndex);
  },

  async deletePhotoComment(cIdx) {
    const ph = this.viewerList[this.viewerIndex];
    (ph.comments || []).splice(cIdx, 1);
    await this.syncComments(ph);
    this.openViewer(this.viewerIndex);
  },

  async togglePhotoLike() {
    if (!AppState.user) return;
    const ph = this.viewerList[this.viewerIndex];
    if (!ph || ph.source === 'virtual') return;
    const likes = Array.isArray(ph.likes) ? ph.likes : [];
    const uid = AppState.user.uid;
    ph.likes = likes.includes(uid) ? likes.filter(id => id !== uid) : [...likes, uid];

    if (ph.source === 'community_photo') {
      await window.fbDb.collection('community_photos').doc(ph.id).update({ likes: ph.likes });
    } else if (ph.source === 'photos') {
      await window.fbDb.collection('photos').doc(ph.id).update({ likes: ph.likes });
    } else if (ph.source === 'post' && ph.postId) {
      await window.fbDb.collection('posts').doc(ph.postId).update({ likes: ph.likes });
    }
    this.openViewer(this.viewerIndex);
  }
};

