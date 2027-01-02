/* --- НАСТРОЙКИ ПРОФИЛЯ И ПРИВАТНОСТИ (settings.page.js) --- */
window.SettingsPage = {
  async render(root) {
    if (!AppState.user) {
      root.innerHTML =
        '<div class="lt-glass-modal" style="max-width:480px; margin:40px auto; text-align:center;">' +
          '<h3 style="margin-bottom:8px;">Настройки аккаунта</h3>' +
          '<p style="color:#9ca3af; font-size:0.86rem; margin-bottom:16px;">Войдите в аккаунт, чтобы управлять настройками.</p>' +
          '<button class="lt-btn-primary" onclick="AuthUI.openModal(\'login\')">Войти в аккаунт</button>' +
        '</div>';
      return;
    }

    const prof = AppState.profile || {};
    const priv = prof.privacy || {};
    const allowMsg = prof.allowMessages !== false;

    root.innerHTML =
      '<div class="lt-glass-modal" style="max-width:640px; margin:20px auto; padding:22px;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px; border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:12px;">' +
          '<h3 style="margin:0; font-size:1.1rem; color:#fff;">Настройки профиля и приватности</h3>' +
          '<button class="lt-icon-btn" style="border-color:#dc2626; font-weight:800;" onclick="Router.go(\'profile\')">X</button>' +
        '</div>' +

        /* 1. ОСНОВНЫЕ ДАННЫЕ */
        '<div style="margin-bottom:18px;">' +
          '<div style="font-size:0.8rem; font-weight:700; color:#9ca3af; text-transform:uppercase; margin-bottom:10px;">Основные данные</div>' +
          '<div style="display:grid; gap:10px;">' +
            '<div>' +
              '<label style="font-size:0.78rem; color:#d1d5db; display:block; margin-bottom:4px;">Отображаемое имя (ник)</label>' +
              '<input id="setNick" type="text" class="lt-input" value="' + (prof.nick || '') + '">' +
            '</div>' +
            '<div>' +
              '<label style="font-size:0.78rem; color:#d1d5db; display:block; margin-bottom:4px;">Статус под именем</label>' +
              '<input id="setStatus" type="text" class="lt-input" placeholder="Изучаю корейский и английский..." value="' + (prof.status || '') + '">' +
            '</div>' +
            '<div class="lt-settings-grid" style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">' +
              '<div>' +
                '<label style="font-size:0.78rem; color:#d1d5db; display:block; margin-bottom:4px;">Город</label>' +
                '<input id="setCity" type="text" class="lt-input" value="' + (prof.city || '') + '">' +
              '</div>' +
              '<div>' +
                '<label style="font-size:0.78rem; color:#d1d5db; display:block; margin-bottom:4px;">Дата рождения</label>' +
                '<input id="setBirthday" type="text" class="lt-input" placeholder="ДД.ММ.ГГГГ" value="' + (prof.birthday || '') + '">' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        /* 2. ПРИВАТНОСТЬ И СООБЩЕНИЯ */
        '<div style="margin-bottom:20px; border-top:1px solid rgba(255,255,255,0.08); padding-top:16px;">' +
          '<div style="font-size:0.8rem; font-weight:700; color:#9ca3af; text-transform:uppercase; margin-bottom:10px;">Приватность и связь</div>' +
          '<label style="display:flex; align-items:center; gap:10px; cursor:pointer; padding:8px 10px; background:rgba(255,255,255,0.04); border-radius:6px; margin-bottom:8px;">' +
            '<input id="setAllowMessages" type="checkbox" ' + (allowMsg ? 'checked' : '') + ' style="width:16px; height:16px; accent-color:#dc2626;">' +
            '<div>' +
              '<div style="font-size:0.86rem; font-weight:700; color:#fff;">Разрешить отправлять мне личные сообщения</div>' +
              '<div style="font-size:0.74rem; color:#9ca3af;">Если выключить, кнопка «Написать сообщение» исчезнет из вашего профиля и списка друзей</div>' +
            '</div>' +
          '</label>' +

          '<label style="display:flex; align-items:center; gap:10px; cursor:pointer; padding:6px 10px; font-size:0.82rem; color:#d1d5db;">' +
            '<input id="setShowBirthday" type="checkbox" ' + (priv.showBirthday !== false ? 'checked' : '') + ' style="accent-color:#dc2626;"> Показывать дату рождения на странице' +
          '</label>' +
          '<label style="display:flex; align-items:center; gap:10px; cursor:pointer; padding:6px 10px; font-size:0.82rem; color:#d1d5db;">' +
            '<input id="setShowCity" type="checkbox" ' + (priv.showCity !== false ? 'checked' : '') + ' style="accent-color:#dc2626;"> Показывать город проживания' +
          '</label>' +
          '<label style="display:flex; align-items:center; gap:10px; cursor:pointer; padding:6px 10px; font-size:0.82rem; color:#d1d5db;">' +
            '<input id="setShowEmail" type="checkbox" ' + (priv.showEmail !== false ? 'checked' : '') + ' style="accent-color:#dc2626;"> Показывать почту в профиле' +
          '</label>' +
        '</div>' +

        '<div id="settingsSaveMsg" style="font-size:0.82rem; margin-bottom:10px; text-align:center;"></div>' +
        '<div style="display:flex; justify-content:flex-end; gap:10px;">' +
          '<button class="lt-btn-secondary" onclick="Router.go(\'profile\')">Отмена</button>' +
          '<button class="lt-btn-primary" style="padding:8px 18px;" onclick="SettingsPage.save()">Сохранить изменения</button>' +
        '</div>' +
      '</div>';
  },

  async save() {
    if (!AppState.user) return;
    const msgBox = document.getElementById('settingsSaveMsg');
    const updates = {
      nick: document.getElementById('setNick').value.trim() || 'Ученик',
      status: document.getElementById('setStatus').value.trim(),
      city: document.getElementById('setCity').value.trim(),
      birthday: document.getElementById('setBirthday').value.trim(),
      allowMessages: document.getElementById('setAllowMessages').checked,
      privacy: {
        showBirthday: document.getElementById('setShowBirthday').checked,
        showCity: document.getElementById('setShowCity').checked,
        showEmail: document.getElementById('setShowEmail').checked
      }
    };

    try {
      await window.fbDb.collection('users').doc(AppState.user.uid).set(updates, { merge: true });
      AppState.profile = { ...(AppState.profile || {}), ...updates };
      if (AppState.usersMap) {
        AppState.usersMap[AppState.user.uid] = { ...(AppState.usersMap[AppState.user.uid] || {}), ...updates };
      }
      if (msgBox) {
        msgBox.style.color = '#4ade80';
        msgBox.textContent = 'Настройки успешно сохранены!';
      }
      setTimeout(() => Router.go('profile'), 700);
    } catch (e) {
      if (msgBox) {
        msgBox.style.color = '#f87171';
        msgBox.textContent = 'Ошибка сохранения: ' + e.message;
      }
    }
  }
};
