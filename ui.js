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
      { title: 'Сообщения', sub: 'Личные диалоги и ИИ-помощник', onClick: () => Router.go('messages') },
      { title: 'Сообщества', sub: 'Клубы, блоги и разборы', onClick: () => Router.go('communities') },
      { title: 'Курсы (KR / GB)', sub: 'Слова, грамматика и тренировка', onClick: () => Router.go('courses') },
      { title: 'Медиа и Игры', sub: 'Аркада, аудиокниги и видеоразборы', onClick: () => Router.go('media') },
      { title: 'Рейтинг учеников', sub: 'Общая лига и прогресс душ 👻', onClick: () => Router.go('rating') },
      { title: 'Настройки', sub: 'Профиль, видимость и безопасность', onClick: () => Router.go('settings') },
      { title: 'Выйти из аккаунта', danger: true, onClick: () => { if (window.CloudAuth) CloudAuth.signOut(); } }
      ]);
  }
};

window.DailyBonusUI = {
  async show() {
    if (!window.AppState || !AppState.user) return;
    
    const isClaimed = await CloudAuth.checkDailyBonus();
    if (isClaimed) return;
    
    const progress = await CloudAuth.getDailyBonusProgress();
    
    const modal = document.createElement('div');
    modal.id = 'ltDailyBonusModal';
    modal.className = 'lt-modal-overlay';
    modal.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.78); backdrop-filter:blur(6px); z-index:9999; display:flex; align-items:center; justify-content:center; padding:16px;';
    
    const ghostSvg = '<svg width="48" height="50" viewBox="0 0 36 38" style="animation: float 2s ease-in-out infinite;"><path d="M4 18C4 9 10 3 18 3C26 3 32 9 32 18V34L26 29L21 34L18 30L15 34L10 29L4 34V18Z" fill="#34d399"/><circle cx="13" cy="16" r="3" fill="#090b10"/><circle cx="23" cy="16" r="3" fill="#090b10"/></svg>';
    
    const weekProgress = progress.claimed.map(day => 
      `<div class="lt-bonus-day ${progress.claimed.includes(day) ? 'claimed' : day === progress.currentDay ? 'current' : ''}" data-day="${day}">
        ${progress.claimed.includes(day) ? '✓' : day}
      </div>`
    ).join('');
    
    const rewards = [
      { day: 1, xp: 20, title: 'День 1' },
      { day: 2, xp: 25, title: 'День 2' },
      { day: 3, xp: 30, title: 'День 3' },
      { day: 4, xp: 35, title: 'День 4' },
      { day: 5, xp: 40, title: 'День 5' },
      { day: 6, xp: 45, title: 'День 6' },
      { day: 7, xp: 50, title: 'Главный приз' }
    ];
    
    const rewardsHtml = rewards.map((reward, index) => {
      const isClaimed = progress.claimed.includes(reward.day);
      const isCurrent = reward.day === progress.currentDay;
      const isPast = reward.day < progress.currentDay && !isClaimed;
      
      let rewardClass = 'lt-bonus-reward';
      if (isClaimed) rewardClass += ' claimed';
      else if (isCurrent) rewardClass += ' current';
      else if (isPast) rewardClass += ' past';
      
      // Для 7-й карточки (Главный приз) - растягиваем на всю ширину
      if (reward.day === 7) {
        rewardClass += ' lt-bonus-reward-main';
        return `
          <div class="${rewardClass}" data-day="${reward.day}" data-xp="${reward.xp}" style="grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center;">
            <div style="display: flex; align-items: center; gap: 12px;">
              <span style="font-size: 1.2rem; font-weight: 800; color: #fcd34d;">🏆</span>
              <div>
                <div class="lt-bonus-reward-title" style="font-size: 1.1rem;">${reward.title}</div>
                <div style="font-size: 0.85rem; color: #fcd34d; margin-top: 4px;">Главный приз недели</div>
              </div>
            </div>
            <div style="text-align: right;">
              <div class="lt-bonus-reward-xp" style="font-size: 1.1rem; padding: 6px 12px; background: rgba(252, 211, 77, 0.2); border-radius: 8px;">+${reward.xp} душ 👻</div>
              <div class="lt-bonus-reward-progress" style="margin-top: 8px;">
                ${isClaimed ? '<span class="lt-bonus-check">✓ Получено!</span>' : (isCurrent ? '<span class="lt-bonus-current">Сегодня забрать</span>' : (isPast ? '<span class="lt-bonus-missed">Пропущено</span>' : ''))}
              </div>
            </div>
          </div>
        `;
      }
      
      const specialIcon = reward.day === 7 ? '<span style="margin-left:5px;">🏆</span>' : '';
      
      return `
        <div class="${rewardClass}" data-day="${reward.day}" data-xp="${reward.xp}">
          <div class="lt-bonus-reward-header">
            <span class="lt-bonus-reward-title">${reward.title}</span>
            <span class="lt-bonus-reward-xp">+${reward.xp} душ 👻</span>
          </div>
          <div class="lt-bonus-reward-progress">
            ${isClaimed ? '<span class="lt-bonus-check">✓</span>' : (isCurrent ? '<span class="lt-bonus-current">Сегодня</span>' : (isPast ? '<span class="lt-bonus-missed">Пропущено</span>' : ''))}
          </div>
        </div>
      `;
    }).join('');
    
    modal.innerHTML = `
      <div class="lt-daily-bonus-modal">
        <div class="lt-daily-bonus-header">
          <button type="button" class="lt-daily-bonus-close" onclick="DailyBonusUI.close()">✕</button>
          <div class="lt-daily-bonus-ghost">${ghostSvg}</div>
          <h3>ЕЖЕДНЕВНЫЙ БОНУС</h3>
          <div class="lt-daily-bonus-week-progress">
            ${weekProgress}
          </div>
        </div>
                <div class="lt-daily-bonus-content">
          <div class="lt-daily-bonus-rewards">
            ${rewardsHtml}
          </div>
        </div>
        <div class="lt-daily-bonus-footer">
          <button type="button" class="lt-daily-bonus-claim" onclick="DailyBonusUI.claim()">
            Забрать +${rewards[progress.currentDay - 1].xp} душ 👻
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    setTimeout(() => {
      modal.querySelector('.lt-daily-bonus-modal').classList.add('show');
    }, 10);
  },
  
  close() {
    const modal = document.getElementById('ltDailyBonusModal');
    if (modal) {
      modal.querySelector('.lt-daily-bonus-modal').classList.remove('show');
      setTimeout(() => modal.remove(), 300);
    }
  },
  
  async claim() {
    const modal = document.getElementById('ltDailyBonusModal');
    const claimBtn = modal.querySelector('.lt-daily-bonus-claim');
    const currentReward = modal.querySelector('.lt-bonus-reward.current');
    const xp = currentReward.dataset.xp;
    
    claimBtn.disabled = true;
    claimBtn.textContent = 'Начисление...';
    
    try {
      const success = await CloudAuth.claimDailyBonus();
      if (success) {
        await CloudAuth.addXP(parseInt(xp));
        
        currentReward.classList.add('claimed');
        currentReward.querySelector('.lt-bonus-reward-progress').innerHTML = '<span class="lt-bonus-check">✓</span>';
        claimBtn.innerHTML = '<span style="color:#22c55e;">✓ Получено!</span>';
        
        setTimeout(() => {
          this.close();
        }, 800);
      } else {
        claimBtn.disabled = false;
        claimBtn.textContent = 'Попробовать снова';
      }
    } catch (error) {
      console.error('Error claiming daily bonus:', error);
      claimBtn.disabled = false;
      claimBtn.textContent = 'Попробовать снова';
    }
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
          '<p style="margin:0 0 5px;">• <strong>Практика и мотивация:</strong> мини-игры («Вопрос — ответ» и «Призрачный забег»), начисление опыта (душ 👻), еженедельный и месячный рейтинг с лигами <em>Претендент</em>, <em>Чемпион</em> и <em>Титан</em>.</p>',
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
          '<p style="margin:2px 0 0;">• <strong>1.4. Внутриигровые показатели (душ 👻 и очки рейтинга)</strong> — виртуальные баллы прогресса, не имеющие денежной стоимости и не подлежащие обмену или продаже.</p></div>',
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
          '<p style="margin:2px 0 0;">• <strong>4.2. Пользователь обязуется:</strong> соблюдать уважительное общение, не предпринимать попыток взлома базы данных и не использовать скрипты/ботов для накрутки душ 👻 и рейтинга.</p></div>',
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
      topXp = maxXp + ' душ 👻';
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
/* --- БЛУЖДАЮЩИЙ ПРИЗРАК ИНТЕРВАЛЬНОГО ПОВТОРЕНИЯ --- */
window.GhostCompanion = {
  timer: null,

  init() {
    if (this.timer) clearInterval(this.timer);
    setTimeout(() => this.maybeSpawn(), 25000);
    this.timer = setInterval(() => this.maybeSpawn(), 150000);
  },

  pickWord() {
    try {
      const snoozeUntil = Number(localStorage.getItem('lt_ghost_snooze') || 0);
      if (Date.now() < snoozeUntil) return null;

      const store = JSON.parse(localStorage.getItem('lt_ghost_words') || '{"today":[],"mistakes":{}}');
      const todayList = Array.isArray(store.today) ? store.today : [];
      const mistakeList = Object.values(store.mistakes || {}).filter(m => m && m.count > 0);

      if (mistakeList.length > 0 && (todayList.length === 0 || Math.random() < 0.6)) {
        const w = mistakeList[Math.floor(Math.random() * mistakeList.length)];
        return { item: w, mode: 'quiz' };
      }
      if (todayList.length > 0) {
        const w = todayList[Math.floor(Math.random() * todayList.length)];
        return { item: w, mode: 'remind' };
      }
    } catch (e) {}
    return null;
  },

  speak(word, lang) {
    if (!('speechSynthesis' in window) || !word) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word);
    u.lang = lang === 'ko' ? 'ko-KR' : 'en-US';
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  },

  snooze(hours = 1) {
    localStorage.setItem('lt_ghost_snooze', String(Date.now() + hours * 3600000));
    this.hide();
  },

  hide() {
    const el = document.getElementById('ltFloatingGhost');
    if (el) el.remove();
  },

    async confirmRemembered(wordId) {
    try {
      const store = JSON.parse(localStorage.getItem('lt_ghost_words') || '{"today":[],"mistakes":{}}');
      if (Array.isArray(store.today)) {
        store.today = store.today.filter(w => w && w.id !== wordId);
      }
      if (store.mistakes && store.mistakes[wordId]) {
        delete store.mistakes[wordId];
      }
      localStorage.setItem('lt_ghost_words', JSON.stringify(store));

      if (window.AppState && AppState.user && window.fbDb && window.firebase) {
        await window.fbDb.collection('users').doc(AppState.user.uid).update({
          xp: firebase.firestore.FieldValue.increment(1)
        });
      }
    } catch (e) {}
    this.hide();
  },

   repeatLater(wordId) {
    try {
      const store = JSON.parse(localStorage.getItem('lt_ghost_words') || '{"today":[],"mistakes":{}}');
      const found = (store.today || []).find(w => w.id === wordId) || (store.mistakes && store.mistakes[wordId]);
      if (found) {
        store.mistakes = store.mistakes || {};
        store.mistakes[wordId] = Object.assign({}, found, { count: (found.count || 0) + 1 });
        localStorage.setItem('lt_ghost_words', JSON.stringify(store));
      }
    } catch (e) {}
    this.hide();
  },

  injectStyles() {
    if (document.getElementById('ltGhostAnimStyles')) return;
    const st = document.createElement('style');
    st.id = 'ltGhostAnimStyles';
    st.textContent =
      '@keyframes ltGhostRoam {' +
        '0% { transform: translate(0px, 0px); }' +
        '25% { transform: translate(-140px, -22px); }' +
        '50% { transform: translate(-280px, 6px); }' +
        '75% { transform: translate(-120px, -16px); }' +
        '100% { transform: translate(0px, 0px); }' +
      '}' +
      '@keyframes ltGhostSkirt {' +
        '0%, 100% { transform: skewX(-4deg) scaleY(1); }' +
        '50% { transform: skewX(5deg) scaleY(0.95); }' +
      '}' +
      '@keyframes ltEyeBlinkRed {' +
        '0%, 45%, 100% { fill: #181a22; filter: none; }' +
        '15%, 30% { fill: #ff2a4b; filter: drop-shadow(0 0 5px #ff2a4b); }' +
      '}' +
      '#ltFloatingGhost { animation: ltGhostRoam 16s ease-in-out infinite; }' +
      '#ltFloatingGhost:hover { animation-play-state: paused; }' +
      '.lt-ghost-skirt { transform-origin: 45px 75px; animation: ltGhostSkirt 1.8s ease-in-out infinite; }' +
      '.lt-ghost-eye-l { animation: ltEyeBlinkRed 2.6s infinite 0s; }' +
      '.lt-ghost-eye-r { animation: ltEyeBlinkRed 2.6s infinite 1.3s; }';
    document.head.appendChild(st);
  },
  maybeSpawn() {
    if (document.getElementById('ltFloatingGhost')) return;
    const picked = this.pickWord();
    if (!picked) return;

    this.injectStyles();
    const { item, mode } = picked;
    const isQuiz = mode === 'quiz';
    const safeWord = (item.word || '').replace(/'/g, "\\'");

    const box = document.createElement('div');
    box.id = 'ltFloatingGhost';
    box.style.cssText =
      'position:fixed; right:85px; bottom:24px; z-index:9500;' +
      'display:flex; align-items:flex-end; gap:6px; pointer-events:auto;';

    const ghostSvg =
      '<svg width="86" height="106" viewBox="0 0 90 110" style="flex-shrink:0; filter:drop-shadow(0 8px 16px rgba(0,0,0,0.65));">' +
        '<path d="M20 48 C20 18, 70 18, 70 48 L70 76 L20 76 Z" fill="rgba(235,238,245,0.92)" stroke="#0f1117" stroke-width="2.5"/>' +
        '<path class="lt-ghost-skirt" d="M20 74 L16 96 Q27 86 36 96 Q45 86 54 96 Q63 86 74 96 L70 74 Z" fill="rgba(235,238,245,0.92)" stroke="#0f1117" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<ellipse class="lt-ghost-eye-l" cx="36" cy="46" rx="5.5" ry="7.5" fill="#181a22"/>' +
        '<ellipse class="lt-ghost-eye-r" cx="55" cy="46" rx="5.5" ry="7.5" fill="#181a22"/>' +
      '</svg>';

    box.innerHTML =
      ghostSvg +
      '<div style="position:relative; margin-bottom:44px; display:flex; align-items:flex-end; gap:5px;">' +
        '<div style="display:flex; flex-direction:column; gap:4px; margin-bottom:6px;">' +
          '<span style="width:11px; height:11px; border-radius:50%; background:rgba(16,18,26,0.95); border:1.5px solid rgba(220,38,38,0.65); display:block; margin-left:8px;"></span>' +
          '<span style="width:7px; height:7px; border-radius:50%; background:rgba(16,18,26,0.95); border:1.5px solid rgba(220,38,38,0.65); display:block;"></span>' +
        '</div>' +
        '<div style="width:255px; background:rgba(16,18,26,0.96); backdrop-filter:blur(12px); border:1.5px solid rgba(220,38,38,0.65); border-radius:26px; padding:12px 15px; box-shadow:0 10px 26px rgba(0,0,0,0.7); color:#fff;">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">' +
            '<span style="font-size:0.64rem; font-weight:800; letter-spacing:0.6px; text-transform:uppercase; color:#f87171;">' +
              (isQuiz ? 'Ловушка' : 'Слово дня') +
            '</span>' +
            '<button type="button" title="Усыпить на 1 час" onclick="GhostCompanion.snooze(1)" style="background:none; border:none; color:#9ca3af; cursor:pointer; font-size:0.8rem; line-height:1;">✕</button>' +
          '</div>' +
          '<div style="display:flex; align-items:center; justify-content:space-between; gap:6px; margin-bottom:3px;">' +
            '<span style="font-size:0.98rem; font-weight:800; color:#fff;">' + item.word + '</span>' +
            '<button type="button" onclick="GhostCompanion.speak(\'' + safeWord + '\', \'' + (item.lang || 'ko') + '\')" style="background:rgba(220,38,38,0.2); border:1px solid rgba(220,38,38,0.5); color:#fca5a5; padding:2px 7px; font-size:0.68rem; cursor:pointer; border-radius:10px;">🔊</button>' +
          '</div>' +
          '<div id="ltGhostReveal" style="font-size:0.76rem; color:#d1d5db; margin-bottom:8px;' + (isQuiz ? 'display:none;' : '') + '">' +
            '[' + (item.tr || '') + '] — <strong>' + (item.mean || '') + '</strong>' +
          '</div>' +
          '<div style="display:flex; gap:5px; flex-wrap:wrap;">' +
            (isQuiz
              ? '<button type="button" class="lt-btn-secondary" style="flex:1; padding:4px 6px; font-size:0.68rem; border-radius:10px;" onclick="document.getElementById(\'ltGhostReveal\').style.display=\'block\'; this.style.display=\'none\';">Перевод</button>'
              : '') +
            '<button type="button" class="lt-btn-secondary" style="flex:1; padding:4px 6px; font-size:0.68rem; border-radius:10px;" onclick="GhostCompanion.repeatLater(\'' + item.id + '\')">Повторить</button>' +
            '<button type="button" class="lt-btn-primary" style="flex:1; padding:4px 7px; font-size:0.68rem; border-radius:10px;" onclick="GhostCompanion.confirmRemembered(\'' + item.id + '\')">Выучил (+1 👻)</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(box);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  if (window.GhostCompanion) GhostCompanion.init();
});


