/* === ЕДИНЫЕ МАТОВЫЕ КОМПОНЕНТЫ ИНТЕРФЕЙСА (ui.js) === */
window.AppState = window.AppState || {
  user: null,
  profile: null,
  isAdmin: false,
  selectedLang: null
};

window.GlassUI = {
  activeAnchor: null,

  closeDropdown() {
    const old = document.getElementById('ltActiveGlassDropdown');
    if (old) old.remove();
    if (this.activeAnchor) {
      this.activeAnchor.classList.remove('is-open');
      this.activeAnchor = null;
    }
  },

  toggleDropdown(anchorEl, items) {
    const wasSame = this.activeAnchor === anchorEl && document.getElementById('ltActiveGlassDropdown');
    this.closeDropdown();
    if (wasSame) return;

    this.activeAnchor = anchorEl;
    anchorEl.classList.add('is-open');

   const rect = anchorEl.getBoundingClientRect();
 const menu = document.createElement('div');
 menu.id = 'ltActiveGlassDropdown';
 menu.className = 'lt-glass-dropdown';
 menu.style.right = Math.max(12, window.innerWidth - rect.right) + 'px';
 if (window.innerHeight - rect.bottom < 220) {
   menu.style.bottom = (window.innerHeight - rect.top + 5) + 'px';
 } else {
   menu.style.top = (rect.bottom + 5) + 'px';
 }

    items.forEach(function (it) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lt-glass-drop-item' + (it.danger ? ' danger' : '');
      btn.innerHTML =
        '<span class="lt-glass-drop-title">' + it.title + '</span>' +
        (it.sub ? '<span class="lt-glass-drop-sub">' + it.sub + '</span>' : '');
      btn.onclick = function (e) {
        e.stopPropagation();
        GlassUI.closeDropdown();
        it.onClick();
      };
      menu.appendChild(btn);
    });

    document.body.appendChild(menu);
  }
};

document.addEventListener('click', function (e) {
  if (!e.target.closest('#ltActiveGlassDropdown') && !e.target.closest('.lt-arrow-toggle') && !e.target.closest('#topAccountBtn')) {
    GlassUI.closeDropdown();
  }
});

window.AuthUI = {
  open() {
    const modal = document.getElementById('authModal');
    if (modal) {
      modal.style.display = 'flex';
      this.showLogin();
    }
  },
  close() {
    const modal = document.getElementById('authModal');
    if (modal) modal.style.display = 'none';
  },
  showLogin() {
    const t = document.getElementById('authModalTitle');
    const l = document.getElementById('authLoginForm');
    const r = document.getElementById('authResetForm');
    if (t) t.textContent = 'Вход и регистрация';
    if (l) l.style.display = 'block';
    if (r) r.style.display = 'none';
  },
  showReset() {
    const t = document.getElementById('authModalTitle');
    const l = document.getElementById('authLoginForm');
    const r = document.getElementById('authResetForm');
    if (t) t.textContent = 'Сброс пароля';
    if (l) l.style.display = 'none';
    if (r) r.style.display = 'block';
  },
  togglePassVis() {
    const inp = document.getElementById('authPassInp');
    if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
  },
  handleTopBtn(btn) {
    if (!window.AppState || !AppState.user) {
      this.open();
      return;
    }
    const emailSub = (AppState.profile && AppState.profile.email) || AppState.user.email || '';
    GlassUI.toggleDropdown(btn, [
      { title: 'Мой профиль', sub: emailSub, onClick: () => Router.go('profile') },
      { title: 'Сообщения', sub: 'Личные диалоги и переписка', onClick: () => Router.go('messages') },
      { title: 'Курсы (KR / GB)', sub: 'Слова, грамматика и тренировка', onClick: () => Router.go('courses') },
      { title: 'Рейтинг учеников', sub: 'Общая лига и прогресс XP', onClick: () => Router.go('rating') },
      { title: 'Настройки', sub: 'Профиль, видимость и безопасность', onClick: () => Router.go('settings') },
      { title: 'Выйти из аккаунта', danger: true, onClick: () => { if (window.CloudAuth) CloudAuth.signOut(); } }
    ]);
  }
};
GlassUI.closeModal = function () {
  const old = document.getElementById('ltDynamicGlassModal');
  if (old) old.remove();
};

GlassUI.openModal = function (title, bodyHtml, footerHtml) {
  this.closeModal();
  const overlay = document.createElement('div');
  overlay.id = 'ltDynamicGlassModal';
  overlay.className = 'lt-modal-overlay';
  overlay.onclick = function (e) { if (e.target === overlay) GlassUI.closeModal(); };

  overlay.innerHTML =
    '<div class="lt-glass-modal lt-true-glass">' +
      '<div class="lt-modal-head">' +
        '<h3>' + title + '</h3>' +
        '<button type="button" class="lt-close-btn" onclick="GlassUI.closeModal()">✕</button>' +
      '</div>' +
      '<div style="margin-bottom:14px;">' + bodyHtml + '</div>' +
      (footerHtml ? '<div class="lt-btn-row">' + footerHtml + '</div>' : '') +
    '</div>';

  document.body.appendChild(overlay);
};
GlassUI.openBrandInfo = async function (tab = 'about') {
  const navHtml = [
    '<div style="display:flex; gap:6px; margin-bottom:12px; flex-wrap:wrap;">',
      '<button type="button" class="' + (tab === 'about' ? 'lt-btn-primary' : 'lt-btn-secondary') + '" style="padding:5px 10px; font-size:0.78rem;" onclick="GlassUI.openBrandInfo(\'about\')">О проекте</button>',
      '<button type="button" class="' + (tab === 'rules' ? 'lt-btn-primary' : 'lt-btn-secondary') + '" style="padding:5px 10px; font-size:0.78rem;" onclick="GlassUI.openBrandInfo(\'rules\')">Правила</button>',
      '<button type="button" class="' + (tab === 'stats' ? 'lt-btn-primary' : 'lt-btn-secondary') + '" style="padding:5px 10px; font-size:0.78rem;" onclick="GlassUI.openBrandInfo(\'stats\')">Статистика</button>',
    '</div>'
  ].join('');

  if (tab === 'about') {
    const body = navHtml + [
      '<div style="display:flex; flex-direction:column; gap:8px; font-size:0.84rem; color:#e2e8f0; line-height:1.5;">',
        '<p style="margin:0;"><strong>Lingvo Trainer</strong> — образовательный веб-тренажёр и мини-социальная сеть для системного изучения <strong>корейского (KR)</strong> и <strong>английского (GB)</strong> языков.</p>',
        '<div style="background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08); border-radius:8px; padding:10px;">',
          '<p style="margin:0 0 5px;">• <strong>Обучение:</strong> база слов с озвучкой и разбором морфем, личный словарь, грамматика с мини-тестами, корни ханча и тренировка произношения голосом.</p>',
          '<p style="margin:0 0 5px;">• <strong>Практика и мотивация:</strong> мини-игры («Вопрос — ответ» и «Призрачный забег»), начисление опыта (XP), еженедельный и месячный рейтинг с лигами <em>Претендент</em>, <em>Чемпион</em> и <em>Титан</em>.</p>',
          '<p style="margin:0;">• <strong>Сообщество:</strong> поиск друзей, личные и групповые чаты с обменом изображениями, фотоальбомы и лента заметок.</p>',
        '</div>',
      '</div>'
    ].join('');
    this.openModal('О проекте Lingvo Trainer', body, '');
    return;
  }

  if (tab === 'rules') {
    const c = 'background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08); border-radius:8px; padding:10px 12px;';
    const body = navHtml + [
      '<div style="max-height:380px; overflow-y:auto; display:flex; flex-direction:column; gap:8px; font-size:0.81rem; color:#e2e8f0; line-height:1.5; padding-right:4px;">',
        '<p style="margin:0; color:#cbd5e1;">Настоящие Правила определяют порядок использования образовательной платформы <strong>Lingvo Trainer</strong>, права и обязанности Пользователей и Администрации.</p>',
        '<div style="' + c + '"><strong>1. Термины, используемые в настоящих Правилах</strong>',
          '<p style="margin:4px 0 0;">• <strong>1.1. Платформа Lingvo Trainer</strong> — программный комплекс и образовательная социальная сеть для изучения корейского (KR) и английского (GB) языков.</p>',
          '<p style="margin:2px 0 0;">• <strong>1.2. Пользователь</strong> — физическое лицо, прошедшее регистрацию на Платформе и принявшее условия настоящих Правил.</p>',
          '<p style="margin:2px 0 0;">• <strong>1.3. Учётная запись (Профиль)</strong> — персональный раздел Пользователя, содержащий прогресс обучения, позицию в рейтинге, фотоальбомы и диалоги.</p>',
          '<p style="margin:2px 0 0;">• <strong>1.4. Внутриигровые показатели (XP и очки рейтинга)</strong> — виртуальные баллы прогресса, не имеющие денежной стоимости и не подлежащие обмену или продаже.</p></div>',
        '<div style="' + c + '"><strong>2. Статус Правил и порядок их принятия</strong>',
          '<p style="margin:4px 0 0;">• <strong>2.1.</strong> Настоящие Правила являются обязательным соглашением между Пользователем и Администрацией Платформы.</p>',
          '<p style="margin:2px 0 0;">• <strong>2.2.</strong> Регистрация и использование сервисов Платформы означают полное согласие Пользователя с настоящими Правилами.</p>',
          '<p style="margin:2px 0 0;">• <strong>2.3.</strong> Администрация вправе обновлять Правила; актуальная версия всегда размещена в разделе «Правила».</p></div>',
        '<div style="' + c + '"><strong>3. Регистрация и безопасность учётной записи</strong>',
          '<p style="margin:4px 0 0;">• <strong>3.1.</strong> Регистрация является бесплатной и добровольной при указании действующего Email и пароля.</p>',
          '<p style="margin:2px 0 0;">• <strong>3.2.</strong> Пользователь обязан хранить учётные данные в тайне и не передавать доступ к Профилю третьим лицам.</p>',
          '<p style="margin:2px 0 0;">• <strong>3.3.</strong> Запрещена регистрация дублирующих аккаунтов (мультиаккаунтов) для накрутки рейтинга или обхода ограничений.</p>',
          '<p style="margin:2px 0 0;">• <strong>3.4.</strong> Пользователь вправе прекратить использование Платформы и удалить аккаунт в разделе «Настройки».</p></div>',
        '<div style="' + c + '"><strong>4. Права и обязанности Пользователя</strong>',
          '<p style="margin:4px 0 0;">• <strong>4.1. Пользователь вправе:</strong> использовать все учебные модули, словари и мини-игры; вести Профиль, фотоальбомы, общаться в чатах и обращаться в поддержку.</p>',
          '<p style="margin:2px 0 0;">• <strong>4.2. Пользователь обязуется:</strong> соблюдать уважительное общение, не предпринимать попыток взлома базы данных и не использовать скрипты/ботов для накрутки XP и рейтинга.</p></div>',
        '<div style="' + c + '"><strong>5. Требования к публикуемому контенту и общению</strong>',
          '<p style="margin:4px 0 0;">• <strong>5.1. Запрещается размещать:</strong> оскорбления, травлю, угрозы, дискриминацию, нецензурную брань, спам, навязчивую рекламу, вредоносные ссылки, материалы 18+, сцены насилия и чужие персональные данные без согласия.</p>',
          '<p style="margin:2px 0 0;">• <strong>5.2.</strong> Публикуя фото и записи, Пользователь подтверждает соблюдение авторских прав третьих лиц.</p></div>',
        '<div style="' + c + '"><strong>6. Интеллектуальная собственность и модерация</strong>',
          '<p style="margin:4px 0 0;">• <strong>6.1.</strong> Исключительные права на дизайн, код, логотип и учебные подборки Lingvo Trainer принадлежат Администрации.</p>',
          '<p style="margin:2px 0 0;">• <strong>6.2.</strong> При нарушении Правил Администрация вправе удалить контент, списать нечестно начисленные баллы или заблокировать Профиль.</p></div>',
        '<div style="' + c + '"><strong>7. Конфиденциальность и обратная связь</strong>',
          '<p style="margin:4px 0 0;">• <strong>7.1.</strong> Email Пользователя относится к закрытым данным (users) и скрыт от других участников в рейтинге и публичных карточках (publicProfiles).</p>',
          '<p style="margin:2px 0 0;">• <strong>7.2.</strong> Связь с Администрацией: <strong>trenazer.support@gmail.com</strong> или раздел «Написать в поддержку».</p></div>',
      '</div>'
    ].join('');
    this.openModal('Правила пользования платформой Lingvo Trainer', body, '');
    return;
  }

  this.openModal('Статистика платформы', navHtml + '<p class="lt-muted-text">Загрузка актуальной статистики...</p>', '');

  const koWords = (window.WordsDatabase?.words?.ko || []).length;
  const enWords = (window.WordsDatabase?.words?.en || []).length;
  const hanjaCount = Array.isArray(window.HanjaDatabase) ? window.HanjaDatabase.length : (window.HanjaDatabase?.items?.length || 0);
  const grammarCount = ((window.GrammarDatabase?.ko || []).length + (window.GrammarDatabase?.en || []).length) || 12;

  let usersCount = '—';
  let totalLearned = '—';
  let topXp = '—';
  if (window.fbDb && AppState.user) {
    try {
      const snap = await window.fbDb.collection('publicProfiles').limit(1000).get();
      usersCount = snap.size;
      let sumLearned = 0;
      let maxXp = 0;
      snap.forEach(doc => {
        const d = doc.data() || {};
        sumLearned += Number(d.learnedCount || 0);
        if (Number(d.xp || 0) > maxXp) maxXp = Number(d.xp || 0);
      });
      totalLearned = sumLearned;
      topXp = maxXp + ' XP';
    } catch (e) {}
  }

  const box = 'background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08); border-radius:8px; padding:10px;';
  const statsBody = navHtml + [
    '<div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:8px; font-size:0.82rem;">',
      '<div style="' + box + '"><span class="lt-muted-text">Слов в базе (KR / GB)</span><br><strong style="font-size:1.1rem; color:#fff;">' + (koWords + enWords) + '</strong> <span class="lt-muted-text">(' + koWords + ' / ' + enWords + ')</span></div>',
      '<div style="' + box + '"><span class="lt-muted-text">Грамматика и ханча</span><br><strong style="font-size:1.1rem; color:#fff;">' + grammarCount + '</strong> <span class="lt-muted-text">тем' + (hanjaCount ? ' • ' + hanjaCount + ' корней' : '') + '</span></div>',
      '<div style="' + box + '"><span class="lt-muted-text">Учеников на платформе</span><br><strong style="font-size:1.1rem; color:#fff;">' + usersCount + '</strong></div>',
      '<div style="' + box + '"><span class="lt-muted-text">Выучено слов / Рекорд XP</span><br><strong style="font-size:1.1rem; color:#fff;">' + totalLearned + '</strong> <span class="lt-muted-text">/ ' + topXp + '</span></div>',
    '</div>',
    (!AppState.user ? '<p class="lt-muted-text" style="margin-top:8px; font-size:0.78rem;">Войдите в аккаунт, чтобы увидеть живую статистику учеников.</p>' : '')
  ].join('');

  this.openModal('Статистика платформы', statsBody, '');
};
(() => {
  const protectInput = (el) => {
    if (!el || el.tagName !== 'INPUT' || el.dataset.ltProtected) return;
    const t = (el.getAttribute('type') || 'text').toLowerCase();
    if (t === 'password' || t === 'email' || el.id === 'authEmail' || el.id === 'authPass') return;
    el.dataset.ltProtected = '1';
    if (t === 'text') el.setAttribute('type', 'search');
    el.setAttribute('autocomplete', 'one-time-code');
    el.setAttribute('name', 'lt_q_' + Math.random().toString(36).slice(2, 8));
    if (!el.getAttribute('value')) el.value = '';
    el.setAttribute('readonly', 'readonly');
    const unlock = () => el.removeAttribute('readonly');
    el.addEventListener('pointerdown', unlock, { once: true });
    el.addEventListener('focus', unlock, { once: true });
  };
  
  new MutationObserver((muts) => {
    muts.forEach(m => m.addedNodes.forEach(n => {
      if (n.nodeType !== 1) return;
      if (n.tagName === 'INPUT') protectInput(n);
      else if (n.querySelectorAll) n.querySelectorAll('input').forEach(protectInput);
    }));
  }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('input').forEach(protectInput));
})();


