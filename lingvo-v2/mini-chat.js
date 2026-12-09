/* --- ПЛАВАЮЩИЙ ДОК-БАР БЫСТРЫХ ЧАТОВ И УВЕДОМЛЕНИЯ (mini-chat.js) --- */
function readHiddenThreads() {
  try {
    const raw = JSON.parse(sessionStorage.getItem('lt_hidden_dock_threads') || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

window.MiniChatDock = {
  isCollapsed: false,
  activeThreadId: null,
  hiddenThreads: readHiddenThreads(),
  unsubGlobal: null,
  unsubChat: null,
  threads: [],
  knownLastTimestamps: {},
  init() {
    if (document.getElementById('ltMiniChatDockRoot')) return;
    const host = document.createElement('div');
    host.id = 'ltMiniChatDockRoot';
    document.body.appendChild(host);

    const waitAuth = setInterval(() => {
      if (window.fbDb && typeof AppState !== 'undefined' && AppState.user) {
        clearInterval(waitAuth);
        this.startGlobalListener();
      }
    }, 400);
  },

  startGlobalListener() {
    if (this.unsubGlobal) this.unsubGlobal();
    const myUid = AppState.user.uid;

    this.unsubGlobal = window.fbDb.collection('threads')
      .where('participants', 'array-contains', myUid)
      .onSnapshot(async snap => {
        const list = [];
        let unreadTotal = 0;

        snap.forEach(doc => {
          const data = { id: doc.id, ...doc.data() };
          list.push(data);

          const isUnread = data.lastSender && data.lastSender !== myUid && !(data.readBy && data.readBy[myUid]);
          if (isUnread) {
            unreadTotal++;
            if (this.hiddenThreads.includes(doc.id)) {
              this.hiddenThreads = this.hiddenThreads.filter(id => id !== doc.id);
              sessionStorage.setItem('lt_hidden_dock_threads', JSON.stringify(this.hiddenThreads));
            }
            const ts = data.updatedAt?.seconds || 0;
            if (this.knownLastTimestamps[doc.id] && ts > this.knownLastTimestamps[doc.id] && this.activeThreadId !== doc.id) {
              this.showToastNotification(data);
            }
          }
          this.knownLastTimestamps[doc.id] = data.updatedAt?.seconds || 0;
        });

        list.sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0));
        this.threads = list;
            this.updateTopBadge(unreadTotal);
      this.renderDock();
    }, err => {
      console.error('MiniChatDock threads error:', err);
    });
  },

  updateTopBadge(count) {
    const topBtn = document.getElementById('topAccountBtn');
    if (!topBtn) return;
    let badge = document.getElementById('ltTopMsgBadge');
    if (count > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.id = 'ltTopMsgBadge';
        badge.style.cssText = 'background:#dc2626; color:#fff; font-size:0.68rem; font-weight:800; padding:1px 6px; border-radius:4px; margin-left:6px;';
        topBtn.appendChild(badge);
      }
      badge.textContent = count;
    } else if (badge) {
      badge.remove();
    }
  },
  escHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  async showToastNotification(threadData) {
    let senderName = threadData.groupTitle || 'Новое сообщение';
    if (!threadData.isGroup && threadData.lastSender) {
      const u = await this.getUser(threadData.lastSender);
      senderName = u.nick || 'Ученик';
    }
    const toast = document.createElement('div');
    toast.style.cssText = 'position:fixed; bottom:20px; left:20px; z-index:9999; background:rgba(15,17,23,0.95); border:1px solid rgba(220,38,38,0.55); border-left:4px solid #dc2626; padding:10px 14px; border-radius:6px; box-shadow:0 8px 24px rgba(0,0,0,0.6); cursor:pointer; max-width:290px;';
    toast.onclick = () => { toast.remove(); this.openMiniWindow(threadData.id); };
    toast.innerHTML =
      '<div style="font-size:0.78rem; font-weight:800; color:#fff; margin-bottom:2px;">' + senderName + '</div>' +
      '<div style="font-size:0.76rem; color:#d1d5db; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + (threadData.lastText || 'Вложение') + '</div>';
    document.body.appendChild(toast);
    setTimeout(() => { if (toast.parentNode) toast.remove(); }, 4500);
  },

  async getUser(uid) {
    if (typeof AppState.usersMap !== 'undefined' && AppState.usersMap[uid]) return AppState.usersMap[uid];
    try {
      const d = await window.fbDb.collection('users').doc(uid).get();
      if (d.exists) {
        const info = { uid, ...d.data() };
        if (!AppState.usersMap) AppState.usersMap = {};
        AppState.usersMap[uid] = info;
        return info;
      }
    } catch (e) {}
    return { uid, nick: 'Ученик' };
  },

  toggleCollapse() {
    this.isCollapsed = !this.isCollapsed;
    if (this.isCollapsed) this.closeMiniWindow();
    this.renderDock();
  },

  hideFromDock(e, threadId) {
    e.stopPropagation();
    if (!this.hiddenThreads.includes(threadId)) {
      this.hiddenThreads.push(threadId);
      sessionStorage.setItem('lt_hidden_dock_threads', JSON.stringify(this.hiddenThreads));
    }
    if (this.activeThreadId === threadId) this.closeMiniWindow();
    this.renderDock();
  },

  async renderDock() {
    const host = document.getElementById('ltMiniChatDockRoot');
    if (!host || !AppState.user) return;
    const myUid = AppState.user.uid;

    const visibleThreads = this.threads
      .filter(t => !(t.archivedBy && t.archivedBy[myUid]) && !this.hiddenThreads.includes(t.id))
      .slice(0, 6);

    if (!visibleThreads.length && !this.activeThreadId) {
      host.innerHTML = '';
      return;
    }

    let tilesHtml = '';
    if (!this.isCollapsed) {
      for (const t of visibleThreads) {
        let label = t.groupTitle || 'Группа';
        let innerTile = '<span style="font-weight:800; font-size:0.8rem; color:#fca5a5;">ГР</span>';

        if (!t.isGroup) {
          const peerUid = (t.participants || []).find(u => u !== myUid) || myUid;
          const peer = await this.getUser(peerUid);
          label = peer.nick || 'Ученик';
          innerTile = peer.avatarUrl
            ? '<img src="' + peer.avatarUrl + '" style="width:100%; height:100%; object-fit:cover; display:block;">'
            : '<span style="font-weight:800; font-size:0.9rem; color:#fff;">' + label.charAt(0).toUpperCase() + '</span>';
        }

        const isUnread = t.lastSender && t.lastSender !== myUid && !(t.readBy && t.readBy[myUid]);
        const isActive = this.activeThreadId === t.id;

        tilesHtml +=
          '<div class="lt-dock-item" onclick="MiniChatDock.openMiniWindow(\'' + t.id + '\')" style="position:relative; width:42px; height:42px; background:rgba(18,20,28,0.92); border:1px solid ' + (isActive ? '#dc2626' : 'rgba(255,255,255,0.16)') + '; border-radius:6px; display:flex; align-items:center; justify-content:center; cursor:pointer; box-shadow:0 4px 12px rgba(0,0,0,0.45);">' +
            '<div style="width:100%; height:100%; overflow:hidden; border-radius:5px; display:flex; align-items:center; justify-content:center;">' + innerTile + '</div>' +
            (isUnread ? '<span style="position:absolute; top:-5px; right:-5px; background:#dc2626; color:#fff; font-size:0.65rem; font-weight:800; min-width:16px; height:16px; padding:0 4px; border-radius:4px; display:flex; align-items:center; justify-content:center; border:1px solid #0f1117;">1</span>' : '') +
            '<div class="lt-dock-tooltip">' +
              '<span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:120px;">' + label + '</span>' +
              '<span onclick="MiniChatDock.hideFromDock(event, \'' + t.id + '\')" title="Убрать с панели" style="margin-left:8px; color:#9ca3af; font-weight:800; padding:0 3px;">×</span>' +
            '</div>' +
          '</div>';
      }
    }

    let dockCol = document.getElementById('ltDockColumn');
       if (!dockCol) {
      host.innerHTML =
        '<div id="ltMiniWindowBox" style="position:fixed; bottom:74px; right:74px; z-index:9990; display:none;"></div>' +
        '<div id="ltDockColumn" style="position:fixed; bottom:74px; right:16px; z-index:9991; display:flex; flex-direction:column; align-items:center; gap:8px;"></div>';
      dockCol = document.getElementById('ltDockColumn');
    }

    dockCol.innerHTML =
      '<button type="button" class="lt-arrow-toggle" style="width:42px; height:28px; padding:0; display:flex; align-items:center; justify-content:center; background:rgba(15,17,23,0.92); border-radius:6px;" title="' + (this.isCollapsed ? 'Развернуть чаты' : 'Свернуть чаты') + '" onclick="MiniChatDock.toggleCollapse()">' +
        (this.isCollapsed ? '«' : '»') +
      '</button>' +
      tilesHtml;
  },

  async openMiniWindow(threadId) {
    this.activeThreadId = threadId;
    this.renderDock();

    const winBox = document.getElementById('ltMiniWindowBox');
    if (!winBox) return;
    winBox.style.display = 'block';

    const tDoc = await window.fbDb.collection('threads').doc(threadId).get();
    const tData = tDoc.exists ? tDoc.data() : { participants: [AppState.user.uid] };
    const myUid = AppState.user.uid;

    let title = tData.groupTitle || 'Групповой чат';
    if (!tData.isGroup) {
        const peerUid = (tData.participants || []).find(u => u !== myUid) || myUid;
      const peer = await this.getUser(peerUid);
      title = peer.nick || 'Ученик';
    }

    winBox.innerHTML =
      '<div style="width:315px; height:390px; background:rgba(15,17,23,0.96); border:1px solid rgba(255,255,255,0.16); border-radius:8px; box-shadow:0 12px 32px rgba(0,0,0,0.75); display:flex; flex-direction:column; overflow:hidden; backdrop-filter:blur(12px);">' +
        '<div style="padding:10px 12px; border-bottom:1px solid rgba(255,255,255,0.08); display:flex; justify-content:space-between; align-items:center; background:rgba(255,255,255,0.03);">' +
          '<span style="font-weight:800; font-size:0.84rem; color:#fff; cursor:pointer; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;" onclick="Router.go(\'messages\', { threadId: \'' + threadId + '\' })" title="Открыть в полном окне">' + title + ' ↗</span>' +
          '<button type="button" class="lt-icon-btn" style="padding:2px 7px; font-size:0.74rem; font-weight:800;" onclick="MiniChatDock.closeMiniWindow()">X</button>' +
        '</div>' +
        '<div id="ltMiniHistory" style="flex:1; overflow-y:auto; padding:10px; display:flex; flex-direction:column; gap:6px;">' +
          '<div style="margin:auto; color:#6b7280; font-size:0.76rem;">Загрузка...</div>' +
        '</div>' +
             '<div id="ltMiniPending" style="display:none; padding:6px 8px 0; gap:6px; flex-wrap:wrap; background:rgba(10,12,16,0.7); border-top:1px solid rgba(255,255,255,0.08);"></div>' +
      '<div style="padding:8px; border-top:1px solid rgba(255,255,255,0.08); display:flex; gap:6px; background:rgba(10,12,16,0.7);">' +
        '<input id="ltMiniInput" type="text" class="lt-input" style="flex:1; padding:6px 9px; font-size:0.8rem;" placeholder="Сообщение..." onpaste="MiniChatDock.handleMiniPaste(event)" onkeydown="if(event.key===\'Enter\') MiniChatDock.sendMiniMessage()">' +
        '<button type="button" class="lt-btn-primary" style="padding:6px 11px; font-size:0.78rem;" onclick="MiniChatDock.sendMiniMessage()">➤</button>' +
      '</div>' +
      '</div>';

    if (this.unsubChat) this.unsubChat();
    window.fbDb.collection('threads').doc(threadId).set({ readBy: { [myUid]: true } }, { merge: true }).catch(() => {});

    this.unsubChat = window.fbDb.collection('threads').doc(threadId).collection('messages')
      .orderBy('createdAt', 'asc')
      .limitToLast(30)
      .onSnapshot(snap => {
        const box = document.getElementById('ltMiniHistory');
        if (!box) return;
        if (snap.empty) {
          box.innerHTML = '<div style="margin:auto; color:#6b7280; font-size:0.76rem;">Напишите первое сообщение</div>';
          return;
        }
        let html = '';
        snap.forEach(doc => {
          const m = doc.data();
          const isMe = m.senderUid === myUid;
          html +=
            '<div style="align-self:' + (isMe ? 'flex-end' : 'flex-start') + '; max-width:80%; background:' + (isMe ? 'rgba(220,38,38,0.24)' : 'rgba(255,255,255,0.08)') + '; border:1px solid ' + (isMe ? 'rgba(220,38,38,0.45)' : 'rgba(255,255,255,0.1)') + '; padding:6px 9px; border-radius:6px; font-size:0.8rem; color:#fff; word-break:break-word;">' +
          (m.text ? this.escHtml(m.text) : (m.wordCard ? `Слово: ${this.escHtml(m.wordCard)}` : (m.imageUrl ? '' : 'Фотография'))) +
          (m.imageUrl ? '<img src="' + m.imageUrl + '" onclick="MessagesPage.openImageViewer(this.currentSrc || this.src)" style="max-width:190px; border-radius:6px; margin-top:' + (m.text ? '6px' : '0') + '; display:block; border:1px solid rgba(255,255,255,0.14); cursor:zoom-in;">' : '') +
            '</div>';
        });
        box.innerHTML = html;
        box.scrollTop = box.scrollHeight;
      });
  },

  closeMiniWindow() {
    this.activeThreadId = null;
    if (this.unsubChat) this.unsubChat();
    const winBox = document.getElementById('ltMiniWindowBox');
    if (winBox) winBox.style.display = 'none';
    this.renderDock();
  },

   handleMiniPaste(e) {
    const items = e.clipboardData?.items || [];
    for (const it of items) {
      if (!it.type || !it.type.startsWith('image/')) continue;
      e.preventDefault();
      const file = it.getAsFile();
      if (!file) continue;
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
          if (!Array.isArray(this.pendingImages)) this.pendingImages = [];
          this.pendingImages.push(canvas.toDataURL('image/jpeg', 0.82));
          this.renderMiniPending();
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    }
  },

  renderMiniPending() {
    const box = document.getElementById('ltMiniPending');
    if (!box) return;
    const list = Array.isArray(this.pendingImages) ? this.pendingImages : [];
    if (!list.length) {
      box.style.display = 'none';
      box.innerHTML = '';
      return;
    }
    box.style.display = 'flex';
    box.innerHTML = list.map((src, i) =>
      '<div style="position:relative; width:54px; height:54px; border-radius:5px; overflow:hidden; border:1px solid rgba(255,255,255,0.2);">' +
        '<img src="' + src + '" onclick="MiniChatDock.cropMiniPending(' + i + ')" title="Обрезать" style="width:100%; height:100%; object-fit:cover; cursor:pointer;">' +
        '<button type="button" onclick="MiniChatDock.removeMiniPending(' + i + ')" style="position:absolute; top:1px; right:1px; width:16px; height:16px; border:none; border-radius:50%; background:rgba(0,0,0,0.75); color:#fff; font-size:10px; line-height:16px; padding:0; cursor:pointer;">×</button>' +
      '</div>'
    ).join('');
  },

  removeMiniPending(i) {
    if (!Array.isArray(this.pendingImages)) return;
    this.pendingImages.splice(i, 1);
    this.renderMiniPending();
  },

  cropMiniPending(i) {
    const src = this.pendingImages?.[i];
    if (!src) return;
    const old = document.getElementById('ltMiniCropModal');
    if (old) old.remove();

    const modal = document.createElement('div');
    modal.id = 'ltMiniCropModal';
    modal.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.82); z-index:9999; display:flex; align-items:center; justify-content:center; padding:16px;';
    modal.innerHTML =
      '<div style="background:#10131c; border:1px solid rgba(255,255,255,0.18); border-radius:8px; padding:14px; max-width:92vw;">' +
        '<div style="font-size:0.84rem; color:#e5e7eb; margin-bottom:8px;">Протяните рамку по картинке</div>' +
        '<div id="ltMiniCropStage" style="position:relative; display:inline-block; user-select:none; touch-action:none;">' +
          '<img id="ltMiniCropImg" src="' + src + '" style="max-width:82vw; max-height:65vh; display:block;">' +
          '<div id="ltMiniCropBox" style="display:none; position:absolute; border:2px solid #dc2626; background:rgba(220,38,38,0.18); pointer-events:none;"></div>' +
        '</div>' +
        '<div style="display:flex; justify-content:flex-end; gap:8px; margin-top:10px;">' +
          '<button type="button" id="ltMiniCropReset" class="lt-btn-secondary" style="padding:5px 10px;">Сбросить</button>' +
          '<button type="button" id="ltMiniCropApply" class="lt-btn-primary" style="padding:5px 12px;">Обрезать</button>' +
          '<button type="button" id="ltMiniCropClose" class="lt-btn-secondary" style="padding:5px 10px;">Закрыть</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);

    const stage = modal.querySelector('#ltMiniCropStage');
    const img = modal.querySelector('#ltMiniCropImg');
    const box = modal.querySelector('#ltMiniCropBox');
    img.draggable = false;
    let start = null;
    let rect = null;

    stage.onpointerdown = (e) => {
      const r = stage.getBoundingClientRect();
      start = { x: e.clientX - r.left, y: e.clientY - r.top };
      rect = { x: start.x, y: start.y, w: 0, h: 0 };
      box.style.display = 'block';
    };
    stage.onpointermove = (e) => {
      if (!start) return;
      const r = stage.getBoundingClientRect();
      const cx = Math.max(0, Math.min(r.width, e.clientX - r.left));
      const cy = Math.max(0, Math.min(r.height, e.clientY - r.top));
      rect = { x: Math.min(start.x, cx), y: Math.min(start.y, cy), w: Math.abs(cx - start.x), h: Math.abs(cy - start.y) };
      box.style.left = rect.x + 'px';
      box.style.top = rect.y + 'px';
      box.style.width = rect.w + 'px';
      box.style.height = rect.h + 'px';
    };
    stage.onpointerup = () => { start = null; };
    modal.querySelector('#ltMiniCropReset').onclick = () => { rect = null; box.style.display = 'none'; };
    modal.querySelector('#ltMiniCropClose').onclick = () => modal.remove();
    modal.querySelector('#ltMiniCropApply').onclick = () => {
      if (!rect || rect.w < 10 || rect.h < 10 || !img.clientWidth || !img.clientHeight) return;
      const sx = img.naturalWidth / img.clientWidth;
      const sy = img.naturalHeight / img.clientHeight;
      const c = document.createElement('canvas');
      c.width = Math.round(rect.w * sx);
      c.height = Math.round(rect.h * sy);
      c.getContext('2d').drawImage(img, rect.x * sx, rect.y * sy, c.width, c.height, 0, 0, c.width, c.height);
      this.pendingImages[i] = c.toDataURL('image/jpeg', 0.85);
      this.renderMiniPending();
      modal.remove();
    };
  },

  async sendMiniMessage() {
    const input = document.getElementById('ltMiniInput');
    if (!input || !this.activeThreadId || !AppState.user) return;
    const text = input.value.trim();
    const pending = Array.isArray(this.pendingImages) ? this.pendingImages.slice() : [];
    if (!text && !pending.length) return;
    input.value = '';
    this.pendingImages = [];
    this.renderMiniPending();

    const myUid = AppState.user.uid;
    const threadId = this.activeThreadId;
    const now = firebase.firestore.FieldValue.serverTimestamp();

    const tDoc = await window.fbDb.collection('threads').doc(threadId).get();
    const participants = tDoc.exists ? (tDoc.data().participants || [myUid]) : [myUid];
    const readBy = {};
    participants.forEach(u => { readBy[u] = (u === myUid); });

    await window.fbDb.collection('threads').doc(threadId).set({
      lastText: text || 'Фото',
      lastSender: myUid,
      updatedAt: now,
      readBy
    }, { merge: true });

    if (pending.length) {
      for (let i = 0; i < pending.length; i++) {
        await window.fbDb.collection('threads').doc(threadId).collection('messages').add({
          senderUid: myUid,
          text: i === 0 ? text : '',
          imageUrl: pending[i],
          createdAt: now
        });
      }
      return;
    }

    await window.fbDb.collection('threads').doc(threadId).collection('messages').add({
      senderUid: myUid,
      text,
      createdAt: now
    });
  }
};

window.addEventListener('DOMContentLoaded', () => MiniChatDock.init());
