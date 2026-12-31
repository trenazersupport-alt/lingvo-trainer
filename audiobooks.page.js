window.AudiobooksPage = {
  state: { bookId: null, showRu: false },

   getLang(params) {
    const lang = params?.lang || window.AppState?.selectedLang || localStorage.getItem('lang') || 'ko';
    return lang === 'en' ? 'en' : 'ko';
  },

  speak(text, params) {
    if (window.WordsPage?.speak) window.WordsPage.speak(text, this.getLang(params));
  },

  render(root, params = {}) {
    const lang = this.getLang(params);
    const list = window.AudiobooksData?.[lang] || [];
    const current = list.find((b) => b.id === this.state.bookId) || list[0];
    if (!current) {
      root.innerHTML = '<div class="glass-card">Историй пока нет</div>';
      return;
    }
    this.state.bookId = current.id;

    root.innerHTML = `
      <div class="glass-card">
              <div style="margin-bottom:10px;">
          <button data-back-course style="padding:6px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.15);background:transparent;color:#fff;cursor:pointer;">
            ← К курсу
          </button>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
          ${list.map((b) => `
            <button data-book="${b.id}" style="padding:6px 10px;border-radius:10px;border:1px solid ${b.id === current.id ? '#dc2626' : 'rgba(255,255,255,.15)'};background:transparent;color:#fff;cursor:pointer;">
              ${b.title} · ${b.level}
            </button>
          `).join('')}
          <button data-toggle-ru style="margin-left:auto;padding:6px 10px;border-radius:10px;border:1px solid #dc2626;background:transparent;color:#fff;cursor:pointer;">
            ${this.state.showRu ? 'Скрыть перевод' : 'Показать перевод'}
          </button>
        </div>

        ${current.lines.map((line, i) => `
          <div style="padding:10px 0;border-top:1px solid rgba(255,255,255,.08);">
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
              <div>
                <div>${line.text}</div>
                <div style="opacity:.7;font-size:13px;">${line.tr}</div>
                ${this.state.showRu ? `<div style="opacity:.85;font-size:14px;margin-top:4px;">${line.ru}</div>` : ''}
              </div>
              <button data-play="${i}" style="padding:6px 10px;border-radius:10px;border:1px solid #dc2626;background:transparent;color:#fff;cursor:pointer;">▶</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;

       root.querySelectorAll('[data-book]').forEach((btn) => {
      btn.onclick = () => { this.state.bookId = btn.dataset.book; this.render(root, params); };
    });
    root.querySelector('[data-toggle-ru]').onclick = () => {
      this.state.showRu = !this.state.showRu;
      this.render(root, params);
    };
    root.querySelectorAll('[data-play]').forEach((btn) => {
        btn.onclick = () => this.speak(current.lines[Number(btn.dataset.play)].text, params);
    });
        root.querySelector('[data-back-course]').onclick = () => {
      Router.go('courses', { lang });
    };
  }
};
