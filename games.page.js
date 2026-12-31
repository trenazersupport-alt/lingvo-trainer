/* --- РАЗДЕЛ «ИГРЫ» KR / GB (games.page.js) --- */
window.GamesPage = {
  lang: 'ko',
  view: 'menu', // 'menu' | 'quiz_modes' | 'quiz_play' | 'ghost'
  userData: { learned: [], repeat: [], completedGrammar: [] },
  quiz: null,

  async render(root, params = {}) {
    this.cleanupEvents();
    this.lang = params.lang || AppState.selectedLang || 'ko';
    AppState.selectedLang = this.lang;
    this.view = params.view || 'menu';

    document.body.classList.remove('theme-ko', 'theme-en');
    document.body.classList.add(this.lang === 'ko' ? 'theme-ko' : 'theme-en');

    await this.loadUserData();

    if (this.view === 'menu') this.renderMenu(root);
    else if (this.view === 'quiz_modes') this.renderQuizModes(root);
    else if (this.view === 'ghost' && window.GhostGame) GhostGame.render(root, this.lang);
  },

  cleanupEvents() {
    if (this._visHandler) {
      document.removeEventListener('visibilitychange', this._visHandler);
      window.removeEventListener('blur', this._visHandler);
      this._visHandler = null;
    }
    if (window.GhostGame && GhostGame.stop) GhostGame.stop();
  },

  async loadUserData() {
    if (!AppState.user || !window.fbDb) return;
    try {
      const doc = await window.fbDb.collection('users').doc(AppState.user.uid).get();
      const d = doc.exists ? doc.data() : {};
      this.userData = {
        learned: d.learnedWords || [],
        repeat: d.repeatWords || [],
        completedGrammar: d.completedGrammar || []
      };
    } catch (e) {}
  },

  switchLang(newLang) {
    const root = document.getElementById('appRoot');
    if (root) this.render(root, { lang: newLang, view: 'menu' });
  },

   renderMenu(root) {
    const isKo = this.lang === 'ko';
    const switcherHtml =
      '<div style="display:inline-flex; background:rgba(0,0,0,0.45); border:1px solid rgba(255,255,255,0.14); border-radius:6px; padding:3px; gap:3px;">' +
        '<button type="button" onclick="GamesPage.switchLang(\'ko\')" style="padding:5px 11px; border:none; border-radius:4px; font-size:0.78rem; font-weight:700; cursor:pointer; ' +
          (isKo ? 'background:#dc2626; color:#fff;' : 'background:transparent; color:#9ca3af;') + '">KR Корейский</button>' +
        '<button type="button" onclick="GamesPage.switchLang(\'en\')" style="padding:5px 11px; border:none; border-radius:4px; font-size:0.78rem; font-weight:700; cursor:pointer; ' +
          (!isKo ? 'background:#dc2626; color:#fff;' : 'background:transparent; color:#9ca3af;') + '">GB Английский</button>' +
      '</div>';

    root.innerHTML =
      '<div style="width:100%; max-width:660px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:18px; background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); padding:12px 16px; border:1px solid rgba(220,38,38,0.45); border-radius:6px;">' +
          '<div style="display:flex; align-items:center; gap:10px;">' +
            '<button class="lt-btn-secondary" style="padding:5px 10px;" onclick="Router.go(\'courses\', { lang: \'' + this.lang + '\' })">← К курсу</button>' +
            '<h2 style="font-size:1.15rem; margin:0; letter-spacing:0.5px;">ИГРЫ</h2>' +
          '</div>' +
          switcherHtml +
        '</div>' +

        '<div style="font-size:0.76rem; text-transform:uppercase; letter-spacing:1px; color:#9ca3af; font-weight:700; margin-bottom:8px;">Обучение в игровой форме</div>' +
        '<div style="display:flex; flex-direction:column; gap:10px;">' +
          '<div class="lt-glass-drop-item" style="position:relative; background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); border:1px solid rgba(220,38,38,0.42); padding:16px 18px; display:flex; justify-content:space-between; align-items:flex-start; gap:12px; cursor:pointer;" onclick="GamesPage.openQuizModes()">' +
            '<div style="flex:1;">' +
              '<div class="lt-glass-drop-title" style="font-size:1.05rem;">Вопрос — ответ</div>' +
              '<div class="lt-glass-drop-sub" style="margin-top:4px;">Серии по 13 вопросов на основе изученной лексики и грамматики (+5 душ 👻 за ответ)</div>' +
              '<span style="display:inline-block; margin-top:8px; font-size:0.74rem; font-weight:700; color:#fca5a5; background:rgba(220,38,38,0.16); border:1px solid rgba(220,38,38,0.45); padding:3px 9px; border-radius:4px;">13 вопросов</span>' +
            '</div>' +
            '<button type="button" class="lt-icon-btn" style="padding:4px 9px; font-size:0.74rem; color:#fcd34d; border-color:rgba(252,211,77,0.4); flex-shrink:0;" onclick="event.stopPropagation(); GamesPage.openRulesModal(\'quiz\')">? Правила</button>' +
          '</div>' +

          '<div class="lt-glass-drop-item" style="position:relative; background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); border:1px solid rgba(220,38,38,0.42); padding:16px 18px; display:flex; justify-content:space-between; align-items:flex-start; gap:12px; cursor:pointer;" onclick="GamesPage.openGhostGame()">' +
            '<div style="flex:1;">' +
              '<div class="lt-glass-drop-title" style="font-size:1.05rem;">Призрачный забег (Ghost Runner)</div>' +
              '<div class="lt-glass-drop-sub" style="margin-top:4px;">Аркадный забег с привидениями: перепрыгивай препятствия и собирай буквы по порядку (+15 душ 👻)</div>' +
              '<span style="display:inline-block; margin-top:8px; font-size:0.74rem; font-weight:700; color:#6ee7b7; background:rgba(16,185,129,0.16); border:1px solid rgba(16,185,129,0.45); padding:3px 9px; border-radius:4px;">Аркада</span>' +
            '</div>' +
            '<button type="button" class="lt-icon-btn" style="padding:4px 9px; font-size:0.74rem; color:#fcd34d; border-color:rgba(252,211,77,0.4); flex-shrink:0;" onclick="event.stopPropagation(); GamesPage.openRulesModal(\'ghost\')">? Правила</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  },

  openRulesModal(type) {
    const old = document.getElementById('ltGameRulesModal');
    if (old) old.remove();

    const isQuiz = type === 'quiz';
    const title = isQuiz ? 'Правила: Вопрос — ответ' : 'Правила и ранги: Призрачный забег';
    const bodyHtml = isQuiz
      ? '<div style="font-size:0.86rem; color:#d1d5db; line-height:1.55; text-align:left;">' +
          '<p style="margin:0 0 10px 0;">В каждом раунде — <b>13 вопросов</b> с 4 вариантами ответа. За каждый верный ответ начисляется <b>+5 душ 👻</b>.</p>' +
          '<div style="background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.12); border-radius:6px; padding:10px 12px;">' +
            '<div style="font-weight:700; color:#fcd34d; margin-bottom:6px;">Очки в общий рейтинг за пройденный раунд:</div>' +
            '<div>• По пройденному материалу — <b style="color:#6ee7b7;">+6 рейтинг</b></div>' +
            '<div>• Проверка грамматики и правил — <b style="color:#6ee7b7;">+13 рейтинг</b></div>' +
            '<div>• Карточки по категориям — <b style="color:#6ee7b7;">+13 рейтинг</b></div>' +
          '</div>' +
        '</div>'
      : '<div style="font-size:0.86rem; color:#d1d5db; line-height:1.55; text-align:left;">' +
          '<p style="margin:0 0 10px 0;">Перепрыгивайте шипы и собирайте буквы слова <b>строго по порядку</b>. Игра не прерывается при ошибках — уровень продолжается до полной сборки всех слов.</p>' +
          '<div style="background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.12); border-radius:6px; padding:10px 12px;">' +
            '<div style="font-weight:700; color:#fcd34d; margin-bottom:6px;">Ранги игрока и награда в рейтинг за уровень:</div>' +
            '<div>• <b style="color:#34d399;">Титан</b> (до 3 ошибок за уровень) — <b style="color:#fcd34d;">+26 рейтинг</b></div>' +
            '<div>• <b style="color:#60a5fa;">Чемпион</b> (от 4 до 12 ошибок) — <b style="color:#fcd34d;">+13 рейтинг</b></div>' +
            '<div>• <b style="color:#f87171;">Претендент</b> (13 и более ошибок) — <b style="color:#fcd34d;">+3 рейтинг</b></div>' +
          '</div>' +
        '</div>';

    const modal = document.createElement('div');
    modal.id = 'ltGameRulesModal';
    modal.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.78); backdrop-filter:blur(6px); z-index:9999; display:flex; align-items:center; justify-content:center; padding:16px;';
    modal.innerHTML =
      '<div style="width:100%; max-width:460px; background:rgba(14,16,23,0.97); border:1px solid rgba(220,38,38,0.55); border-radius:10px; padding:20px; text-align:center;">' +
        '<h3 style="margin:0 0 12px 0; font-size:1.1rem; color:#fff;">' + title + '</h3>' +
        bodyHtml +
        '<button type="button" class="lt-btn-primary" style="margin-top:16px; padding:8px 22px;" onclick="document.getElementById(\'ltGameRulesModal\').remove()">Понятно</button>' +
      '</div>';
    document.body.appendChild(modal);
  },

    openGhostGame() {
    if (window.GhostGame) {
      GhostGame.openCharacterModal(this.lang);
    } else if (window.WordsPage) {
      WordsPage.showToast('Аркада с привидениями загружается!', true);
    }
  },
  openQuizModes() {
    this.view = 'quiz_modes';
    const root = document.getElementById('appRoot');
    if (root) this.renderQuizModes(root);
  },

  buildQuestionPool(sourceType, catId = null) {
    const allWords = window.WordsDatabase?.words?.[this.lang] || [];
    const grammarTopics = this.lang === 'ko' ? (window.GrammarKoData || []) : (window.GrammarEnData || []);
    const questions = [];

    const addWordQuestions = (wordList) => {
      wordList.forEach(w => {
        const distractors = allWords.filter(x => x.id !== w.id).sort(() => Math.random() - 0.5).slice(0, 3);
        if (distractors.length < 3) return;
        const options = [w, ...distractors].sort(() => Math.random() - 0.5);
        questions.push({
          prompt: 'Как переводится «' + w.mean + '»?',
          options: options.map(o => o.word),
          correctIdx: options.findIndex(o => o.id === w.id),
          speakText: w.word
        });
      });
    };

    const addGrammarQuestions = (topicList) => {
      topicList.forEach(t => {
        (t.lessons || []).forEach(l => {
          (l.quiz || []).forEach(q => {
            questions.push({
              prompt: q.question,
              options: q.options.slice(0, 4),
              correctIdx: q.correct,
              speakText: ''
            });
          });
        });
      });
    };

    if (sourceType === 'learned') {
      const learnedIds = [...new Set([...this.userData.learned, ...this.userData.repeat])];
      const studiedWords = allWords.filter(w => learnedIds.includes(w.id));
      const studiedTopics = grammarTopics.filter(t =>
        (t.lessons || []).some(l => this.userData.completedGrammar.includes(l.id))
      );
      addWordQuestions(studiedWords);
      addGrammarQuestions(studiedTopics);
      if (questions.length < 13) {
        addWordQuestions(allWords.filter(w => !learnedIds.includes(w.id)));
        addGrammarQuestions(grammarTopics);
      }
    } else if (sourceType === 'grammar') {
      addGrammarQuestions(grammarTopics);
      if (questions.length < 13) addWordQuestions(allWords);
    } else if (sourceType === 'category' && catId) {
      addWordQuestions(allWords.filter(w => w.cat === catId));
      if (questions.length < 13) addWordQuestions(allWords);
    }

    return questions.sort(() => Math.random() - 0.5).slice(0, 13);
  },

   renderQuizModes(root) {
    const cats = window.WordsDatabase?.categories || [];
    const learnedCount = [...new Set([...this.userData.learned, ...this.userData.repeat])].length;
    const badgeStyle = 'font-size:0.74rem; font-weight:800; color:#fcd34d; background:rgba(252,211,77,0.12); border:1px solid rgba(252,211,77,0.4); padding:3px 8px; border-radius:4px; white-space:nowrap;';

    root.innerHTML =
      '<div style="width:100%; max-width:680px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:16px; background:rgba(12,14,20,0.88); backdrop-filter:blur(12px); padding:12px 16px; border:1px solid rgba(220,38,38,0.45); border-radius:6px;">' +
          '<h2 style="font-size:1.12rem; margin:0;">Вопрос — ответ (' + (this.lang === 'ko' ? 'KR' : 'GB') + ')</h2>' +
          '<button class="lt-btn-secondary" style="padding:6px 12px;" onclick="GamesPage.render(document.getElementById(\'appRoot\'), { lang: \'' + this.lang + '\' })">← К играм</button>' +
        '</div>' +

        '<div style="font-size:0.76rem; text-transform:uppercase; letter-spacing:1px; color:#9ca3af; font-weight:700; margin-bottom:8px;">Адаптивные режимы (по 13 вопросов)</div>' +
        '<div style="display:flex; flex-direction:column; gap:8px; margin-bottom:18px;">' +
          '<button class="lt-glass-drop-item" style="background:rgba(12,14,20,0.88); border:1px solid rgba(220,38,38,0.45); padding:14px 16px; display:flex; justify-content:space-between; align-items:flex-start; gap:10px;" onclick="GamesPage.startQuiz(\'learned\')">' +
            '<div>' +
              '<div class="lt-glass-drop-title">По пройденному материалу</div>' +
              '<div class="lt-glass-drop-sub">Слова из вашего прогресса (' + learnedCount + ') и пройденные уроки грамматики</div>' +
            '</div>' +
            '<span style="' + badgeStyle + '">+6 рейтинг</span>' +
          '</button>' +

          '<button class="lt-glass-drop-item" style="background:rgba(12,14,20,0.88); border:1px solid rgba(255,255,255,0.16); padding:14px 16px; display:flex; justify-content:space-between; align-items:flex-start; gap:10px;" onclick="GamesPage.startQuiz(\'grammar\')">' +
            '<div>' +
              '<div class="lt-glass-drop-title">Проверка грамматики и правил</div>' +
              '<div class="lt-glass-drop-sub">Вопросы по алфавиту, числам, частицам и временам</div>' +
            '</div>' +
            '<span style="' + badgeStyle + '">+13 рейтинг</span>' +
          '</button>' +
        '</div>' +

        '<div style="font-size:0.76rem; text-transform:uppercase; letter-spacing:1px; color:#9ca3af; font-weight:700; margin-bottom:8px;">Карточки по категориям</div>' +
        '<div style="display:flex; flex-direction:column; gap:8px;">' +
          cats.map(c =>
            '<button class="lt-glass-drop-item" style="background:rgba(12,14,20,0.84); border:1px solid rgba(255,255,255,0.14); padding:12px 16px; display:flex; justify-content:space-between; align-items:flex-start; gap:10px;" onclick="GamesPage.startQuiz(\'category\', \'' + c.id + '\')">' +
              '<div>' +
                '<div class="lt-glass-drop-title">' + c.title + '</div>' +
                '<div class="lt-glass-drop-sub">' + c.desc + '</div>' +
              '</div>' +
              '<span style="' + badgeStyle + '">+13 рейтинг</span>' +
            '</button>'
          ).join('') +
        '</div>' +
      '</div>';
  },
  startQuiz(sourceType, catId = null) {
    const questions = this.buildQuestionPool(sourceType, catId);
    if (!questions.length) {
      if (window.WordsPage) WordsPage.showToast('Недостаточно вопросов для запуска', false);
      return;
    }

    this.quiz = {
      sourceType,
      catId,
      questions,
      index: 0,
      score: 0,
      pickedIdx: null,
      paused: false
    };

    this.cleanupEvents();
    this._visHandler = () => {
      if (document.hidden && this.quiz && !this.quiz.paused && this.quiz.index < this.quiz.questions.length) {
        this.quiz.paused = true;
        const root = document.getElementById('appRoot');
        if (root) this.renderQuizPlay(root);
      }
    };
    document.addEventListener('visibilitychange', this._visHandler);
    window.addEventListener('blur', this._visHandler);

    const root = document.getElementById('appRoot');
    if (root) this.renderQuizPlay(root);
  },

  toggleQuizPause() {
    if (!this.quiz) return;
    this.quiz.paused = !this.quiz.paused;
    const root = document.getElementById('appRoot');
    if (root) this.renderQuizPlay(root);
  },

  renderQuizPlay(root) {
    const qz = this.quiz;
    if (!qz) return;

       if (qz.index >= qz.questions.length) {
      this.cleanupEvents();
      const ratingGain = qz.sourceType === 'learned' ? 6 : 13;
           if (AppState.user && window.fbDb) {
        const inc = firebase.firestore.FieldValue.increment(ratingGain);
        window.fbDb.collection('users').doc(AppState.user.uid).set({
          ratingPoints: inc
        }, { merge: true }).catch(() => {});
        window.fbDb.collection('publicProfiles').doc(AppState.user.uid).set({
          ratingPoints: inc,
          weekScore: inc,
          monthScore: inc
        }, { merge: true }).catch(() => {});
      }
      root.innerHTML =
        '<div style="width:100%; max-width:520px; margin:24px auto; background:rgba(12,14,20,0.94); backdrop-filter:blur(14px); border:1px solid #10b981; border-radius:8px; padding:26px 22px; text-align:center;">' +
          '<div style="font-size:0.78rem; text-transform:uppercase; letter-spacing:1px; color:#6ee7b7; font-weight:700; margin-bottom:8px;">Раунд завершён!</div>' +
          '<h2 style="font-size:1.35rem; margin:0 0 10px 0;">Верных ответов: ' + qz.score + ' из ' + qz.questions.length + '</h2>' +
          '<div style="font-size:0.9rem; color:#fcd34d; margin-bottom:18px;">Опыт: +' + (qz.score * 5) + ' душ 👻 • Рейтинг: <b>+' + ratingGain + '</b></div>' +
          '<div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">' +
            '<button class="lt-btn-primary" style="padding:8px 16px;" onclick="GamesPage.startQuiz(\'' + qz.sourceType + '\', ' + (qz.catId ? '\'' + qz.catId + '\'' : 'null') + ')">Сыграть ещё раз</button>' +
            '<button class="lt-btn-secondary" style="padding:8px 16px;" onclick="GamesPage.openQuizModes()">К выбору тем</button>' +
          '</div>' +
        '</div>';
      return;
    }

    const cur = qz.questions[qz.index];
    const letters = ['а)', 'б)', 'в)', 'г)'];

    const pauseOverlay = qz.paused
      ? '<div style="position:absolute; inset:0; background:rgba(10,12,18,0.95); backdrop-filter:blur(10px); border-radius:8px; z-index:10; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:20px; text-align:center;">' +
          '<div style="font-size:1.25rem; font-weight:800; color:#fff; margin-bottom:8px;">Игра на паузе</div>' +
          '<div style="font-size:0.84rem; color:#9ca3af; margin-bottom:18px;">Прогресс раунда сохранён (' + (qz.index + 1) + ' из ' + qz.questions.length + ')</div>' +
          '<div style="display:flex; gap:10px;">' +
            '<button class="lt-btn-primary" style="padding:8px 18px;" onclick="GamesPage.toggleQuizPause()">Продолжить</button>' +
            '<button class="lt-btn-secondary" style="padding:8px 14px;" onclick="GamesPage.cleanupEvents(); GamesPage.openQuizModes()">Выйти</button>' +
          '</div>' +
        '</div>'
      : '';

    const optionsHtml = cur.options.map((opt, idx) => {
      let border = 'rgba(255,255,255,0.22)';
      let bg = 'rgba(255,255,255,0.04)';
      let color = '#fff';

      if (qz.pickedIdx !== null) {
        if (idx === cur.correctIdx) {
          border = '#10b981';
          bg = 'rgba(16,185,129,0.28)';
          color = '#6ee7b7';
        } else if (idx === qz.pickedIdx) {
          border = '#ef4444';
          bg = 'rgba(239,68,68,0.26)';
          color = '#fca5a5';
        }
      }

      return '<button type="button" style="text-align:left; padding:12px 14px; border-radius:6px; border:1px solid ' + border + '; background:' + bg + '; color:' + color + '; font-size:0.94rem; font-weight:600; cursor:pointer; transition:all 0.2s;" onclick="GamesPage.pickAnswer(' + idx + ')">' +
        '<span style="color:#f87171; margin-right:8px; font-weight:700;">' + (letters[idx] || '') + '</span>' + opt +
      '</button>';
    }).join('');

    root.innerHTML =
      '<div style="width:100%; max-width:560px; margin:0 auto;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:14px; background:rgba(12,14,20,0.9); backdrop-filter:blur(12px); padding:10px 16px; border:1px solid rgba(255,255,255,0.14); border-radius:6px;">' +
          '<div style="font-size:0.84rem; font-weight:700; color:#e5e7eb;">Вопрос ' + (qz.index + 1) + ' из ' + qz.questions.length + ' • Верно: <span style="color:#6ee7b7;">' + qz.score + '</span></div>' +
          '<button class="lt-btn-secondary" style="padding:5px 11px;" onclick="GamesPage.cleanupEvents(); GamesPage.openQuizModes()">Выйти</button>' +
        '</div>' +

        '<div style="position:relative; background:rgba(12,14,20,0.92); backdrop-filter:blur(14px); border:1px solid rgba(220,38,38,0.5); border-radius:8px; padding:22px 20px; box-shadow:0 16px 40px rgba(0,0,0,0.65);">' +
          pauseOverlay +
          '<div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom:18px;">' +
            '<div style="font-size:1.12rem; font-weight:800; color:#fff; line-height:1.45;">' + cur.prompt + '</div>' +
            '<button type="button" class="lt-icon-btn" style="padding:6px 10px; font-weight:800; flex-shrink:0;" title="Пауза" onclick="GamesPage.toggleQuizPause()">||</button>' +
          '</div>' +
          '<div style="display:flex; flex-direction:column; gap:10px;">' + optionsHtml + '</div>' +
        '</div>' +
      '</div>';
  },

  pickAnswer(idx) {
    const qz = this.quiz;
    if (!qz || qz.paused || qz.pickedIdx !== null) return;

    qz.pickedIdx = idx;
    const cur = qz.questions[qz.index];
    const isCorrect = idx === cur.correctIdx;

    if (cur.speakText && window.WordsPage) {
      WordsPage.lang = this.lang;
      WordsPage.speak(cur.speakText);
    }

    if (isCorrect) {
      qz.score += 1;
      if (AppState.user && window.fbDb) {
        window.fbDb.collection('users').doc(AppState.user.uid).update({
          xp: firebase.firestore.FieldValue.increment(5)
        }).catch(() => {});
      }
    }

    const root = document.getElementById('appRoot');
    if (root) this.renderQuizPlay(root);

    setTimeout(() => {
      if (!this.quiz) return;
      qz.index += 1;
      qz.pickedIdx = null;
      const r = document.getElementById('appRoot');
      if (r) this.renderQuizPlay(r);
    }, isCorrect ? 950 : 1600);
  }
};
