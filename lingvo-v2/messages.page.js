/* --- ДИАЛОГИ И СООБЩЕНИЯ (messages.page.js) --- */
window.MessagesPage = {
  activeChatUid: null,
  unsubMessages: null,
  unsubThreads: null,
  threadsList: [],
  searchQuery: '',

  getThreadId(uid1, uid2) {
    return [uid1, uid2].sort().join('_');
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
      this.activeChatUid = params.uid;
    }

    root.innerHTML =
      '<div style="max-width:1160px; margin:16px auto; background:rgba(15,17,23,0.88); border:1px solid rgba(255,255,255,0.1); border-radius:8px; overflow:hidden; display:grid; grid-template-columns:290px 1fr 250px; min-height:74vh;">' +
        /* 1. ЛЕВАЯ КОЛОНКА: СПИСОК ДИАЛОГОВ */
        '<div style="border-right:1px solid rgba(255,255,255,0.08); display:flex; flex-direction:column; background:rgba(10,12,16,0.5);">' +
          '<div style="padding:14px; border-bottom:1px solid rgba(255,255,255,0.08); display:flex; justify-content:space-between; align-items:center;">' +
            '<span style="font-weight:800; font-size:0.95rem; color:#fff;">Диалоги</span>' +
            '<button class="lt-icon-btn" style="padding:3px 8px; font-size:0.75rem;" onclick="Router.go(\'friends\')">+ Новый</button>' +
          '</div>' +
          '<div style="padding:10px;">' +
            '<input type="text" class="lt-input" style="font-size:0.8rem; padding:7px 10px;" placeholder="Поиск по диалогам..." value="' + this.searchQuery + '" oninput="MessagesPage.filterThreads(this.value)">' +
          '</div>' +
          '<div id="msgThreadsList" style="flex:1; overflow-y:auto;">' +
            '<div style="padding:20px; text-align:center; color:#6b7280; font-size:0.82rem;">Загрузка диалогов...</div>' +
          '</div>' +
        '</div>' +

        /* 2. ЦЕНТРАЛЬНАЯ КОЛОНКА: ОКНО ПЕРЕПИСКИ */
        '<div id="msgChatArea" style="display:flex; flex-direction:column; background:rgba(18,20,28,0.4);">' +
          '<div style="flex:1; display:flex; align-items:center; justify-content:center; color:#6b7280; font-size:0.88rem;">Выберите диалог слева или напишите другу</div>' +
        '</div>' +

        /* 3. ПРАВАЯ КОЛОНКА: ИНФО О СОБЕСЕДНИКЕ */
        '<div id="msgPeerInfo" style="border-left:1px solid rgba(255,255,255,0.08); padding:16px; background:rgba(10,12,16,0.35); display:flex; flex-direction:column; align-items:center; text-align:center;">' +
          '<div style="color:#6b7280; font-size:0.8rem; margin-top:40px;">Информация о собеседнике</div>' +
        '</div>' +
      '</div>';

    this.listenThreads();
    if (this.activeChatUid) {
      await this.openChat(this.activeChatUid);
    }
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

    if (!this.threadsList.length) {
      box.innerHTML = '<div style="padding:24px 14px; text-align:center; color:#6b7280; font-size:0.8rem;">Диалогов пока нет.<br>Нажмите «+ Новый» или перейдите в раздел Друзья.</div>';
      return;
    }

    let html = '';
    for (const t of this.threadsList) {
      const peerUid = (t.participants || []).find(u => u !== myUid) || myUid;
      const peer = await this.getUserInfo(peerUid);
      const nick = peer.nick || 'Ученик';
      if (this.searchQuery && !nick.toLowerCase().includes(this.searchQuery.toLowerCase())) continue;

      const isActive = this.activeChatUid === peerUid;
      const isUnread = t.lastSender && t.lastSender !== myUid && !t.readBy?.[myUid];
      const avatarHtml = peer.avatarUrl
        ? '<img src="' + peer.avatarUrl + '" style="width:38px; height:38px; object-fit:cover; border-radius:4px; border:1px solid rgba(255,255,255,0.14);">'
        : '<div style="width:38px; height:38px; background:#1f222d; border-radius:4px; border:1px solid rgba(255,255,255,0.14); display:flex; align-items:center; justify-content:center; font-weight:800;">' + nick.charAt(0).toUpperCase() + '</div>';

      html +=
        '<div onclick="MessagesPage.openChat(\'' + peerUid + '\')" style="display:flex; align-items:center; gap:10px; padding:10px 14px; cursor:pointer; border-bottom:1px solid rgba(255,255,255,0.04); background:' + (isActive ? 'rgba(220,38,38,0.16)' : 'transparent') + ';">' +
          avatarHtml +
          '<div style="flex:1; min-width:0;">' +
            '<div style="display:flex; justify-content:space-between; align-items:center;">' +
              '<span style="font-size:0.84rem; font-weight:700; color:#fff; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + nick + '</span>' +
              (isUnread ? '<span style="width:8px; height:8px; border-radius:50%; background:#ef4444; flex-shrink:0;"></span>' : '') +
            '</div>' +
            '<div style="font-size:0.75rem; color:' + (isUnread ? '#fff' : '#9ca3af') + '; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-top:2px;">' +
              (t.lastText || 'Нет сообщений') +
            '</div>' +
          '</div>' +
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

  async openChat(peerUid) {
    this.activeChatUid = peerUid;
    this.renderThreadsList();

    const chatArea = document.getElementById('msgChatArea');
    const peerBox = document.getElementById('msgPeerInfo');
    if (!chatArea) return;

    const peer = await this.getUserInfo(peerUid);
    const nick = peer.nick || 'Ученик';
    const canSend = peer.allowMessages !== false;

    /* Заполняем правую карточку собеседника */
    if (peerBox) {
      const bigAvatar = peer.avatarUrl
        ? '<img src="' + peer.avatarUrl + '" style="width:76px; height:76px; object-fit:cover; border-radius:6px; border:1px solid rgba(255,255,255,0.16); margin-bottom:10px;">'
        : '<div style="width:76px; height:76px; background:#1f222d; border-radius:6px; border:1px solid rgba(255,255,255,0.16); display:flex; align-items:center; justify-content:center; font-size:1.6rem; font-weight:800; margin-bottom:10px;">' + nick.charAt(0).toUpperCase() + '</div>';

      peerBox.innerHTML =
        bigAvatar +
        '<div style="font-weight:800; font-size:0.98rem; color:#fff; cursor:pointer;" onclick="Router.go(\'profile\', { uid: \'' + peerUid + '\' })">' + nick + '</div>' +
        '<div style="font-size:0.75rem; color:#9ca3af; margin-bottom:10px;">' + (peer.handle || '') + '</div>' +
        '<div style="font-size:0.78rem; color:#d1d5db; background:rgba(255,255,255,0.04); padding:8px; border-radius:6px; width:100%; margin-bottom:12px;">' +
          (peer.status || 'Изучает языки на Lingvo Trainer') +
        '</div>' +
        '<div style="font-size:0.76rem; color:#9ca3af; margin-bottom:14px;">Опыт: <strong style="color:#fff;">' + (peer.xp || 0) + ' XP</strong></div>' +
        '<button class="lt-btn-secondary" style="width:100%; font-size:0.78rem; padding:6px;" onclick="Router.go(\'profile\', { uid: \'' + peerUid + '\' })">Открыть профиль</button>';
    }

     /* Рисуем каркас центральной области чата */
    chatArea.innerHTML =
      '<div style="padding:12px 16px; border-bottom:1px solid rgba(255,255,255,0.08); display:flex; justify-content:space-between; align-items:center; background:rgba(15,17,23,0.6);">' +
        '<div style="cursor:pointer;" onclick="Router.go(\'profile\', { uid: \'' + peerUid + '\' })">' +
          '<div style="font-weight:700; font-size:0.9rem; color:#fff;">' + nick + '</div>' +
          '<div style="font-size:0.72rem; color:#9ca3af;">Нажмите, чтобы перейти в профиль</div>' +
        '</div>' +
      '</div>' +
      '<div id="msgHistoryBox" style="flex:1; overflow-y:auto; padding:16px; display:flex; flex-direction:column; gap:8px; max-height:54vh;">' +
        '<div style="text-align:center; color:#6b7280; font-size:0.8rem;">Загрузка истории...</div>' +
      '</div>' +
      (canSend
        ? '<div style="padding:12px; border-top:1px solid rgba(255,255,255,0.08); display:flex; gap:8px; background:rgba(15,17,23,0.7);">' +
            '<input id="msgInputText" type="text" class="lt-input" style="flex:1;" placeholder="Напишите сообщение..." onkeydown="if(event.key===\'Enter\') MessagesPage.sendMessage()">' +
            '<button class="lt-btn-primary" style="padding:8px 16px;" onclick="MessagesPage.sendMessage()">Отправить</button>' +
          '</div>'
        : '<div style="padding:12px; border-top:1px solid rgba(255,255,255,0.08); text-align:center; color:#9ca3af; font-size:0.8rem;">Пользователь ограничил круг лиц, которые могут присылать ему сообщения.</div>');

    /* Слушаем сообщения в реальном времени */
    if (this.unsubMessages) this.unsubMessages();
    const threadId = this.getThreadId(AppState.user.uid, peerUid);

    /* Отмечаем диалог прочитанным */
    window.fbDb.collection('threads').doc(threadId).set({
      readBy: { [AppState.user.uid]: true }
    }, { merge: true }).catch(() => {});

    this.unsubMessages = window.fbDb.collection('threads').doc(threadId).collection('messages')
      .orderBy('createdAt', 'asc')
      .onSnapshot(snap => {
        const historyBox = document.getElementById('msgHistoryBox');
        if (!historyBox) return;

        if (snap.empty) {
          historyBox.innerHTML = '<div style="margin:auto; color:#6b7280; font-size:0.82rem;">Начните диалог первым!</div>';
          return;
        }

        let msgsHtml = '';
        const myUid = AppState.user.uid;
        snap.forEach(doc => {
          const m = doc.data();
          const isMe = m.senderUid === myUid;
          const timeStr = m.createdAt?.toDate
            ? m.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : '';

          msgsHtml +=
            '<div style="align-self:' + (isMe ? 'flex-end' : 'flex-start') + '; max-width:72%; background:' + (isMe ? 'rgba(220,38,38,0.22)' : 'rgba(255,255,255,0.07)') + '; border:1px solid ' + (isMe ? 'rgba(220,38,38,0.45)' : 'rgba(255,255,255,0.1)') + '; padding:8px 12px; border-radius:8px;">' +
              '<div style="font-size:0.85rem; color:#fff; word-break:break-word;">' + (m.text || '') + '</div>' +
              '<div style="font-size:0.66rem; color:#9ca3af; text-align:right; margin-top:3px;">' + timeStr + '</div>' +
            '</div>';
        });
        historyBox.innerHTML = msgsHtml;
        historyBox.scrollTop = historyBox.scrollHeight;
      });
  },

  async sendMessage() {
    const input = document.getElementById('msgInputText');
    if (!input || !this.activeChatUid || !AppState.user) return;
    const text = input.value.trim();
    if (!text) return;

    input.value = '';
    const myUid = AppState.user.uid;
    const peerUid = this.activeChatUid;
    const threadId = this.getThreadId(myUid, peerUid);
    const now = firebase.firestore.FieldValue.serverTimestamp();

    await window.fbDb.collection('threads').doc(threadId).set({
      participants: [myUid, peerUid],
      lastText: text,
      lastSender: myUid,
      updatedAt: now,
      readBy: { [myUid]: true, [peerUid]: false }
    }, { merge: true });

    await window.fbDb.collection('threads').doc(threadId).collection('messages').add({
      senderUid: myUid,
      text: text,
      createdAt: now
    });
  }
};
