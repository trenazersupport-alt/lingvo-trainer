/* === ЯДРО ОБЛАЧНОЙ БАЗЫ И АВТОРИЗАЦИИ (firebase.js) === */
(function () {
  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyBfwQFDiKZO2JBtnwn5XltLNne6fTxdwGM",
    authDomain: "lingvo-trainer-d5aab.firebaseapp.com",
    projectId: "lingvo-trainer-d5aab",
    storageBucket: "lingvo-trainer-d5aab.firebasestorage.app",
    messagingSenderId: "42810725807",
    appId: "1:42810725807:web:5c4c47d378292ad7d00b5a"
  };

  const ADMIN_EMAIL = "trenazer.support@gmail.com";

  window.AppState = window.AppState || {
    user: null,
    profile: null,
    isAdmin: false,
    selectedLang: null
  };

  window.getRankByXP = function (xp) {
    const val = Number(xp) || 0;
    if (val >= 7500) return { title: "Мастер языков", next: null };
    if (val >= 2500) return { title: "Практик", next: 7500 };
    if (val >= 500) return { title: "Исследователь", next: 2500 };
    return { title: "Новичок", next: 500 };
  };

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

   async function initCloud() {
    const proto = "https:/" + "/";
    const host = "www.gstatic" + ".com";
    const path = "/firebasejs" + "/10.12.2/";
    const base = proto + host + path;

    await loadScript(base + "firebase-app-compat.js");
    await loadScript(base + "firebase-auth-compat.js");
    await loadScript(base + "firebase-firestore-compat.js");

    if (!firebase.apps.length) {
      firebase.initializeApp(FIREBASE_CONFIG);
    }
    const auth = firebase.auth();
    const db = firebase.firestore();
    window.fbDb = db;

    window.CloudAuth = {
    async ensureUserProfile(user) {
      const email = (user.email || "").toLowerCase();
      const isAdmin = email === ADMIN_EMAIL;
      const ref = db.collection("users").doc(user.uid);
      const snap = await ref.get();

      if (!snap.exists) {
        const baseNick = isAdmin ? "Администратор" : email.split("@").at(0);
        const newProfile = {
          uid: user.uid,
          email: email,
          isAdmin: isAdmin,
          nick: baseNick,
          handle: "@" + (isAdmin ? "admin_lingvo" : baseNick.toLowerCase().replace(/[^a-z0-9_]/g, "") || "user"),
          status: isAdmin ? "Администрация Lingvo Trainer" : "Изучаю языки на Lingvo Trainer",
          xp: 0,
          streakDays: 1,
          learnedCount: 0,
          learnedIds: [],
          friends: [],
          privacy: { showBirthday: true, showCity: true, allowComments: true, showLearned: true },
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        };
            await ref.set(newProfile);
      await this.syncPublicProfile(user.uid, newProfile);
      return newProfile;
    }
    const data = snap.data();
    data.isAdmin = isAdmin;
    await this.syncPublicProfile(user.uid, data);
    return data;
  },

  async saveImageToStorage(uid, dataUrl, type) {
    try {
      const storageKey = `lingvo_${type}_${uid}`;
      localStorage.setItem(storageKey, dataUrl);
      
      const storageData = {
        uid: uid,
        type: type,
        dataUrl: dataUrl,
        timestamp: Date.now()
      };
      localStorage.setItem(`lingvo_${type}_meta_${uid}`, JSON.stringify(storageData));
    } catch (error) {
      console.warn('Failed to save image data to localStorage:', error);
    }
  },

  async loadImageFromStorage(uid, type) {
    try {
      const storageKey = `lingvo_${type}_${uid}`;
      const dataUrl = localStorage.getItem(storageKey);
      
      if (dataUrl) {
        const metaKey = `lingvo_${type}_meta_${uid}`;
        const meta = localStorage.getItem(metaKey);
        
        if (meta) {
          const metaData = JSON.parse(meta);
          if (Date.now() - metaData.timestamp < 7 * 24 * 60 * 60 * 1000) {
            return dataUrl;
          }
        }
      }
      return null;
    } catch (error) {
      console.warn('Failed to load image data from localStorage:', error);
      return null;
    }
  },

  async preloadUserImages(uid) {
    if (!uid) return;
    
    try {
      const [avatarData, coverData] = await Promise.all([
        this.loadImageFromStorage(uid, 'avatar'),
        this.loadImageFromStorage(uid, 'cover')
      ]);
      
      if (avatarData && window.AppState && window.AppState.profile) {
        window.AppState.profile.avatarUrl = avatarData;
      }
      
      if (coverData && window.AppState && window.AppState.profile) {
        window.AppState.profile.coverUrl = coverData;
      }
    } catch (error) {
      console.warn('Failed to preload user images:', error);
    }
  },

  async syncPublicProfile(uid, data) {
    if (!uid || !data) return;
    const basePts = Number(data.ratingPoints || 0);
    const xpPts = Number(data.xp || 0);
    const totalScore = basePts > 0 ? basePts : Math.floor(xpPts / 10);
    await db.collection("publicProfiles").doc(uid).set({
      uid,
      nick: data.nick || data.nickname || "Ученик",
      handle: data.handle || "",
      status: data.status || "",
      avatarUrl: data.avatarUrl || data.avatar || "",
      xp: xpPts,
      ratingPoints: basePts,
      weekScore: Number(data.weeklyRating || totalScore),
      monthScore: Number(data.monthlyRating || totalScore),
      learnedCount: Number(data.learnedCount || (data.learnedIds || []).length || 0),
      grammarCount: Number(data.grammarCount || (data.completedGrammar || []).length || 0),
      selectedLang: data.selectedLang || ""
    }, { merge: true }).catch(() => {});
  },

       async signUp() {
      const email = document.getElementById("authEmailInp").value.trim().toLowerCase();
      const pass = document.getElementById("authPassInp").value.trim();
      const msg = document.getElementById("authErrorBox");
      msg.textContent = "";
      msg.style.color = "#f87171";

      if (!email || !email.includes("@") || pass.length < 6) {
        msg.textContent = "Введите корректный Email и пароль (минимум 6 символов).";
        return;
      }
      try {
        const cred = await auth.createUserWithEmailAndPassword(email, pass);
        if (cred.user && email !== ADMIN_EMAIL) {
          await cred.user.sendEmailVerification();
          await auth.signOut();
          msg.style.color = "#34d399";
          msg.innerHTML = `✅ Письмо со ссылкой подтверждения отправлено на <b>${email}</b>. Перейдите по ссылке в письме и нажмите «Войти».`;
          return;
        }
        AuthUI.close();
      } catch (err) {
        msg.style.color = "#f87171";
        msg.textContent = err.code === "auth/email-already-in-use"
          ? "Этот Email уже зарегистрирован. Нажмите «Войти»."
          : err.message;
      }
    },

    async signIn() {
      const email = document.getElementById("authEmailInp").value.trim().toLowerCase();
      const pass = document.getElementById("authPassInp").value.trim();
      const msg = document.getElementById("authErrorBox");
      msg.textContent = "";
      msg.style.color = "#f87171";

      if (!email || !pass) {
        msg.textContent = "Введите Email и пароль.";
        return;
      }
      try {
        const cred = await auth.signInWithEmailAndPassword(email, pass);
        if (cred.user && !cred.user.emailVerified && email !== ADMIN_EMAIL) {
          window._pendingVerifyUser = cred.user;
          await auth.signOut();
          msg.style.color = "#fbbf24";
          msg.innerHTML = `⚠️ Почта <b>${email}</b> ещё не подтверждена. Перейдите по ссылке из письма (проверьте «Спам»).<br><button type="button" onclick="CloudAuth.resendVerification()" style="margin-top:6px; background:none; border:none; color:#38bdf8; text-decoration:underline; cursor:pointer; font-size:0.8rem; font-weight:700;">Отправить письмо повторно</button>`;
          return;
        }
        AuthUI.close();
      } catch (err) {
        msg.style.color = "#f87171";
        msg.textContent = "Неверный Email или пароль (или аккаунт ещё не создан).";
      }
    },

    async resendVerification() {
      const msg = document.getElementById("authErrorBox");
      const u = window._pendingVerifyUser;
      if (!u) {
        if (msg) msg.textContent = "Сначала введите Email и пароль и нажмите «Войти».";
        return;
      }
      try {
        await u.sendEmailVerification();
        if (msg) {
          msg.style.color = "#34d399";
          msg.textContent = "✅ Новое письмо отправлено на " + (u.email || "вашу почту") + "!";
        }
      } catch (err) {
        if (msg) {
          msg.style.color = "#f87171";
          msg.textContent = "Слишком много запросов. Попробуйте через пару минут.";
        }
      }
    },

      async resetPassword() {
        const email = document.getElementById("resetEmailInp").value.trim().toLowerCase();
        const msg = document.getElementById("resetMsgBox");
        if (!email || !email.includes("@")) {
          msg.style.color = "#f87171";
          msg.textContent = "Введите ваш Email.";
          return;
        }
        try {
          await auth.sendPasswordResetEmail(email);
          msg.style.color = "#22c55e";
          msg.textContent = "Письмо со ссылкой для сброса пароля отправлено на " + email;
        } catch (err) {
          msg.style.color = "#f87171";
          msg.textContent = err.message;
        }
      },

      async signOut() {
        await auth.signOut();
        if (window.Router) Router.go("home");
      },

       async addXP(points) {
    if (!AppState.user) return;
    const inc = firebase.firestore.FieldValue.increment(points);
    await db.collection("users").doc(AppState.user.uid).update({ xp: inc });
    await db.collection("publicProfiles").doc(AppState.user.uid).set({ xp: inc }, { merge: true }).catch(() => {});
    if (AppState.profile) AppState.profile.xp = (AppState.profile.xp || 0) + points;
      },

      async checkDailyBonus() {
        if (!AppState.user) return false;
        
        const today = new Date().toDateString();
        
        try {
          const userRef = db.collection("users").doc(AppState.user.uid);
          const userDoc = await userRef.get();
          
          if (userDoc.exists && userDoc.data().dailyBonus) {
            const bonusData = userDoc.data().dailyBonus;
            return bonusData.date === today;
          }
          
          return false;
        } catch (error) {
          console.error("Error checking daily bonus:", error);
          return false;
        }
      },

      async claimDailyBonus() {
        if (!AppState.user) return false;
        
        const today = new Date().toDateString();
        
        try {
          const userRef = db.collection("users").doc(AppState.user.uid);
          await userRef.update({
            dailyBonus: {
              date: today,
              claimedAt: firebase.firestore.FieldValue.serverTimestamp(),
              xp: 25
            }
          });
          
          return true;
        } catch (error) {
          console.error("Error claiming daily bonus:", error);
          return false;
        }
      },

      async getDailyBonusProgress() {
        if (!AppState.user) return { claimed: [], currentDay: 1 };
        
        try {
          const userRef = db.collection("users").doc(AppState.user.uid);
          const userDoc = await userRef.get();
          
          const claimed = [];
          let currentDay = 1;
          
          if (userDoc.exists && userDoc.data().dailyBonus) {
            const bonuses = userDoc.data().dailyBonus || {};
            
            for (let i = 1; i <= 7; i++) {
              const dayKey = `day_${i}`;
              if (bonuses[dayKey]) {
                claimed.push(i);
              }
            }
            
            const today = new Date();
            const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
            const daysSinceStart = Math.floor((new Date() - startOfWeek) / (1000 * 60 * 60 * 24));
            currentDay = Math.min(daysSinceStart + 1, 7);
          }
          
          return { claimed, currentDay };
        } catch (error) {
          console.error("Error getting daily bonus progress:", error);
          return { claimed: [], currentDay: 1 };
        }
      }
    };

    auth.onAuthStateChanged(async function (user) {
      const btn = document.getElementById("topAccountBtn");
      const lbl = document.getElementById("topAccountLabel");
      const arrow = document.getElementById("topAccountArrow");

         if (user) {
      const isAdmin = (user.email || "").toLowerCase() === ADMIN_EMAIL;
      if (!user.emailVerified && !isAdmin) {
        await auth.signOut();
        return;
      }
      AppState.user = user;
      AppState.isAdmin = isAdmin;
      AppState.profile = await CloudAuth.ensureUserProfile(user);

      await CloudAuth.preloadUserImages(user.uid);
        
        await CloudAuth.preloadUserImages(user.uid);
        
        const pingOnline = () => db.collection("users").doc(user.uid).update({ lastSeenMs: Date.now() }).catch(() => {});
        pingOnline();
        if (!window._ltOnlineTimer) {
          window._ltOnlineTimer = setInterval(pingOnline, 120000);
        }

        if (btn) btn.classList.add("is-auth");
        if (lbl) lbl.textContent = AppState.profile.nick;
        if (arrow) arrow.style.display = "inline";
      } else {
        AppState.user = null;
        AppState.profile = null;
        AppState.isAdmin = false;

        if (btn) btn.classList.remove("is-auth");
        if (lbl) lbl.textContent = "Аккаунт";
        if (arrow) arrow.style.display = "none";
      }
      if (typeof Router !== "undefined") Router.renderCurrent();
    });
  }

  initCloud().catch(function (e) {
    console.error("Ошибка загрузки Firebase:", e);
  });
})();

