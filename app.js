/* ============================================================
   FIREBASE КОНФИГ — ВСТАВЬТЕ СВОЙ
   Консоль Firebase -> Настройки проекта -> Общие ->
   Ваши приложения -> Web-app -> firebaseConfig
============================================================ */
const firebaseConfig = {
  apiKey: "ВСТАВЬТЕ_СВОЙ_API_KEY",
  authDomain: "вставьте-проект.firebaseapp.com",
  projectId: "вставьте-проект",
  storageBucket: "вставьте-проект.appspot.com",
  messagingSenderId: "000000000000",
  appId: "ВСТАВЬТЕ_СВОЙ_APP_ID"
};

const configNotSet = Object.values(firebaseConfig).some(v => /ВСТАВЬТЕ|вставьте/.test(v));
if (configNotSet) {
  console.warn("Firebase не настроен: вставьте свой firebaseConfig в начало app.js. Кнопки входа/регистрации пока будут работать только с сообщением об ошибке.");
}

if (!configNotSet) {
  firebase.initializeApp(firebaseConfig);
}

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

  auth.createUserWithEmailAndPassword(email, pass)
    .then(() => {
      closeModal(registerModal);
      registerForm.reset();
      // пользователь уже вошёл: дальше сработает onAuthStateChanged
    })
    .catch(err => { errEl.textContent = authErrorText(err); });
});

/* ===== ВХОД ===== */
const loginForm = document.getElementById('login-form');
loginForm.addEventListener('submit', e => {
  e.preventDefault();
  const errEl = document.getElementById('login-error');
  errEl.textContent = '';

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

if (!configNotSet) {
  auth.onAuthStateChanged(updateAuthUI);
} else {
  updateAuthUI(null);
}

logoutBtn.addEventListener('click', e => {
  e.preventDefault();
  if (!configNotSet) auth.signOut();
});

document.getElementById('participate-btn').addEventListener('click', () => {
  if (!configNotSet && auth.currentUser) {
    alert('Вы в игре! Скоро здесь появятся розыгрыши.');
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
  const size = 1 + Math.random() * 2.2;
  star.style.width = size + 'px';
  star.style.height = size + 'px';
  star.style.left = Math.random() * 100 + '%';
  star.style.top = Math.random() * 100 + '%';
  star.style.setProperty('--twinkle-duration', (2 + Math.random() * 4).toFixed(2) + 's');
  star.style.setProperty('--twinkle-delay', (Math.random() * 4).toFixed(2) + 's');
  star.style.opacity = (0.4 + Math.random() * 0.6).toFixed(2);
  starsBg.appendChild(star);
}

/* Космические аппараты */
function spawnSpacecraft() {
  const sc = document.createElement('div');
  sc.className = 'spacecraft';
  const scale = 0.5 + Math.random() * 0.9;      // «удалённость»
  const duration = 14 / scale + Math.random() * 6;
  sc.style.top = Math.random() * 80 + 'vh';
  sc.style.setProperty('--scale', scale.toFixed(2));
  sc.style.animationDuration = duration.toFixed(1) + 's';
  sc.addEventListener('animationend', () => sc.remove());
  document.body.appendChild(sc);

  setTimeout(spawnSpacecraft, 4000 + Math.random() * 5000);
}
setTimeout(spawnSpacecraft, 800);

/* Гирлянда вокруг "GB GoldBox" */
function buildGarland() {
  const wrap = document.querySelector('.logo-wrap');
  const garland = document.getElementById('garland');
  if (!wrap || !garland) return;

  const w = wrap.offsetWidth || 160;
  const h = wrap.offsetHeight || 30;
  const PW = 4, PH = 4;
  const gw = w + PW * 2, gh = h + PH * 2;
  garland.style.left = -PW + 'px';
  garland.style.top = -PH + 'px';
  garland.style.width = gw + 'px';
  garland.style.height = gh + 'px';

  const points = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    points.push([
      PW + t * w,
      PH + h / 2 + Math.sin(t * Math.PI * 2) * (h * 0.45)
    ]);
  }
  const d = 'M ' + points.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L ');

  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', gw);
  svg.setAttribute('height', gh);
  svg.innerHTML =
    '<defs><linearGradient id="wire-grad" x1="0" y1="0" x2="1" y2="0">' +
    '<stop offset="0" stop-color="#c9a24d"/>' +
    '<stop offset="0.5" stop-color="#f5d67a"/>' +
    '<stop offset="1" stop-color="#c9a24d"/>' +
    '</linearGradient></defs>' +
    '<path d="' + d + '" fill="none" stroke="url(#wire-grad)" stroke-width="1.6" stroke-linecap="round"/>';
  garland.appendChild(svg);

  [points[0], points[points.length - 1]].forEach(p => {
    const cap = document.createElement('span');
    cap.className = 'garland-cap';
    cap.style.left = (p[0] - 4) + 'px';
    cap.style.top = (p[1] - 4) + 'px';
    garland.appendChild(cap);
  });

  const colors = ['#ff4d4d', '#ffd24d', '#4da3ff', '#4dff88', '#ff9a3d', '#ff7ad9'];
  const count = 14;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const [x, y] = points[Math.round(t * 48)];
    const bulb = document.createElement('span');
    bulb.className = 'bulb';
    bulb.style.color = colors[i % colors.length];
    bulb.style.left = (x - 4) + 'px';
    bulb.style.top = (y - 3) + 'px';
    bulb.style.setProperty('--dur', (1.4 + (i % 5) * 0.35) + 's');
    bulb.style.animationDelay = (i * 0.22).toFixed(2) + 's';
    garland.appendChild(bulb);
  }
}
window.addEventListener('load', buildGarland);
