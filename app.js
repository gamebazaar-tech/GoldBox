/* ============================================================
   FIREBASE КОНФИГ — ваш проект goldbox-6e53b.
   Осталось вставить apiKey и appId:
   Консоль Firebase -> Настройки проекта -> Общие ->
   Ваши приложения -> Web-app -> firebaseConfig
============================================================ */
const firebaseConfig = {
  apiKey: "ВСТАВЬТЕ_СВОЙ_API_KEY",
  authDomain: "goldbox-6e53b.firebaseapp.com",
  databaseURL: "https://goldbox-6e53b-default-rtdb.firebaseio.com",
  projectId: "goldbox-6e53b",
  storageBucket: "goldbox-6e53b.appspot.com",
  messagingSenderId: "000000000000",
  appId: "ВСТАВЬТЕ_СВОЙ_APP_ID"
};

const configNotSet = Object.values(firebaseConfig).some(v => /ВСТАВЬТЕ|вставьте/.test(v));
if (configNotSet) {
  console.warn("Firebase не настроен: вставьте apiKey и appId в начало app.js.");
} else {
  firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth ? firebase.auth() : null;
const db   = (!configNotSet && firebase.database) ? firebase.database() : null;

/* ===== МОДАЛКИ ===== */
const registerModal = document.getElementById('register-modal');
const loginModal = document.getElementById('login-modal');

function openModal(m) { m.classList.add('show'); }
function closeModal(m) { m.classList.remove('show'); }

document.getElementById('open-register').addEventListener('click', e => {
  e.preventDefault();
  closeModal(loginModal);
  openModal(registerModal);
});
document.getElementById('open-login').addEventListener('click', e => {
  e.preventDefault();
  closeModal(registerModal);
  openModal(loginModal);
});
document.querySelectorAll('.close-modal').forEach(btn =>
  btn.addEventListener('click', () => closeModal(btn.closest('.modal')))
);
window.addEventListener('click', e => {
  if (e.target.classList.contains('modal')) closeModal(e.target);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(registerModal); closeModal(loginModal); }
});

/* ===== ОШИБКИ НА РУССКОМ ===== */
function authErrorText(err) {
  switch (err.code) {
    case 'auth/email-already-in-use':    return 'Этот e-mail уже зарегистрирован. Попробуйте войти.';
    case 'auth/invalid-email':           return 'Некорректный e-mail.';
    case 'auth/weak-password':           return 'Пароль слишком короткий — минимум 6 символов.';
    case 'auth/missing-password':        return 'Введите пароль.';
    case 'auth/invalid-credential':      return 'Неверный e-mail или пароль.';
    case 'auth/user-not-found':          return 'Пользователь не найден.';
    case 'auth/wrong-password':          return 'Неверный пароль.';
    case 'auth/too-many-requests':       return 'Слишком много попыток. Подождите минуту.';
    case 'auth/network-request-failed':  return 'Нет связи с сервером. Проверьте интернет.';
    case 'auth/operation-not-allowed':   return 'Вход по e-mail не включён в настройках Firebase.';
    case 'auth/unauthorized-domain':     return 'Домен сайта не добавлен в Firebase: Authentication -> Settings -> Authorized domains.';
    default: return 'Ошибка: ' + (err.message || err.code);
  }
}

/* ===== РЕГИСТРАЦИЯ ===== */
const registerForm = document.getElementById('register-form');
registerForm.addEventListener('submit', e => {
  e.preventDefault();
  const errEl = document.getElementById('reg-error');
  errEl.textContent = '';

  const email = document.getElementById('reg-email').value.trim();
  const pass  = document.getElementById('reg-password').value;
  const pass2 = document.getElementById('reg-password2').value;

  if (pass !== pass2) { errEl.textContent = 'Пароли не совпадают.'; return; }
  if (!auth) { errEl.textContent = 'Firebase не настроен — вставьте apiKey и appId в app.js.'; return; }

  auth.createUserWithEmailAndPassword(email, pass)
    .then(cred => {
      // Профиль игрока в базе данных: users/<uid>
      if (db) {
        return db.ref('users/' + cred.user.uid).set({
          email: email,
          createdAt: new Date().toISOString(),
          balance: 0
        });
      }
    })
    .then(() => {
      closeModal(registerModal);
      registerForm.reset();
    })
    .catch(err => { errEl.textContent = authErrorText(err); });
});

/* ===== ВХОД ===== */
const loginForm = document.getElementById('login-form');
loginForm.addEventListener('submit', e => {
  e.preventDefault();
  const errEl = document.getElementById('login-error');
  errEl.textContent = '';

  if (!auth) { errEl.textContent = 'Firebase не настроен — вставьте apiKey и appId в app.js.'; return; }

  const email = document.getElementById('login-email').value.trim();
  const pass  = document.getElementById('login-password').value;

  auth.signInWithEmailAndPassword(email, pass)
    .then(() => {
      closeModal(loginModal);
      loginForm.reset();
    })
    .catch(err => { errEl.textContent = authErrorText(err); });
});

/* ===== СОСТОЯНИЕ ПОЛЬЗОВАТЕЛЯ ===== */
const userChip  = document.getElementById('user-chip');
const logoutBtn = document.getElementById('logout-btn');
const openLoginBtn    = document.getElementById('open-login');
const openRegisterBtn = document.getElementById('open-register');

function updateAuthUI(user) {
  if (user) {
    userChip.textContent = user.email;
    userChip.style.display = '';
    logoutBtn.style.display = '';
    openLoginBtn.style.display = 'none';
    openRegisterBtn.style.display = 'none';
    closeModal(registerModal);
    closeModal(loginModal);
  } else {
    userChip.style.display = 'none';
    logoutBtn.style.display = 'none';
    openLoginBtn.style.display = '';
    openRegisterBtn.style.display = '';
  }
}

if (auth) {
  auth.onAuthStateChanged(updateAuthUI);
} else {
  updateAuthUI(null);
}

logoutBtn.addEventListener('click', e => {
  e.preventDefault();
  if (auth) auth.signOut();
});

document.getElementById('participate-btn').addEventListener('click', () => {
  if (auth && auth.currentUser) {
    // Читаем баланс из базы — проверка, что связь с БД работает
    if (db) {
      db.ref('users/' + auth.currentUser.uid + '/balance').once('value')
        .then(snap => alert('Вы в игре! Ваш баланс: ' + (snap.val() ?? 0) + '. Скоро здесь появятся розыгрыши.'))
        .catch(() => alert('Вы в игре! Скоро здесь появятся розыгрыши.'));
    } else {
      alert('Вы в игре! Скоро здесь появятся розыгрыши.');
    }
  } else {
    openModal(loginModal);
  }
});

/* ============================================================
   КОСМИЧЕСКИЙ ФОН
============================================================ */

/* Звёзды */
const starsBg = document.getElementById('stars-bg');
const STARS_COUNT = 180;
for (let i = 0; i < STARS_COUNT; i++) {
  const star = document.createElement('span');
  star.className = 'star' + (Math.random() < 0.2 ? ' star-bright' : '');
  const size = 1 + Math.random() * 2;
  star.style.width = size + 'px';
  star.style.height = size + 'px';
  star.style.left = Math.random() * 100 + '%';
  star.style.top = Math.random() * 100 + '%';
  star.style.setProperty('--twinkle-duration', (2 + Math.random() * 4) + 's');
  star.style.setProperty('--twinkle-delay', Math.random() * 5 + 's');
  starsBg.appendChild(star);
}

/* Гирлянда вокруг логотипа: провод + лампочки */
const garland = document.getElementById('garland');
const BULB_COLORS = ['#ff4d4d', '#ffd24d', '#4dff88', '#4dc3ff', '#b84dff', '#ff8a4d', '#ff4da6'];
const bulbCount = 14;
for (let i = 0; i < bulbCount; i++) {
  const bulb = document.createElement('span');
  bulb.className = 'garland-bulb';
  const t = i / (bulbCount - 1);
  // Волнистый провод: лампочки сидят на синусоиде
  const x = 4 + t * 92;
  const y = 4 + Math.sin(t * Math.PI * 3) * 8 + 8;
  bulb.style.left = x + '%';
  bulb.style.top = y + 'px';
  bulb.style.background = BULB_COLORS[i % BULB_COLORS.length];
  bulb.style.setProperty('--bulb-color', BULB_COLORS[i % BULB_COLORS.length]);
  bulb.style.setProperty('--bulb-delay', (Math.random() * 2).toFixed(2) + 's');
  bulb.style.setProperty('--bulb-duration', (1.2 + Math.random() * 1.4).toFixed(2) + 's');
  garland.appendChild(bulb);
}

/* Космические аппараты */
function spawnSpacecraft() {
  const sc = document.createElement('div');
  sc.className = 'spacecraft';
  const scale = 0.5 + Math.random() * 0.8;              // «удалённость»
  const duration = 18 + Math.random() * 20;             // время полёта
  sc.style.top = Math.random() * 70 + '%';
  sc.style.transform = `scale(${scale})`;
  sc.style.animationDuration = duration + 's';
  starsBg.appendChild(sc);
  setTimeout(() => sc.remove(), duration * 1000 + 2000);
}
spawnSpacecraft();
setTimeout(spawnSpacecraft, 3000);
setInterval(() => Math.random() < 0.5 && spawnSpacecraft(), 4000);
