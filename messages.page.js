/* --- ДИАЛОГИ, ГРУППЫ И ДРУЗЬЯ (messages.page.js) --- */
window.MessagesPage = {
  activeChatId: null,
  unsubMessages: null,
  unsubThreads: null,
  threadsList: [],
  friendsList: [],
  searchQuery: '',
  showArchived: false,
   replyToMsg: null,
   editingMsgId: null,
   getDirectThreadId(uid1, uid2) {
    return [uid1, uid2].sort().join('_');
  },
  escHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },
  async render(root, params = {}) {
    if (!AppState.user) {
      root.innerHTML =
        '<div class="lt-glass-modal" style="max-width:480px; margin:40px auto; text-align:center;">' +
          '<h3 style="margin-bottom:8px;">Личные сообщения</h3>' +
          '<p style="color:#9ca3af; font-size:0.86rem; margin-bottom:16px;">Войдите в аккаунт, чтобы общаться с учениками.</p>' +
          '<button class="lt-btn-primary" onclick="AuthUI.openModal(\'login\')">Войти в аккаунт</button>' +
        '</div>';
      return;
    }

    if (params.uid && params.uid !== AppState.user.uid) {
      this.activeChatId = this.getDirectThreadId(AppState.user.uid, params.uid);
      await window.fbDb.collection('threads').doc(this.activeChatId).set({
        participants: [AppState.user.uid, params.uid],
        isGroup: false
      }, { merge: true });
    } else if (params.threadId) {
      this.activeChatId = params.threadId;
    }

       const cols = this.activeChatId ? '330px 1fr 300px' : '1fr 340px';

    root.innerHTML =
           '<div id="msgMainGrid" class="' + (this.activeChatId ? 'lt-chat-open' : '') + '" style="width:calc(100% - 32px); max-width:1540px; margin:16px auto; background:rgba(15,17,23,0.92); border:1px solid rgba(255,255,255,0.12); border-radius:8px; overflow:hidden; display:grid; grid-template-columns:' + cols + '; min-height:82vh; box-shadow:0 12px 36px rgba(0,0,0,0.55);">' +
        /* 1. ЛЕВАЯ КОЛОНКА: ДИАЛОГИ И ГРУППЫ */
        '<div class="lt-msg-col-threads" style="border-right:1px solid rgba(255,255,255,0.08); display:flex; flex-direction:column; background:rgba(10,12,16,0.5);">' +
          '<div style="padding:14px; border-bottom:1px solid rgba(255,255,255,0.08); display:flex; justify-content:space-between; align-items:center; gap:6px;">' +
            '<span style="font-weight:800; font-size:0.95rem; color:#fff;">' + (this.showArchived ? 'Архив диалогов' : 'Диалоги') + '</span>' +
            '<div style="display:flex; gap:5px;">' +
              '<button class="lt-icon-btn" style="padding:3px 8px; font-size:0.74rem;" onclick="MessagesPage.toggleArchiveView()">' + (this.showArchived ? 'Активные' : 'Архив') + '</button>' +
              '<button class="lt-icon-btn" style="padding:3px 8px; font-size:0.74rem;" onclick="MessagesPage.openCreateGroupModal()">+ Группа</button>' +
            '</div>' +
          '</div>' +
          '<div style="padding:10px; position:relative;">' +
                       '<input type="text" readonly onfocus="this.removeAttribute(\'readonly\')" autocomplete="new-password" data-lpignore="true" class="lt-input" style="font-size:0.8rem; padding:7px 10px;" placeholder="Поиск диалога..." value="' + this.searchQuery + '" oninput="MessagesPage.filterThreads(this.value)">' +
          '</div>' +
          '<div id="msgThreadsList" style="flex:1; overflow-y:auto;">' +
            '<div style="padding:20px; text-align:center; color:#6b7280; font-size:0.82rem;">Загрузка диалогов...</div>' +
          '</div>' +
        '</div>' +

        /* 2. ЦЕНТРАЛЬНАЯ КОЛОНКА: ОКНО ЧАТА (ПОКАЗЫВАЕТСЯ ТОЛЬКО ЕСЛИ ВЫБРАН ЧАТ) */
        (this.activeChatId
          ? '<div id="msgChatArea" class="lt-msg-col-chat" style="display:flex; flex-direction:column; background:rgba(18,20,28,0.45); border-right:1px solid rgba(255,255,255,0.08);"></div>'
          : '') +

        /* 3. ПРАВАЯ КОЛОНКА: СПИСОК ДРУЗЕЙ */
        '<div class="lt-msg-col-friends" style="display:flex; flex-direction:column; background:rgba(10,12,16,0.35);">' +
          '<div style="padding:14px; border-bottom:1px solid rgba(255,255,255,0.08); display:flex; justify-content:space-between; align-items:center;">' +
            '<span style="font-weight:700; font-size:0.86rem; color:#fff;">Друзья</span>' +
            '<button class="lt-icon-btn" style="padding:2px 7px; font-size:0.72rem;" onclick="Router.go(\'friends\')">Все</button>' +
          '</div>' +
          '<div id="msgFriendsList" style="flex:1; overflow-y:auto; padding:8px;">' +
            '<div style="padding:16px; text-align:center; color:#6b7280; font-size:0.78rem;">Загрузка друзей...</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    this.listenThreads();
    this.loadFriendsSidebar();
       if (this.activeChatId) {
      await this.openChat(this.activeChatId);
      if (params.groupModal && window.GroupManager) {
        GroupManager.openGroupModal(this.activeChatId, params.groupModal);
      }
    }
  },
  toggleArchiveView() {
    this.showArchived = !this.showArchived;
    this.render(document.getElementById('appRoot'));
  },

  closeActiveChat() {
    this.activeChatId = null;
    if (this.unsubMessages) this.unsubMessages();
    this.render(document.getElementById('appRoot'));
  },

  listenThreads() {
    if (this.unsubThreads) this.unsubThreads();
    const myUid = AppState.user.uid;

    this.unsubThreads = window.fbDb.collection('threads')
      .where('participants', 'array-contains', myUid)
      .onSnapshot(async snap => {
        const items = [];
        snap.forEach(doc => items.push({ id: doc.id, ...doc.data() }));
        items.sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0));
        this.threadsList = items;
        await this.renderThreadsList();
      });
  },

  async renderThreadsList() {
    const box = document.getElementById('msgThreadsList');
    if (!box) return;
    const myUid = AppState.user.uid;

    const filtered = this.threadsList.filter(t => {
      const archivedForMe = !!(t.archivedBy && t.archivedBy[myUid]);
      return this.showArchived ? archivedForMe : !archivedForMe;
    });

    if (!filtered.length) {
      box.innerHTML = '<div style="padding:24px 14px; text-align:center; color:#6b7280; font-size:0.8rem;">' +
        (this.showArchived ? 'В архиве пока пусто.' : 'Активных диалогов нет.<br>Выберите друга справа или создайте группу.') +
      '</div>';
      return;
    }

    let html = '';
    for (const t of filtered) {
      let title = t.groupTitle || '';
      let avatarHtml = '';

      if (t.isGroup) {
        title = title || 'Групповой чат (' + (t.participants?.length || 0) + ')';
        avatarHtml = '<div style="width:40px; height:40px; background:rgba(220,38,38,0.2); border:1px solid rgba(220,38,38,0.45); border-radius:6px; display:flex; align-items:center; justify-content:center; font-weight:800; color:#fca5a5;">ГР</div>';
      } else {
        const peerUid = (t.participants || []).find(u => u !== myUid) || myUid;
        const peer = await this.getUserInfo(peerUid);
        title = peer.nick || 'Ученик';
        avatarHtml = peer.avatarUrl
          ? '<img src="' + peer.avatarUrl + '" style="width:40px; height:40px; object-fit:cover; border-radius:6px; border:1px solid rgba(255,255,255,0.14);">'
          : '<div style="width:40px; height:40px; background:#1f222d; border-radius:6px; border:1px solid rgba(255,255,255,0.14); display:flex; align-items:center; justify-content:center; font-weight:800;">' + title.charAt(0).toUpperCase() + '</div>';
      }

      if (this.searchQuery && !title.toLowerCase().includes(this.searchQuery.toLowerCase())) continue;

      const isActive = this.activeChatId === t.id;
      const isUnread = t.lastSender && t.lastSender !== myUid && !(t.readBy && t.readBy[myUid]);

      html +=
        '<div style="display:flex; align-items:center; gap:10px; padding:10px 12px; border-bottom:1px solid rgba(255,255,255,0.05); background:' + (isActive ? 'rgba(220,38,38,0.16)' : 'transparent') + ';">' +
          '<div onclick="MessagesPage.openChat(\'' + t.id + '\')" style="display:flex; align-items:center; gap:10px; flex:1; min-width:0; cursor:pointer;">' +
            avatarHtml +
            '<div style="flex:1; min-width:0;">' +
              '<div style="display:flex; align-items:center; gap:6px;">' +
                '<span style="font-size:0.85rem; font-weight:700; color:#fff; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + title + '</span>' +
                (isUnread ? '<span style="width:8px; height:8px; border-radius:50%; background:#ef4444; flex-shrink:0;"></span>' : '') +
              '</div>' +
              '<div style="font-size:0.75rem; color:' + (isUnread ? '#fff' : '#9ca3af') + '; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-top:2px;">' +
                (t.lastText || 'Нет сообщений') +
              '</div>' +
            '</div>' +
          '</div>' +
          '<button class="lt-arrow-toggle" style="padding:3px 7px;" onclick="MessagesPage.openThreadMenu(this, \'' + t.id + '\', ' + !!t.isGroup + ')"><span class="lt-arr">▾</span></button>' +
        '</div>';
    }
    box.innerHTML = html || '<div style="padding:16px; text-align:center; color:#6b7280; font-size:0.8rem;">Ничего не найдено</div>';
  },

  filterThreads(val) {
    this.searchQuery = val;
    this.renderThreadsList();
  },
  async getUserInfo(uid) {
    if (typeof AppState.usersMap !== 'undefined' && AppState.usersMap[uid]) {
      return AppState.usersMap[uid];
    }
    try {
      const doc = await window.fbDb.collection('users').doc(uid).get();
      if (doc.exists) {
        const data = { uid, ...doc.data() };
        if (!AppState.usersMap) AppState.usersMap = {};
        AppState.usersMap[uid] = data;
        return data;
      }
    } catch (e) {}
    return { uid, nick: 'Ученик' };
  },

  async loadFriendsSidebar() {
    const box = document.getElementById('msgFriendsList');
    if (!box || !AppState.user) return;

    try {
      const myDoc = await window.fbDb.collection('users').doc(AppState.user.uid).get();
      const friendsUids = (myDoc.exists && Array.isArray(myDoc.data().friends)) ? myDoc.data().friends : [];

      if (!friendsUids.length) {
        box.innerHTML = '<div style="padding:20px 10px; text-align:center; color:#6b7280; font-size:0.78rem;">У вас пока нет друзей.<br>Найдите учеников в разделе «Друзья».</div>';
        return;
      }

      let html = '';
      for (const fUid of friendsUids) {
        const u = await this.getUserInfo(fUid);
        const nick = u.nick || 'Ученик';
        const ava = u.avatarUrl
          ? '<img src="' + u.avatarUrl + '" style="width:34px; height:34px; object-fit:cover; border-radius:6px; border:1px solid rgba(255,255,255,0.14);">'
          : '<div style="width:34px; height:34px; background:#1f222d; border-radius:6px; border:1px solid rgba(255,255,255,0.14); display:flex; align-items:center; justify-content:center; font-weight:800; font-size:0.85rem;">' + nick.charAt(0).toUpperCase() + '</div>';

        html +=
          '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:7px 8px; border-radius:6px; margin-bottom:4px; background:rgba(255,255,255,0.03);">' +
            '<div onclick="Router.go(\'profile\', { uid: \'' + fUid + '\' })" style="display:flex; align-items:center; gap:8px; cursor:pointer; flex:1; min-width:0;">' +
              ava +
              '<span style="font-size:0.82rem; font-weight:700; color:#e5e7eb; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + nick + '</span>' +
            '</div>' +
            '<button class="lt-arrow-toggle" style="padding:3px 7px;" onclick="MessagesPage.openFriendMenu(this, \'' + fUid + '\')"><span class="lt-arr">▾</span></button>' +
          '</div>';
      }
      box.innerHTML = html;
    } catch (e) {
      box.innerHTML = '<div style="padding:12px; color:#f87171; font-size:0.78rem;">Ошибка загрузки друзей</div>';
    }
  },

  openFriendMenu(btn, friendUid) {
    GlassUI.toggleDropdown(btn, [
      { title: 'Написать сообщение', onClick: () => Router.go('messages', { uid: friendUid }) },
      { title: 'Добавить в группу', onClick: () => this.inviteToGroup(friendUid) },
      { title: 'Перейти в профиль', onClick: () => Router.go('profile', { uid: friendUid }) },
      { title: 'Отправить вложение', onClick: async () => {
          await Router.go('messages', { uid: friendUid });
          setTimeout(() => {
            const attachBtn = document.getElementById('msgAttachBtn');
            if (attachBtn) this.openAttachMenu(attachBtn);
          }, 250);
        }
      }
    ]);
  },

   async openThreadMenu(btn, threadId, isGroup) {
    const myUid = AppState.user.uid;
    const tDoc = await window.fbDb.collection('threads').doc(threadId).get();
    const tData = tDoc.exists ? tDoc.data() : {};
    const creatorUid = tData.creatorUid || (Array.isArray(tData.participants) ? tData.participants.at(0) : '');
    const isCreator = isGroup && (creatorUid === myUid);

    const items = [
      {
        title: this.showArchived ? 'Вернуть из архива' : 'Отправить в архив',
        onClick: async () => {
          await window.fbDb.collection('threads').doc(threadId).set({
            archivedBy: { [myUid]: !this.showArchived }
          }, { merge: true });
          if (this.activeChatId === threadId) this.closeActiveChat();
        }
      },
      {
        title: isGroup ? 'Участники и управление' : 'Пригласить друга (Группа)',
        onClick: () => isGroup ? GroupManager.openGroupModal(threadId, 'members') : this.promptInviteFriend(threadId)
      }
    ];

    if (isGroup) {
      items.push({
        title: 'Покинуть группу',
        danger: !isCreator,
        onClick: () => this.leaveGroup(threadId)
      });
      if (isCreator) {
        items.push({
          title: 'Удалить группу для всех',
          danger: true,
          onClick: () => this.deleteThreadCompletely(threadId)
        });
      }
    } else {
      items.push({
        title: 'Удалить диалог',
        danger: true,
        onClick: () => this.deleteThreadCompletely(threadId)
      });
    }

    GlassUI.toggleDropdown(btn, items);
  },

  async leaveGroup(threadId) {
    const myUid = AppState.user.uid;
    const ref = window.fbDb.collection('threads').doc(threadId);
    const doc = await ref.get();
    if (!doc.exists) return;
    const data = doc.data();
    const rest = (data.participants || []).filter(u => u !== myUid);

    if (rest.length === 0) {
      return this.deleteThreadCompletely(threadId);
    }

    const updates = {
      participants: firebase.firestore.FieldValue.arrayRemove(myUid),
      admins: firebase.firestore.FieldValue.arrayRemove(myUid)
    };
    if (data.creatorUid === myUid) {
      const nextAdmin = (data.admins || []).find(u => u !== myUid) || rest.at(0);
      updates.creatorUid = nextAdmin;
      updates.admins = firebase.firestore.FieldValue.arrayUnion(nextAdmin);
    }

    await ref.update(updates);
    if (this.activeChatId === threadId) this.closeActiveChat();
  },

  async deleteThreadCompletely(threadId) {
    const ref = window.fbDb.collection('threads').doc(threadId);
    const msgs = await ref.collection('messages').get();
    const batch = window.fbDb.batch();
    msgs.forEach(d => batch.delete(d.ref));
    batch.delete(ref);
    await batch.commit();
    if (this.activeChatId === threadId) this.closeActiveChat();
  },


   async openChat(threadId) {
    if (typeof Router !== 'undefined' && Router.currentRoute?.page === 'messages') {
      const prevGroup = Router.currentRoute.params?.threadId === threadId ? Router.currentRoute.params?.groupModal : undefined;
      const nextParams = prevGroup ? { threadId, groupModal: prevGroup } : { threadId };
      Router.currentRoute.params = nextParams;
      if (Router.historyStack[Router.historyIndex]) {
        Router.historyStack[Router.historyIndex].params = nextParams;
      }
      sessionStorage.setItem('lt_saved_route', JSON.stringify(Router.currentRoute));
    }
    if (!this.activeChatId) {
      this.activeChatId = threadId;
      return this.render(document.getElementById('appRoot'));
    }
    this.activeChatId = threadId;
    this.renderThreadsList();

    const chatArea = document.getElementById('msgChatArea');
    if (!chatArea) return;

    const tDoc = await window.fbDb.collection('threads').doc(threadId).get();
    const tData = tDoc.exists ? tDoc.data() : { participants: [AppState.user.uid] };
    const myUid = AppState.user.uid;

    let chatTitle = tData.groupTitle || 'Групповой чат';
    let subTitle = (tData.participants?.length || 1) + ' участн. · Нажмите для управления группой';
    let headerClick = 'onclick="GroupManager.openGroupModal(\'' + threadId + '\')" style="cursor:pointer;"';
    const isBannedHere = tData.isGroup && tData.banned && (tData.banned[myUid] || 0) > Date.now();
    let canSend = !isBannedHere;

    if (!tData.isGroup) {
      const peerUid = (tData.participants || []).find(u => u !== myUid) || myUid;
      const peer = await this.getUserInfo(peerUid);
      chatTitle = peer.nick || 'Ученик';
      subTitle = 'Нажмите на имя, чтобы открыть профиль';
      headerClick = 'onclick="Router.go(\'profile\', { uid: \'' + peerUid + '\' })" style="cursor:pointer;"';
      canSend = peer.allowMessages !== false;
    }

    chatArea.innerHTML =
      '<div style="padding:12px 16px; border-bottom:1px solid rgba(255,255,255,0.08); display:flex; justify-content:space-between; align-items:center; background:rgba(15,17,23,0.65);">' +
        '<button type="button" class="lt-msg-back-btn lt-icon-btn" style="padding:5px 10px; margin-right:8px; flex-shrink:0;" onclick="MessagesPage.closeActiveChat()">← К диалогам</button>' +
        '<div ' + headerClick + '>' +
          '<div style="font-weight:800; font-size:0.95rem; color:#fff;">' + chatTitle + '</div>' +
          '<div style="font-size:0.72rem; color:#9ca3af;">' + subTitle + '</div>' +
        '</div>' +
                '<div style="display:flex; align-items:center; gap:6px;">' +
          '<button class="lt-arrow-toggle" style="padding:4px 9px;" title="Действия с чатом" onclick="MessagesPage.openChatHeaderMenu(this, \'' + threadId + '\', ' + !!tData.isGroup + ')"><span class="lt-arr">▾</span></button>' +
          '<button class="lt-icon-btn" style="padding:4px 9px; font-weight:800; border-color:rgba(255,255,255,0.2);" title="Закрыть диалог" onclick="MessagesPage.closeActiveChat()">X</button>' +
        '</div>' +
      '</div>' +
        '<div id="msgHistoryBox" style="flex:1; overflow-y:auto; padding:16px; display:flex; flex-direction:column; gap:8px; max-height:52vh; background-image:radial-gradient(rgba(255,255,255,0.045) 1px, transparent 1px); background-size:18px 18px;">' +
        '<div style="text-align:center; color:#6b7280; font-size:0.8rem;">Загрузка истории...</div>' +
      '</div>' +
         (canSend
        ? '<div style="border-top:1px solid rgba(255,255,255,0.08); background:rgba(15,17,23,0.8);">' +
            '<div id="msgActionBanner" style="display:none; padding:6px 12px; background:rgba(220,38,38,0.14); border-bottom:1px solid rgba(220,38,38,0.3); font-size:0.78rem; color:#e5e7eb; justify-content:space-between; align-items:center;">' +
              '<span id="msgActionBannerText" style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;"></span>' +
              '<button type="button" class="lt-icon-btn" style="padding:1px 6px; font-size:0.72rem;" onclick="MessagesPage.cancelMsgAction()">X</button>' +
            '</div>' +
          '<div style="padding:10px 12px; display:flex; align-items:flex-end; gap:8px;">' +
          '<div id="msgPendingImages" style="display:none; gap:8px; flex-wrap:wrap; margin-bottom:8px;"></div>' +
          '<textarea id="msgInputText" rows="2" class="lt-input" style="flex:1; resize:none; line-height:1.35;" placeholder="Напишите сообщение..." onkeydown="if(event.key===\'Enter\' && !event.shiftKey){ event.preventDefault(); MessagesPage.sendMessage(); }" onpaste="MessagesPage.handlePaste(event)"></textarea>' +
              '<div style="display:flex; flex-direction:column; gap:6px;">' +
                '<button id="msgAttachBtn" type="button" class="lt-btn-secondary" style="padding:6px 12px; font-size:0.78rem;" onclick="MessagesPage.openAttachMenu(this)">Вложение ▾</button>' +
                '<button id="msgSubmitBtn" type="button" class="lt-btn-primary" style="padding:7px 14px; font-size:0.82rem;" onclick="MessagesPage.sendMessage()">Отправить</button>' +
              '</div>' +
            '</div>' +
          '</div>'
        : '<div style="padding:14px; border-top:1px solid rgba(255,255,255,0.08); text-align:center; color:#9ca3af; font-size:0.8rem;">Пользователь ограничил отправку сообщений.</div>');

    if (this.unsubMessages) this.unsubMessages();

    window.fbDb.collection('threads').doc(threadId).set({
      readBy: { [myUid]: true }
    }, { merge: true }).catch(() => {});

    this.unsubMessages = window.fbDb.collection('threads').doc(threadId).collection('messages')
      .orderBy('createdAt', 'asc')
      .onSnapshot(async snap => {
        const historyBox = document.getElementById('msgHistoryBox');
        if (!historyBox) return;

        const introCard =
          '<div style="margin:8px auto 14px; padding:12px 18px; background:rgba(15,17,23,0.75); border:1px solid rgba(255,255,255,0.08); border-radius:8px; text-align:center; max-width:340px;">' +
            '<div style="font-size:0.86rem; font-weight:800; color:#fff;">' + chatTitle + '</div>' +
            '<div style="font-size:0.74rem; color:#9ca3af; margin-top:3px;">' +
              (tData.isGroup ? 'Групповой чат для практики и общения' : 'Личная переписка в Lingvo Trainer') +
            '</div>' +
          '</div>';

        if (snap.empty) {
          historyBox.innerHTML =
            '<div style="margin:auto; text-align:center;">' +
              introCard +
              '<div style="font-size:0.78rem; color:#9ca3af; margin-bottom:10px;">Начните диалог быстрой фразой:</div>' +
              '<div style="display:flex; gap:6px; justify-content:center; flex-wrap:wrap;">' +
                '<button type="button" class="lt-btn-secondary" style="padding:4px 10px; font-size:0.76rem;" onclick="MessagesPage.sendQuickPhrase(\'Привет! 👋\')">Привет! 👋</button>' +
                '<button type="button" class="lt-btn-secondary" style="padding:4px 10px; font-size:0.76rem;" onclick="MessagesPage.sendQuickPhrase(\'안녕하세요! (Привет!)\')">안녕하세요!</button>' +
                '<button type="button" class="lt-btn-secondary" style="padding:4px 10px; font-size:0.76rem;" onclick="MessagesPage.sendQuickPhrase(\'Потренируем слова?\')">Потренируем слова?</button>' +
              '</div>' +
            '</div>';
          return;
        }

        const isGroupAdmin = tData.isGroup && (tData.creatorUid === myUid || (Array.isArray(tData.admins) && tData.admins.includes(myUid)));
        let msgsHtml = introCard;

        for (const doc of snap.docs) {
          const m = doc.data();
          const msgId = doc.id;
          const isMe = m.senderUid === myUid;
          const timeStr = m.createdAt?.toDate
            ? m.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : '';

          const sInfo = await this.getUserInfo(m.senderUid);
          const sNick = sInfo.nick || 'Ученик';

          let senderLabel = '';
          if (tData.isGroup && !isMe) {
            senderLabel = '<div onclick="Router.go(\'profile\', { uid: \'' + m.senderUid + '\' })" style="font-size:0.7rem; font-weight:700; color:#fca5a5; cursor:pointer; margin-bottom:2px;">' + sNick + '</div>';
          }

          /* Блок цитаты (если это ответ на сообщение) */
          let replyHtml = '';
          if (m.replyTo && m.replyTo.text) {
            replyHtml =
              '<div style="margin-bottom:5px; padding:4px 8px; background:rgba(0,0,0,0.28); border-left:2px solid #f87171; border-radius:4px; font-size:0.74rem; color:#d1d5db;">' +
                `<div style="font-weight:700; color:#fca5a5; font-size:0.7rem;">${this.escHtml(m.replyTo.nick || 'Ответ')}</div>` +
             `<div style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:240px;">${this.escHtml(m.replyTo.text)}</div>` +
              '</div>';
          }

          /* Вложения: фото, аудио, видео, карточка слова */
          let attachHtml = '';
          if (m.imageUrl) {
                 attachHtml += '<img src="' + m.imageUrl + '" onclick="MessagesPage.openImageViewer(this.currentSrc || this.src)" style="max-width:230px; border-radius:6px; margin-top:6px; display:block; border:1px solid rgba(255,255,255,0.14); cursor:zoom-in;">';
          }
          if (m.audioUrl) {
            attachHtml +=
              '<div style="margin-top:6px;">' +
                (m.audioTitle ? '<div style="font-size:0.74rem; color:#fca5a5; margin-bottom:3px;">🎵 ' + m.audioTitle + '</div>' : '') +
                '<audio controls src="' + m.audioUrl + '" style="height:32px; max-width:240px;"></audio>' +
              '</div>';
          }
          if (m.videoUrl) {
            attachHtml +=
              '<div style="margin-top:6px;">' +
                '<video controls src="' + m.videoUrl + '" style="max-width:240px; max-height:180px; border-radius:6px; border:1px solid rgba(255,255,255,0.14);"></video>' +
              '</div>';
          }
          if (m.wordCard) {
            attachHtml += '<div style="margin-top:6px; padding:7px 10px; background:rgba(0,0,0,0.35); border-left:3px solid #dc2626; border-radius:4px; font-size:0.8rem;"><strong>Слово:</strong> ' + m.wordCard + '</div>';
          }
      if (m.reportCard) {
        const isResolved = m.reportCard.status === 'resolved';
        const statusBadge = isResolved
          ? '<span style="font-size:0.7rem; padding:2px 7px; background:rgba(34,197,94,0.16); border:1px solid #22c55e; color:#4ade80; font-weight:700;">Вопрос решён · Прочитано</span>'
          : '<span style="font-size:0.7rem; padding:2px 7px; background:rgba(245,158,11,0.16); border:1px solid #f59e0b; color:#fbbf24; font-weight:700;">На рассмотрении</span>';
        const linkHtml = m.reportCard.commId
          ? '<div style="margin-top:6px;"><button type="button" class="lt-btn-secondary" style="padding:4px 9px; font-size:0.74rem;" onclick="Router.go(\'community\', { id: \'' + m.reportCard.commId + '\' })">Открыть запись: ' + this.escHtml(m.reportCard.linkLabel || 'Перейти к посту') + '</button></div>'
          : '';
        attachHtml +=
          '<div style="margin-top:6px; padding:10px 12px; background:rgba(220,38,38,0.12); border:1px solid rgba(255,59,92,0.45);">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">' +
              '<span style="font-size:0.76rem; font-weight:800; color:#ff3b5c; letter-spacing:0.3px;">ЖАЛОБА НА ЗАПИСЬ</span>' +
              statusBadge +
            '</div>' +
            '<div style="font-size:0.8rem; color:#f3f4f6; margin-bottom:3px;"><strong>Причина:</strong> ' + this.escHtml(m.reportCard.reason || 'Нарушение правил') + '</div>' +
            (m.reportCard.details ? '<div style="font-size:0.78rem; color:#d1d5db;">' + this.escHtml(m.reportCard.details) + '</div>' : '') +
            linkHtml +
          '</div>';
      }
          /* Реакции на сообщение */
          const reactions = m.reactions || {};
          let reactBadges = '';
          Object.keys(reactions).forEach(emoji => {
            const users = Array.isArray(reactions[emoji]) ? reactions[emoji] : [];
            if (users.length > 0) {
              const iReacted = users.includes(myUid);
              reactBadges +=
                '<span onclick="MessagesPage.toggleReaction(\'' + msgId + '\', \'' + emoji + '\')" style="cursor:pointer; padding:1px 6px; border-radius:10px; font-size:0.72rem; background:' + (iReacted ? 'rgba(220,38,38,0.3)' : 'rgba(255,255,255,0.08)') + '; border:1px solid ' + (iReacted ? 'rgba(220,38,38,0.6)' : 'rgba(255,255,255,0.12)') + '; color:#fff;">' +
                  emoji + ' ' + users.length +
                '</span>';
            }
          });
          const reactionsRow = reactBadges ? '<div style="display:flex; gap:4px; flex-wrap:wrap; margin-top:5px;">' + reactBadges + '</div>' : '';

          const safeText = (m.text || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ');
          const safeNick = sNick.replace(/'/g, "\\'");

          msgsHtml +=
            '<div class="lt-msg-bubble" style="position:relative; align-self:' + (isMe ? 'flex-end' : 'flex-start') + '; max-width:74%; background:' + (isMe ? 'rgba(220,38,38,0.22)' : 'rgba(255,255,255,0.07)') + '; border:1px solid ' + (isMe ? 'rgba(220,38,38,0.45)' : 'rgba(255,255,255,0.1)') + '; padding:8px 26px 8px 12px; border-radius:8px;">' +
              '<button type="button" class="lt-msg-menu-btn" title="Действия" onclick="MessagesPage.openMessageMenu(this, \'' + msgId + '\', ' + isMe + ', ' + !!isGroupAdmin + ', \'' + safeNick + '\', \'' + safeText + '\')">▾</button>' +
              senderLabel +
              replyHtml +
              (m.text ? `<div style="font-size:0.86rem; color:#fff; word-break:break-word; white-space:pre-wrap;">${this.escHtml(m.text)}</div>` : '') +
              attachHtml +
              reactionsRow +
              '<div style="font-size:0.66rem; color:#9ca3af; text-align:right; margin-top:4px;">' +
                (m.edited ? '<span style="margin-right:4px; font-style:italic;">(ред.)</span>' : '') +
                timeStr +
              '</div>' +
            '</div>';
        }
        historyBox.innerHTML = msgsHtml;
        historyBox.scrollTop = historyBox.scrollHeight;
      });
  },
  sendQuickPhrase(phrase) {
    const input = document.getElementById('msgInputText');
    if (input) input.value = phrase;
    this.sendMessage();
  },
    openChatHeaderMenu(btn, threadId, isGroup) {
    const items = isGroup
      ? [
          { title: 'Участники и управление', onClick: () => GroupManager.openGroupModal(threadId, 'members') },
          { title: 'Вложения группы', onClick: () => GroupManager.openGroupModal(threadId, 'attachments') },
          { title: 'Пригласить друга', onClick: () => this.promptInviteFriend(threadId) },
          { title: 'Покинуть группу', danger: true, onClick: () => this.leaveGroup(threadId) }
        ]
      : [
          { title: 'Открыть профиль собеседника', onClick: async () => {
              const doc = await window.fbDb.collection('threads').doc(threadId).get();
              const peerUid = (doc.data()?.participants || []).find(u => u !== AppState.user.uid);
              if (peerUid) Router.go('profile', { uid: peerUid });
            }
          },
          { title: 'Вложения', onClick: () => GroupManager.openGroupModal(threadId, 'attachments') },
          { title: 'Пригласить друга (Группа)', onClick: () => this.promptInviteFriend(threadId) },
          { title: 'Удалить диалог', danger: true, onClick: () => this.deleteThreadCompletely(threadId) }
        ];

    GlassUI.toggleDropdown(btn, items);
  },
     openMessageMenu(btn, msgId, isMe, isGroupAdmin, senderNick, msgText) {
    const existing = document.getElementById('ltMsgActionPop');
    if (existing) { existing.remove(); return; }

    const pop = document.createElement('div');
    pop.id = 'ltMsgActionPop';
    pop.style.cssText = 'position:fixed; z-index:9999; background:rgba(18,20,28,0.98); border:1px solid rgba(255,255,255,0.16); border-radius:6px; padding:6px; box-shadow:0 8px 24px rgba(0,0,0,0.75); min-width:175px;';
    const rect = btn.getBoundingClientRect();
    pop.style.left = Math.min(window.innerWidth - 190, Math.max(10, rect.left - 130)) + 'px';
    pop.style.top = (rect.bottom + 4) + 'px';

    const emojis = ['👍', '❤️', '😂', '🔥', '👏'];
    let emojiHtml = '<div style="display:flex; justify-content:space-between; padding-bottom:6px; margin-bottom:4px; border-bottom:1px solid rgba(255,255,255,0.08);">';
    emojis.forEach(em => {
      emojiHtml += '<span onclick="document.getElementById(\'ltMsgActionPop\')?.remove(); MessagesPage.toggleReaction(\'' + msgId + '\', \'' + em + '\');" style="cursor:pointer; font-size:1rem; padding:2px 4px; border-radius:4px;" onmouseover="this.style.background=\'rgba(255,255,255,0.12)\'" onmouseout="this.style.background=\'transparent\'">' + em + '</span>';
    });
    emojiHtml += '</div>';

    let actionsHtml =
      '<div onclick="document.getElementById(\'ltMsgActionPop\')?.remove(); MessagesPage.startReply(\'' + msgId + '\', \'' + senderNick + '\', \'' + msgText + '\');" style="padding:6px 8px; font-size:0.8rem; color:#fff; cursor:pointer; border-radius:4px;" onmouseover="this.style.background=\'rgba(255,255,255,0.1)\'" onmouseout="this.style.background=\'transparent\'">Ответить</div>';

    if (isMe && msgText) {
      actionsHtml +=
        '<div onclick="document.getElementById(\'ltMsgActionPop\')?.remove(); MessagesPage.startEdit(\'' + msgId + '\', \'' + msgText + '\');" style="padding:6px 8px; font-size:0.8rem; color:#fff; cursor:pointer; border-radius:4px;" onmouseover="this.style.background=\'rgba(255,255,255,0.1)\'" onmouseout="this.style.background=\'transparent\'">Редактировать</div>';
    }
    if (isMe || isGroupAdmin) {
      actionsHtml +=
        '<div onclick="document.getElementById(\'ltMsgActionPop\')?.remove(); MessagesPage.deleteMessage(\'' + msgId + '\');" style="padding:6px 8px; font-size:0.8rem; color:#f87171; cursor:pointer; border-radius:4px;" onmouseover="this.style.background=\'rgba(220,38,38,0.15)\'" onmouseout="this.style.background=\'transparent\'">Удалить</div>';
    }

    pop.innerHTML = emojiHtml + actionsHtml;
    document.body.appendChild(pop);
    setTimeout(() => {
      const closeFn = (e) => {
        if (!pop.contains(e.target) && e.target !== btn) {
          pop.remove();
          document.removeEventListener('click', closeFn);
        }
      };
      document.addEventListener('click', closeFn);
    }, 10);
  },

  startReply(msgId, nick, text) {
    this.editingMsgId = null;
    this.replyToMsg = { msgId, nick, text: text || 'Вложение' };
    const banner = document.getElementById('msgActionBanner');
    const bText = document.getElementById('msgActionBannerText');
    const subBtn = document.getElementById('msgSubmitBtn');
    if (banner && bText) {
      banner.style.display = 'flex';
      bText.textContent = 'Ответ ' + nick + ': ' + (text || 'Вложение');
    }
    if (subBtn) subBtn.textContent = 'Отправить';
    document.getElementById('msgInputText')?.focus();
  },

  startEdit(msgId, text) {
    this.replyToMsg = null;
    this.editingMsgId = msgId;
    const banner = document.getElementById('msgActionBanner');
    const bText = document.getElementById('msgActionBannerText');
    const input = document.getElementById('msgInputText');
    const subBtn = document.getElementById('msgSubmitBtn');
    if (banner && bText) {
      banner.style.display = 'flex';
      bText.textContent = 'Редактирование сообщения';
    }
    if (input) {
      input.value = text;
      input.focus();
    }
    if (subBtn) subBtn.textContent = 'Сохранить';
  },

  cancelMsgAction() {
    this.replyToMsg = null;
    this.editingMsgId = null;
    const banner = document.getElementById('msgActionBanner');
    const input = document.getElementById('msgInputText');
    const subBtn = document.getElementById('msgSubmitBtn');
    if (banner) banner.style.display = 'none';
    if (input) input.value = '';
    if (subBtn) subBtn.textContent = 'Отправить';
  },

  async deleteMessage(msgId) {
    if (!this.activeChatId) return;
    await window.fbDb.collection('threads').doc(this.activeChatId).collection('messages').doc(msgId).delete();
  },

  async toggleReaction(msgId, emoji) {
    if (!this.activeChatId || !AppState.user) return;
    const myUid = AppState.user.uid;
    const ref = window.fbDb.collection('threads').doc(this.activeChatId).collection('messages').doc(msgId);
    const doc = await ref.get();
    if (!doc.exists) return;
    const reactions = doc.data().reactions || {};
    const list = Array.isArray(reactions[emoji]) ? reactions[emoji] : [];
    reactions[emoji] = list.includes(myUid) ? list.filter(u => u !== myUid) : [...list, myUid];
    await ref.update({ reactions });
  },

  openAttachMenu(btn) {
    const existing = document.getElementById('ltCustomAttachPop');
    if (existing) { existing.remove(); return; }

    const pop = document.createElement('div');
    pop.id = 'ltCustomAttachPop';
    pop.style.cssText = 'position:fixed; z-index:9998; background:rgba(18,20,28,0.98); border:1px solid rgba(255,255,255,0.16); border-radius:6px; padding:4px; box-shadow:0 8px 24px rgba(0,0,0,0.7); min-width:210px;';
    const rect = btn.getBoundingClientRect();
    pop.style.left = Math.max(10, rect.left - 95) + 'px';
    pop.style.top = (rect.top - 178) + 'px';

    const itemStyle = 'padding:7px 10px; font-size:0.82rem; color:#fff; cursor:pointer; border-radius:4px;';
    pop.innerHTML =
      '<div onclick="document.getElementById(\'ltCustomAttachPop\')?.remove(); MessagesPage.pickDeviceImage();" style="' + itemStyle + '" onmouseover="this.style.background=\'rgba(255,255,255,0.1)\'" onmouseout="this.style.background=\'transparent\'">Фото с устройства</div>' +
      '<div onclick="document.getElementById(\'ltCustomAttachPop\')?.remove(); MessagesPage.openAlbumPhotoModal();" style="' + itemStyle + '" onmouseover="this.style.background=\'rgba(255,255,255,0.1)\'" onmouseout="this.style.background=\'transparent\'">Фото из моих альбомов</div>' +
      '<div onclick="document.getElementById(\'ltCustomAttachPop\')?.remove(); MessagesPage.openMediaModal(\'audio\');" style="' + itemStyle + '" onmouseover="this.style.background=\'rgba(255,255,255,0.1)\'" onmouseout="this.style.background=\'transparent\'">Аудио / Песня</div>' +
      '<div onclick="document.getElementById(\'ltCustomAttachPop\')?.remove(); MessagesPage.openMediaModal(\'video\');" style="' + itemStyle + '" onmouseover="this.style.background=\'rgba(255,255,255,0.1)\'" onmouseout="this.style.background=\'transparent\'">Видеозапись</div>' +
      '<div onclick="document.getElementById(\'ltCustomAttachPop\')?.remove(); MessagesPage.openWordCardModal();" style="' + itemStyle + '" onmouseover="this.style.background=\'rgba(255,255,255,0.1)\'" onmouseout="this.style.background=\'transparent\'">Карточка слова</div>';

    document.body.appendChild(pop);
    setTimeout(() => {
      const closeHandler = (e) => {
        if (!pop.contains(e.target) && e.target !== btn) {
          pop.remove();
          document.removeEventListener('click', closeHandler);
        }
      };
      document.addEventListener('click', closeHandler);
    }, 10);
  },
  

  openGlassModal(title, bodyHtml) {
    this.closeGlassModal();
    const wrap = document.createElement('div');
    wrap.id = 'ltMsgModalOverlay';
    wrap.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.72); z-index:9999; display:flex; align-items:center; justify-content:center; padding:16px;';
    wrap.onclick = (e) => { if (e.target === wrap) this.closeGlassModal(); };
    wrap.innerHTML =
      '<div class="lt-glass-modal" style="width:100%; max-width:420px; padding:18px; background:rgba(18,20,28,0.96); border:1px solid rgba(255,255,255,0.14); border-radius:8px;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:10px;">' +
          '<strong style="color:#fff; font-size:0.95rem;">' + title + '</strong>' +
          '<button type="button" class="lt-icon-btn" style="padding:2px 8px; font-weight:800;" onclick="MessagesPage.closeGlassModal()">X</button>' +
        '</div>' +
        bodyHtml +
      '</div>';
    document.body.appendChild(wrap);
  },

  closeGlassModal() {
    const el = document.getElementById('ltMsgModalOverlay');
    if (el) el.remove();
  },

  openWordCardModal() {
    this.openGlassModal(
      'Отправить карточку слова',
      '<div style="display:grid; gap:10px;">' +
        '<input id="wcOriginal" type="text" class="lt-input" placeholder="Слово (например: 사과 или Apple)">' +
        '<input id="wcTranslate" type="text" class="lt-input" placeholder="Перевод (например: яблоко)">' +
        '<button type="button" class="lt-btn-primary" style="width:100%; padding:8px;" onclick="MessagesPage.submitWordCard()">Прикрепить и отправить</button>' +
      '</div>'
    );
  },

  submitWordCard() {
    const orig = document.getElementById('wcOriginal')?.value.trim();
    const trans = document.getElementById('wcTranslate')?.value.trim();
    if (!orig) return;
    const cardText = trans ? (orig + ' — ' + trans) : orig;
    this.closeGlassModal();
    this.sendMessage({ wordCard: cardText });
  },

    pendingImages: [],
  renderPendingImages() {
    const box = document.getElementById('msgPendingImages');
    if (!box) return;
    const list = Array.isArray(this.pendingImages) ? this.pendingImages : [];
    if (!list.length) {
      box.style.display = 'none';
      box.innerHTML = '';
      return;
    }
    box.style.display = 'flex';
    box.innerHTML = list.map((src, i) =>
      '<div style="position:relative; width:68px; height:68px; border-radius:8px; overflow:hidden; border:1px solid rgba(255,255,255,0.18);">' +
        '<img src="' + src + '" onclick="MessagesPage.openPendingEditor(' + i + ')" style="width:100%; height:100%; object-fit:cover; cursor:pointer; display:block;">' +
        '<button type="button" onclick="MessagesPage.removePendingImage(' + i + ')" style="position:absolute; top:2px; right:2px; width:20px; height:20px; border:none; border-radius:50%; background:rgba(0,0,0,0.75); color:#fff; cursor:pointer; line-height:1; padding:0;">×</button>' +
      '</div>'
    ).join('');
  },

  removePendingImage(index) {
    if (!Array.isArray(this.pendingImages)) return;
    this.pendingImages.splice(index, 1);
    this.renderPendingImages();
  },
  openPendingEditor(index) {
    const src = this.pendingImages?.[index];
    if (!src) return;
    document.getElementById('msgPendingEditorModal')?.remove();

    const modal = document.createElement('div');
    modal.id = 'msgPendingEditorModal';
    modal.style.cssText = 'position:fixed; inset:0; z-index:99999; background:rgba(0,0,0,0.82); display:flex; align-items:center; justify-content:center; padding:16px;';
    modal.innerHTML =
      '<div style="background:#18181b; border:1px solid rgba(255,255,255,0.14); border-radius:12px; padding:14px; max-width:92vw; max-height:92vh; display:flex; flex-direction:column; gap:10px;">' +
        '<div style="font-size:13px; color:#a1a1aa;">Протяните рамку по картинке, чтобы обрезать</div>' +
        '<div id="msgCropStage" style="position:relative; display:inline-block; user-select:none; touch-action:none; align-self:center;">' +
          '<img id="msgCropImg" src="' + src + '" draggable="false" style="max-width:80vw; max-height:68vh; display:block;">' +
          '<div id="msgCropBox" style="display:none; position:absolute; border:2px solid #38bdf8; background:rgba(56,189,248,0.18); pointer-events:none;"></div>' +
        '</div>' +
        '<div style="display:flex; gap:8px; justify-content:flex-end;">' +
          '<button type="button" id="msgCropReset" class="lt-btn">Сбросить</button>' +
          '<button type="button" id="msgCropApply" class="lt-btn">Обрезать</button>' +
          '<button type="button" id="msgCropClose" class="lt-btn">Закрыть</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(modal);

    const stage = modal.querySelector('#msgCropStage');
    const img = modal.querySelector('#msgCropImg');
    const box = modal.querySelector('#msgCropBox');
    let start = null;
    let rect = null;

    const getPos = (e) => {
      const r = img.getBoundingClientRect();
      return {
        x: Math.max(0, Math.min(e.clientX - r.left, r.width)),
        y: Math.max(0, Math.min(e.clientY - r.top, r.height))
      };
    };

        stage.onpointerdown = (e) => {
      stage.setPointerCapture?.(e.pointerId);
      start = getPos(e);
      rect = { x: start.x, y: start.y, w: 0, h: 0 };
      box.style.display = 'block';
    };

    stage.onpointermove = (e) => {
      if (!start) return;
      const cur = getPos(e);
      rect = {
        x: Math.min(start.x, cur.x),
        y: Math.min(start.y, cur.y),
        w: Math.abs(cur.x - start.x),
        h: Math.abs(cur.y - start.y)
      };
      box.style.left = rect.x + 'px';
      box.style.top = rect.y + 'px';
      box.style.width = rect.w + 'px';
      box.style.height = rect.h + 'px';
    };

    stage.onpointerup = () => { start = null; };
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    modal.querySelector('#msgCropClose').onclick = () => modal.remove();
    modal.querySelector('#msgCropReset').onclick = () => {
      rect = null;
      box.style.display = 'none';
    };

       modal.querySelector('#msgCropApply').onclick = () => {
      if (!rect || rect.w < 10 || rect.h < 10) {
        if (window.WordsPage) WordsPage.showToast('Сначала выделите область на картинке', false);
        return;
      }
      if (!img.clientWidth || !img.clientHeight) return;
      const sx = img.naturalWidth / img.clientWidth;
      const sy = img.naturalHeight / img.clientHeight;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(rect.w * sx);
      canvas.height = Math.round(rect.h * sy);
      canvas.getContext('2d').drawImage(
        img,
        rect.x * sx, rect.y * sy, rect.w * sx, rect.h * sy,
        0, 0, canvas.width, canvas.height
      );
      this.pendingImages[index] = canvas.toDataURL('image/jpeg', 0.82);
      this.renderPendingImages();
      modal.remove();
    };
  },
    openImageViewer(src) {
    if (!src) return;
    const old = document.getElementById('ltMsgImgViewer');
    if (old) old.remove();

    const modal = document.createElement('div');
    modal.id = 'ltMsgImgViewer';
    modal.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.88); backdrop-filter:blur(6px); z-index:9999; display:flex; align-items:center; justify-content:center; padding:18px; cursor:zoom-out;';
    modal.innerHTML =
      '<button type="button" class="lt-btn-secondary" style="position:fixed; top:16px; right:16px; padding:6px 12px;">Закрыть</button>' +
      '<img src="' + src.replace(/"/g, '&quot;') + '" style="max-width:94vw; max-height:90vh; border-radius:6px; border:1px solid rgba(255,255,255,0.2); cursor:default;">';

    modal.onclick = (e) => {
      if (e.target === modal || e.target.tagName === 'BUTTON') modal.remove();
    };
    document.body.appendChild(modal);
  },
  uploadImageFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 800;
        const scale = img.width > maxW ? maxW / img.width : 1;
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        if (!Array.isArray(this.pendingImages)) this.pendingImages = [];
        this.pendingImages.push(compressed);
        this.renderPendingImages();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  },

  pickDeviceImage() {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.onchange = (e) => {
      const file = e.target.files?.item(0);
      if (file) this.uploadImageFile(file);
    };
    inp.click();
  },

  openMediaModal(type) {
    const isAudio = type === 'audio';
    this.openGlassModal(
      isAudio ? 'Прикрепить аудио / песню' : 'Прикрепить видеозапись',
      '<div style="display:grid; gap:10px;">' +
        (isAudio ? '<input id="ltMediaTitle" type="text" class="lt-input" placeholder="Название трека (необязательно)">' : '') +
        '<input id="ltMediaUrl" type="text" class="lt-input" placeholder="' + (isAudio ? 'Вставьте прямую ссылку на .mp3 / аудио...' : 'Вставьте прямую ссылку на .mp4 / видео...') + '">' +
        '<div style="font-size:0.74rem; color:#9ca3af;">Или выберите небольшой файл (до 700 КБ) с устройства:</div>' +
        '<input id="ltMediaFile" type="file" accept="' + (isAudio ? 'audio/*' : 'video/*') + '" style="font-size:0.78rem; color:#d1d5db;">' +
        '<button type="button" class="lt-btn-primary" style="width:100%; padding:8px;" onclick="MessagesPage.submitMedia(\'' + type + '\')">Отправить</button>' +
      '</div>'
    );
  },

  submitMedia(type) {
    const url = document.getElementById('ltMediaUrl')?.value.trim();
    const title = document.getElementById('ltMediaTitle')?.value.trim() || '';
   const file = document.getElementById('ltMediaFile')?.files?.item(0);

    if (url) {
      this.closeGlassModal();
      return this.sendMessage(type === 'audio' ? { audioUrl: url, audioTitle: title } : { videoUrl: url });
    }
    if (file) {
      if (file.size > 750 * 1024) return alert('Файл слишком большой для прямой отправки (максимум 750 КБ). Лучше вставьте ссылку!');
      const reader = new FileReader();
      reader.onload = (ev) => {
        this.closeGlassModal();
        this.sendMessage(type === 'audio' ? { audioUrl: ev.target.result, audioTitle: title || file.name } : { videoUrl: ev.target.result });
      };
      reader.readAsDataURL(file);
    }
  },

  async openAlbumPhotoModal() {
    this.openGlassModal(
      'Выберите фото из альбомов',
      '<div id="ltAlbumPickerGrid" style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; max-height:300px; overflow-y:auto;">' +
        '<div style="grid-column:1/-1; text-align:center; color:#9ca3af; padding:20px; font-size:0.82rem;">Загрузка ваших фото...</div>' +
      '</div>'
    );

    try {
      const myUid = AppState.user.uid;
      const urls = new Set();

      const [snap1, snap2, snapPosts] = await Promise.all([
        window.fbDb.collection('photos').where('ownerUid', '==', myUid).get(),
        window.fbDb.collection('photos').where('uid', '==', myUid).get(),
        window.fbDb.collection('posts').where('authorUid', '==', myUid).get()
      ]);

      [snap1, snap2, snapPosts].forEach(s => {
        s.forEach(doc => {
          const d = doc.data();
          const u = d.url || d.imageUrl || d.photoUrl;
          if (u) urls.add(u);
        });
      });

      const grid = document.getElementById('ltAlbumPickerGrid');
      if (!grid) return;

      if (!urls.size) {
        grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; color:#9ca3af; padding:20px; font-size:0.82rem;">У вас пока нет загруженных фото в альбомах.</div>';
        return;
      }

      let html = '';
      urls.forEach(url => {
        html += '<img src="' + url + '" onclick="MessagesPage.closeGlassModal(); MessagesPage.sendMessage({ imageUrl: \'' + url + '\' });" style="width:100%; aspect-ratio:1/1; object-fit:cover; border-radius:6px; cursor:pointer; border:1px solid rgba(255,255,255,0.15);">';
      });
      grid.innerHTML = html;
    } catch (e) {
      const grid = document.getElementById('ltAlbumPickerGrid');
      if (grid) grid.innerHTML = '<div style="grid-column:1/-1; color:#f87171; font-size:0.8rem;">Ошибка загрузки фото</div>';
    }
  },

  openCreateGroupModal(preselectUid = null) {
    this.openGlassModal(
      'Создать групповой чат',
      '<div style="display:grid; gap:10px;">' +
        '<input id="newGroupTitleInput" type="text" class="lt-input" placeholder="Название группы (например: Хангыль)">' +
        '<button type="button" class="lt-btn-primary" style="width:100%; padding:8px;" onclick="MessagesPage.submitCreateGroup(\'' + (preselectUid || '') + '\')">Создать группу</button>' +
      '</div>'
    );
  },

  async submitCreateGroup(preselectUid) {
    const title = document.getElementById('newGroupTitleInput')?.value.trim();
    if (!title) return;
    const myUid = AppState.user.uid;
    const participants = preselectUid ? [myUid, preselectUid] : [myUid];
    const readBy = { [myUid]: true };
    if (preselectUid) readBy[preselectUid] = false;

    this.closeGlassModal();
      const ref = await window.fbDb.collection('threads').add({
      isGroup: true,
      groupTitle: title,
      creatorUid: myUid,
      admins: [myUid],
      banned: {},
      participants,
      lastText: 'Группа создана',
      lastSender: myUid,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      readBy
    });
    this.openChat(ref.id);
  },

  async promptInviteFriend(threadId) {
    const myDoc = await window.fbDb.collection('users').doc(AppState.user.uid).get();
    const friends = (myDoc.exists && Array.isArray(myDoc.data().friends)) ? myDoc.data().friends : [];
    if (!friends.length) {
      return this.openGlassModal('Пригласить в группу', '<div style="color:#9ca3af; font-size:0.84rem; text-align:center; padding:12px;">У вас пока нет друзей для приглашения.</div>');
    }

    let listHtml = '<div style="display:grid; gap:6px; max-height:260px; overflow-y:auto;">';
    for (const uid of friends) {
      const u = await this.getUserInfo(uid);
      listHtml +=
        '<div style="display:flex; justify-content:space-between; align-items:center; padding:8px 10px; background:rgba(255,255,255,0.05); border-radius:6px;">' +
          '<span style="color:#fff; font-size:0.85rem; font-weight:700;">' + (u.nick || 'Ученик') + '</span>' +
          '<button type="button" class="lt-btn-primary" style="padding:4px 10px; font-size:0.76rem;" onclick="MessagesPage.confirmAddFriendToThread(\'' + threadId + '\', \'' + uid + '\')">Добавить</button>' +
        '</div>';
    }
    listHtml += '</div>';
    this.openGlassModal('Выберите друга для добавления', listHtml);
  },

  async confirmAddFriendToThread(threadId, friendUid) {
    this.closeGlassModal();
    await window.fbDb.collection('threads').doc(threadId).set({
      isGroup: true,
      participants: firebase.firestore.FieldValue.arrayUnion(friendUid)
    }, { merge: true });
    this.openChat(threadId);
  },

  async inviteToGroup(friendUid) {
    const groups = this.threadsList.filter(t => t.isGroup);
    if (!groups.length) {
      return this.openCreateGroupModal(friendUid);
    }
    let listHtml = '<div style="display:grid; gap:6px; max-height:260px; overflow-y:auto;">';
    for (const g of groups) {
      listHtml +=
        '<div style="display:flex; justify-content:space-between; align-items:center; padding:8px 10px; background:rgba(255,255,255,0.05); border-radius:6px;">' +
          '<span style="color:#fff; font-size:0.85rem; font-weight:700;">' + (g.groupTitle || 'Группа') + '</span>' +
          '<button type="button" class="lt-btn-primary" style="padding:4px 10px; font-size:0.76rem;" onclick="MessagesPage.confirmAddFriendToThread(\'' + g.id + '\', \'' + friendUid + '\')">Выбрать</button>' +
        '</div>';
    }
    listHtml += '<button type="button" class="lt-btn-secondary" style="margin-top:6px; width:100%;" onclick="MessagesPage.openCreateGroupModal(\'' + friendUid + '\')">+ Создать новую группу</button></div>';
    this.openGlassModal('Добавить друга в группу', listHtml);
  },
  handlePaste(event) {
    const items = event.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (!file) return;
        event.preventDefault();
        const ext = (file.type.split('/')[1] || 'png').replace('jpeg', 'jpg');
        const imgFile = new File([file], `paste-${Date.now()}.${ext}`, { type: file.type });
        this.uploadImageFile(imgFile);
        return;
      }
    }
  },
   async sendMessage(extra = {}) {
    const input = document.getElementById('msgInputText');
    if (!this.activeChatId || !AppState.user) return;
    const text = input ? input.value.trim() : '';
        const pending = Array.isArray(this.pendingImages) ? this.pendingImages : [];
    if (!extra.imageUrl && !this.editingMsgId && pending.length > 0) {
      const queue = pending.slice();
      this.pendingImages = [];
      this.renderPendingImages();
      for (let i = 0; i < queue.length; i++) {
        await this.sendMessage({ ...extra, imageUrl: queue[i] });
        if (i === 0 && input) input.value = '';
      }
      return;
    }

        if (!text && !extra.imageUrl && !extra.wordCard && !extra.audioUrl && !extra.videoUrl && !extra.reportCard) return;

    const myUid = AppState.user.uid;
    const threadId = this.activeChatId;

    /* Если редактируем существующее сообщение */
    if (this.editingMsgId && text) {
      const editId = this.editingMsgId;
      this.cancelMsgAction();
      await window.fbDb.collection('threads').doc(threadId).collection('messages').doc(editId).update({
        text,
        edited: true
      });
      return;
    }

    const replyPayload = this.replyToMsg ? { ...this.replyToMsg } : null;
    this.cancelMsgAction();

    const now = firebase.firestore.FieldValue.serverTimestamp();
    const tDoc = await window.fbDb.collection('threads').doc(threadId).get();
    const participants = tDoc.exists ? (tDoc.data().participants || [myUid]) : [myUid];
    const readBy = {};
    participants.forEach(u => { readBy[u] = (u === myUid); });

    const previewLabel = text || (extra.wordCard ? 'Карточка слова' : extra.audioUrl ? 'Аудиозапись' : extra.videoUrl ? 'Видеозапись' : 'Фотография');

    await window.fbDb.collection('threads').doc(threadId).set({
      lastText: previewLabel,
      lastSender: myUid,
      updatedAt: now,
      readBy
    }, { merge: true });

    const msgDoc = {
      senderUid: myUid,
      text,
      ...extra,
      createdAt: now
    };
    if (replyPayload) msgDoc.replyTo = replyPayload;

    await window.fbDb.collection('threads').doc(threadId).collection('messages').add(msgDoc);
        // Если ответ в диалоге отправляет администратор — закрываем открытые жалобы в этом чате
    if (AppState.isAdmin && !extra.reportCard) {
      try {
        const openSnap = await window.fbDb.collection('threads').doc(threadId).collection('messages').get();
        openSnap.forEach(d => {
          const md = d.data();
          if (md.reportCard && md.reportCard.status !== 'resolved') {
            d.ref.update({ 'reportCard.status': 'resolved', 'reportCard.resolvedAtMs': Date.now() });
          }
        });
      } catch (e) {}
    }
  }
};
/* === ГЛОБАЛЬНЫЕ УВЕДОМЛЕНИЯ О НОВЫХ СООБЩЕНИЯХ === */
(function initGlobalMessageNotifier() {
  let unsubGlobalThreads = null;
  let initialized = false;
  const knownTimestamps = new Map();

  function playSoftChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.16); // A5
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.46);
    } catch (e) {}
  }

  function showChatToast(threadId, senderName, text) {
    const old = document.getElementById('ltGlobalMsgToast');
    if (old) old.remove();

    const safeName = MessagesPage.escHtml(senderName || 'Новое сообщение');
    const safeText = MessagesPage.escHtml(text || 'Вложение');

    const toast = document.createElement('div');
    toast.id = 'ltGlobalMsgToast';
    toast.style.cssText = [
      'position:fixed', 'right:16px', 'bottom:16px', 'z-index:99999',
      'width:320px', 'max-width:calc(100vw - 32px)',
      'background:rgba(12,14,22,0.96)', 'border:1px solid rgba(220,38,38,0.65)',
      'box-shadow:0 12px 32px rgba(0,0,0,0.85), 0 0 18px rgba(220,38,38,0.25)',
      'padding:12px 14px', 'color:#f8fafc', 'cursor:pointer',
      'backdrop-filter:blur(10px)', 'transition:opacity 0.25s ease'
    ].join(';');

    toast.innerHTML =
      '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">' +
        '<span style="font-size:0.78rem; font-weight:800; color:#f87171;">💬 ' + safeName + '</span>' +
        '<span onclick="event.stopPropagation(); this.closest(\'#ltGlobalMsgToast\').remove();" style="color:#94a3b8; font-size:0.9rem; padding:0 4px;">✕</span>' +
      '</div>' +
      '<div style="font-size:0.82rem; color:#e2e8f0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-bottom:8px;">' + safeText + '</div>' +
      '<div style="font-size:0.72rem; font-weight:700; color:#38bdf8;">Нажмите, чтобы открыть чат →</div>';

    toast.onclick = () => {
      toast.remove();
      if (window.Router) {
        Router.go('messages', { threadId });
      }
    };

    document.body.appendChild(toast);
    setTimeout(() => {
      if (document.getElementById('ltGlobalMsgToast')) {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 260);
      }
    }, 6500);
  }

  function updateUnreadBadges(unreadCount) {
    const baseTitle = 'Lingvo Trainer';
    document.title = unreadCount > 0 ? `(${unreadCount}) ${baseTitle}` : baseTitle;

    document.querySelectorAll('button[onclick*="Router.go(\'messages\')"], a[onclick*="Router.go(\'messages\')"]').forEach(el => {
      let badge = el.querySelector('.lt-msg-unread-badge');
      if (unreadCount > 0) {
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'lt-msg-unread-badge';
          badge.style.cssText = 'margin-left:6px; padding:1px 6px; background:#dc2626; color:#fff; font-size:0.7rem; font-weight:800; border-radius:999px;';
          el.appendChild(badge);
        }
        badge.textContent = unreadCount;
      } else if (badge) {
        badge.remove();
      }
    });
  }

  function startWatcher() {
    if (!window.fbDb || !window.AppState || !AppState.user) return;
    if (unsubGlobalThreads) return;

    if ('Notification' in window && Notification.permission === 'default') {
      document.addEventListener('click', () => {
        if (Notification.permission === 'default') {
          Notification.requestPermission().catch(() => {});
        }
      }, { once: true });
    }

    const myUid = AppState.user.uid;
    unsubGlobalThreads = window.fbDb.collection('threads')
      .where('participants', 'array-contains', myUid)
      .onSnapshot(async snap => {
        let unreadCount = 0;

        for (const doc of snap.docs) {
          const t = doc.data();
          const threadId = doc.id;
          const isArchived = !!(t.archivedBy && t.archivedBy[myUid]);
          if (isArchived) continue;

          const isUnread = t.lastSender && t.lastSender !== myUid && !(t.readBy && t.readBy[myUid]);
          if (isUnread) unreadCount++;

          const ts = t.updatedAt?.seconds || 0;
          const prevTs = knownTimestamps.get(threadId) || 0;
          knownTimestamps.set(threadId, ts);

          // Показываем живое уведомление только на НОВОЕ входящее сообщение после загрузки страницы
          if (initialized && ts > prevTs && isUnread) {
            const isSameChatOpen = window.Router?.currentRoute?.page === 'messages'
              && window.MessagesPage?.activeChatId === threadId
              && !document.hidden;

            if (!isSameChatOpen) {
              let title = t.groupTitle || '';
              if (!title) {
                const sender = await MessagesPage.getUserInfo(t.lastSender);
                title = sender.nick || 'Новое сообщение';
              }
              playSoftChime();
              showChatToast(threadId, title, t.lastText || 'Новое сообщение');

              if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
                try {
                  const n = new Notification(title, {
                    body: t.lastText || 'Новое сообщение в чате',
                    icon: 'logo.png'
                  });
                  n.onclick = () => {
                    window.focus();
                    if (window.Router) Router.go('messages', { threadId });
                    n.close();
                  };
                } catch (e) {}
              }
            }
          }
        }

        updateUnreadBadges(unreadCount);
        initialized = true;
      });
  }

  setInterval(() => {
    if (window.AppState?.user && !unsubGlobalThreads) {
      startWatcher();
    } else if (!window.AppState?.user && unsubGlobalThreads) {
      unsubGlobalThreads();
      unsubGlobalThreads = null;
      initialized = false;
      knownTimestamps.clear();
      updateUnreadBadges(0);
    }
  }, 1500);
})();
