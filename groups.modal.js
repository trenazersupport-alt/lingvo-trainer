/* --- УПРАВЛЕНИЕ ГРУППАМИ, РОЛЯМИ, БАНАМИ И ВЛОЖЕНИЯМИ (groups.modal.js) --- */
window.GroupManager = {
  currentThreadId: null,
  activeTab: 'members',

async openGroupModal(threadId, tab = 'members') {
    this.currentThreadId = threadId;
    this.activeTab = tab;
    this.closeModal(true);

    if (typeof Router !== 'undefined' && Router.currentRoute?.page === 'messages') {
      Router.currentRoute.params = { threadId, groupModal: tab };
      if (Router.historyStack[Router.historyIndex]) {
        Router.historyStack[Router.historyIndex].params = { threadId, groupModal: tab };
      }
      sessionStorage.setItem('lt_saved_route', JSON.stringify(Router.currentRoute));
    }

    const overlay = document.createElement('div');
    overlay.id = 'ltGroupModalOverlay';
    overlay.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.75); z-index:9995; display:flex; align-items:center; justify-content:center; padding:16px;';
    overlay.onclick = (e) => { if (e.target === overlay) this.closeModal(); };
    overlay.innerHTML =
      '<div id="ltGroupModalCard" class="lt-glass-modal" style="width:100%; max-width:540px; max-height:84vh; display:flex; flex-direction:column; padding:18px; background:rgba(16,18,26,0.97); border:1px solid rgba(255,255,255,0.15); border-radius:8px;">' +
        '<div style="text-align:center; color:#9ca3af; padding:30px;">Загрузка данных группы...</div>' +
      '</div>';
    document.body.appendChild(overlay);
    await this.renderModalContent();
  },

  closeModal(keepRoute = false) {
    const el = document.getElementById('ltGroupModalOverlay');
    if (el) el.remove();
    if (!keepRoute && typeof Router !== 'undefined' && Router.currentRoute?.page === 'messages') {
      const tid = Router.currentRoute.params?.threadId;
      Router.currentRoute.params = tid ? { threadId: tid } : {};
      if (Router.historyStack[Router.historyIndex]) {
        Router.historyStack[Router.historyIndex].params = Router.currentRoute.params;
      }
      sessionStorage.setItem('lt_saved_route', JSON.stringify(Router.currentRoute));
    }
  },

  async renderModalContent() {
    const card = document.getElementById('ltGroupModalCard');
    if (!card || !this.currentThreadId) return;

    const doc = await window.fbDb.collection('threads').doc(this.currentThreadId).get();
    if (!doc.exists) return this.closeModal();
    const g = doc.data();
    const myUid = AppState.user.uid;

    const creatorUid = g.creatorUid || (Array.isArray(g.participants) ? g.participants.at(0) : '') || '';
    const admins = Array.isArray(g.admins) ? g.admins : (creatorUid ? [creatorUid] : []);
    const isCreator = myUid === creatorUid;
    const isAdmin = isCreator || admins.includes(myUid);
    const bannedMap = g.banned || {};

    let bodyHtml = '';

    if (this.activeTab === 'members') {
      const participants = g.participants || [];
      let rowsHtml = '';

      for (const uid of participants) {
        const u = await MessagesPage.getUserInfo(uid);
        const nick = u.nick || 'Ученик';
        const isRowCreator = uid === creatorUid;
        const isRowAdmin = admins.includes(uid);
        const banUntil = bannedMap[uid] || 0;
        const isBanned = banUntil > Date.now();

        let roleBadge = '<span style="font-size:0.7rem; color:#9ca3af;">Участник</span>';
        if (isRowCreator) roleBadge = '<span style="font-size:0.7rem; color:#f87171; font-weight:700;">Создатель</span>';
        else if (isRowAdmin) roleBadge = '<span style="font-size:0.7rem; color:#fbbf24; font-weight:700;">Администратор</span>';

        if (isBanned) {
          const untilStr = banUntil > 4000000000000 ? 'навсегда' : ('до ' + new Date(banUntil).toLocaleString([], { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }));
          roleBadge += ' <span style="font-size:0.68rem; background:rgba(220,38,38,0.25); color:#fca5a5; padding:1px 5px; border-radius:4px;">Бан ' + untilStr + '</span>';
        }

        let actionsHtml = '';
        if (uid !== myUid) {
          if (isAdmin && !isRowCreator) {
            if (isCreator) {
              actionsHtml += isRowAdmin
                ? '<button class="lt-btn-secondary" style="padding:3px 7px; font-size:0.72rem;" onclick="GroupManager.toggleAdmin(\'' + uid + '\', false)">Снять админа</button>'
                : '<button class="lt-btn-secondary" style="padding:3px 7px; font-size:0.72rem;" onclick="GroupManager.toggleAdmin(\'' + uid + '\', true)">Админ</button>';
            }
            actionsHtml += isBanned
              ? '<button class="lt-btn-secondary" style="padding:3px 7px; font-size:0.72rem; color:#4ade80;" onclick="GroupManager.unbanUser(\'' + uid + '\')">Разбан</button>'
              : '<button class="lt-btn-secondary" style="padding:3px 7px; font-size:0.72rem; color:#fbbf24;" onclick="GroupManager.openBanPicker(\'' + uid + '\', \'' + nick + '\')">Бан</button>';
            actionsHtml += '<button class="lt-icon-btn" style="padding:3px 7px; font-size:0.72rem;" title="Исключить" onclick="GroupManager.kickUser(\'' + uid + '\')">X</button>';
          }
          actionsHtml += '<button class="lt-icon-btn" style="padding:3px 7px; font-size:0.72rem; color:#f87171;" title="Пожаловаться" onclick="GroupManager.openReportForm(\'' + uid + '\', \'' + nick + '\')">!</button>';
        }

        rowsHtml +=
          '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 10px; background:rgba(255,255,255,0.04); border-radius:6px;">' +
               '<div onclick="GroupManager.closeModal(true); Router.go(\'profile\', { uid: \'' + uid + '\' })" style="cursor:pointer; min-width:0; flex:1;">' +
              '<div style="font-size:0.85rem; font-weight:700; color:#fff;">' + nick + '</div>' +
              '<div>' + roleBadge + '</div>' +
            '</div>' +
            '<div style="display:flex; align-items:center; gap:4px; flex-wrap:wrap;">' + actionsHtml + '</div>' +
          '</div>';
      }

      bodyHtml =
        (isAdmin ? '<div style="margin-bottom:10px; display:flex; justify-content:flex-end;"><button class="lt-btn-primary" style="padding:5px 12px; font-size:0.78rem;" onclick="GroupManager.closeModal(); MessagesPage.promptInviteFriend(\'' + this.currentThreadId + '\')">+ Пригласить друга</button></div>' : '') +
        '<div style="display:grid; gap:6px; overflow-y:auto; max-height:48vh;">' + rowsHtml + '</div>';
    }
    else if (this.activeTab === 'attachments') {
      const snap = await window.fbDb.collection('threads').doc(this.currentThreadId).collection('messages').orderBy('createdAt', 'desc').get();
      let attHtml = '';
      snap.forEach(d => {
        const m = d.data();
        if (m.imageUrl) {
          attHtml += '<img src="' + m.imageUrl + '" style="width:100%; aspect-ratio:1/1; object-fit:cover; border-radius:6px; border:1px solid rgba(255,255,255,0.14);">';
        } else if (m.wordCard) {
          attHtml += '<div style="padding:8px; background:rgba(255,255,255,0.05); border-left:3px solid #dc2626; border-radius:4px; font-size:0.78rem; color:#fff;">' + m.wordCard + '</div>';
        }
      });
      bodyHtml = attHtml
        ? '<div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; overflow-y:auto; max-height:50vh;">' + attHtml + '</div>'
        : '<div style="text-align:center; color:#6b7280; padding:30px; font-size:0.84rem;">В этой группе пока нет вложений.</div>';
    }

    card.innerHTML =
      '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:10px;">' +
        '<div>' +
          '<h3 style="margin:0; font-size:1.02rem; color:#fff;">' + (g.groupTitle || 'Групповой чат') + '</h3>' +
          '<div style="font-size:0.74rem; color:#9ca3af;">Участников: ' + (g.participants?.length || 0) + '</div>' +
        '</div>' +
        '<button class="lt-icon-btn" style="padding:3px 9px; font-weight:800;" onclick="GroupManager.closeModal()">X</button>' +
      '</div>' +
      '<div style="display:flex; gap:8px; margin-bottom:12px;">' +
        '<button class="' + (this.activeTab === 'members' ? 'lt-btn-primary' : 'lt-btn-secondary') + '" style="padding:5px 12px; font-size:0.78rem;" onclick="GroupManager.openGroupModal(\'' + this.currentThreadId + '\', \'members\')">Участники</button>' +
        '<button class="' + (this.activeTab === 'attachments' ? 'lt-btn-primary' : 'lt-btn-secondary') + '" style="padding:5px 12px; font-size:0.78rem;" onclick="GroupManager.openGroupModal(\'' + this.currentThreadId + '\', \'attachments\')">Вложения</button>' +
        '<button class="lt-btn-secondary" style="margin-left:auto; padding:5px 12px; font-size:0.78rem; color:#f87171;" onclick="GroupManager.openReportForm(\'\', \'Группа: ' + (g.groupTitle || '') + '\')">Пожаловаться на группу</button>' +
      '</div>' +
      '<div id="ltGroupDynamicBody">' + bodyHtml + '</div>';
  },

  async toggleAdmin(uid, makeAdmin) {
    const ref = window.fbDb.collection('threads').doc(this.currentThreadId);
    await ref.update({
      admins: makeAdmin ? firebase.firestore.FieldValue.arrayUnion(uid) : firebase.firestore.FieldValue.arrayRemove(uid)
    });
    this.renderModalContent();
  },

  openBanPicker(uid, nick) {
    const body = document.getElementById('ltGroupDynamicBody');
    if (!body) return;
    body.innerHTML =
      '<div style="padding:10px; background:rgba(255,255,255,0.04); border-radius:6px;">' +
        '<div style="font-size:0.86rem; color:#fff; margin-bottom:10px;">Заблокировать <strong>' + nick + '</strong> в этой группе на срок:</div>' +
        '<div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:10px;">' +
          '<button class="lt-btn-secondary" onclick="GroupManager.applyBan(\'' + uid + '\', 3600000)">1 час</button>' +
          '<button class="lt-btn-secondary" onclick="GroupManager.applyBan(\'' + uid + '\', 86400000)">24 часа</button>' +
          '<button class="lt-btn-secondary" onclick="GroupManager.applyBan(\'' + uid + '\', 604800000)">7 дней</button>' +
          '<button class="lt-btn-primary" onclick="GroupManager.applyBan(\'' + uid + '\', 315360000000)">Навсегда</button>' +
        '</div>' +
        '<button class="lt-btn-secondary" style="width:100%;" onclick="GroupManager.renderModalContent()">Отмена</button>' +
      '</div>';
  },

  async applyBan(uid, durationMs) {
    const until = Date.now() + durationMs;
    await window.fbDb.collection('threads').doc(this.currentThreadId).set({
      banned: { [uid]: until }
    }, { merge: true });
    this.renderModalContent();
  },

  async unbanUser(uid) {
    await window.fbDb.collection('threads').doc(this.currentThreadId).set({
      banned: { [uid]: 0 }
    }, { merge: true });
    this.renderModalContent();
  },

  async kickUser(uid) {
    await window.fbDb.collection('threads').doc(this.currentThreadId).update({
      participants: firebase.firestore.FieldValue.arrayRemove(uid),
      admins: firebase.firestore.FieldValue.arrayRemove(uid)
    });
    this.renderModalContent();
  },

  openReportForm(targetUid, targetLabel) {
    const body = document.getElementById('ltGroupDynamicBody');
    if (!body) return;
    body.innerHTML =
      '<div style="display:grid; gap:10px; padding:6px 0;">' +
        '<div style="font-size:0.86rem; color:#fff;">Жалоба на: <strong>' + targetLabel + '</strong></div>' +
        '<select id="ltReportReason" class="lt-input">' +
          '<option value="Спам или реклама">Спам или реклама</option>' +
          '<option value="Оскорбления и токсичность">Оскорбления и токсичность</option>' +
          '<option value="Запрещённый контент">Запрещённый контент</option>' +
          '<option value="Другое нарушение">Другое нарушение</option>' +
        '</select>' +
        '<textarea id="ltReportComment" rows="3" class="lt-input" placeholder="Опишите суть нарушения..."></textarea>' +
        '<div style="display:flex; gap:8px;">' +
          '<button class="lt-btn-secondary" style="flex:1;" onclick="GroupManager.renderModalContent()">Отмена</button>' +
          '<button class="lt-btn-primary" style="flex:1;" onclick="GroupManager.submitReport(\'' + targetUid + '\', \'' + targetLabel + '\')">Отправить жалобу</button>' +
        '</div>' +
      '</div>';
  },

  async submitReport(targetUid, targetLabel) {
    const reason = document.getElementById('ltReportReason')?.value || 'Нарушение';
    const comment = document.getElementById('ltReportComment')?.value.trim() || '';
    await window.fbDb.collection('reports').add({
      fromUid: AppState.user.uid,
      threadId: this.currentThreadId,
      targetUid,
      targetLabel,
      reason,
      comment,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    const body = document.getElementById('ltGroupDynamicBody');
    if (body) body.innerHTML = '<div style="text-align:center; color:#4ade80; padding:24px; font-size:0.86rem;">Жалоба отправлена модераторам. Спасибо за помощь!</div>';
    setTimeout(() => this.renderModalContent(), 1200);
  }
};
