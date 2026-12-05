// Конфиг твоего проекта Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBXezJkxCdAiTV0Xtuz-ve2xt03VnPSZC4",
  authDomain: "goldbox-4fc29.firebaseapp.com",
  projectId: "goldbox-4fc29",
  storageBucket: "goldbox-4fc29.firebasestorage.app",
  messagingSenderId: "68321210497",
  appId: "1:68321210497:web:68cc8f049ff02f12f2dd80"
};

// Инициализация Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// Элементы страницы
const loginBtn = document.getElementById('login-btn');
const registerBtn = document.getElementById('register-btn');
const logoutBtn = document.getElementById('logout-btn');
const authButtons = document.getElementById('auth-buttons'); // <-- теперь есть!
const userInfo = document.getElementById('user-info');
const userBalance = document.getElementById('user-balance');
const casesList = document.getElementById('cases-list');
const welcomeBlock = document.querySelector('.welcome-block');

const authModal = document.getElementById('auth-modal');
const modalTitle = document.getElementById('modal-title');
const authEmail = document.getElementById('auth-email');
const authPassword = document.getElementById('auth-password');
const authSubmit = document.getElementById('auth-submit');
const authError = document.getElementById('auth-error');
const closeModal = document.querySelector('.close-modal');

let isLoginMode = true;
let currentUser = null;
let currentBalance = 0;

// Тестовые кейсы
const cases = [
  { id: 1, name: "Обычный кейс", price: 50, color: "#4a90e2" },
  { id: 2, name: "Золотой кейс", price: 150, color: "#f5a623" },
  { id: 3, name: "Премиум кейс", price: 300, color: "#9b59b6" },
  { id: 4, name: "Легендарный кейс", price: 500, color: "#e74c3c" }
];

function renderCases() {
  if (!casesList) return;
  casesList.innerHTML = '';
  cases.forEach(caseItem => {
    const card = document.createElement('div');
    card.className = 'case-card';
    card.innerHTML = `
      <div class="case-image" style="background: ${caseItem.color}"></div>
      <div class="case-name">${caseItem.name}</div>
      <div class="case-price">${caseItem.price} G</div>
      <button class="btn btn-primary open-case-btn" data-id="${caseItem.id}">Открыть</button>
    `;
    casesList.appendChild(card);
  });
}

// Модалка входа / регистрации
if (loginBtn) loginBtn.addEventListener('click', () => {
  isLoginMode = true;
  modalTitle.textContent = 'Вход';
  authSubmit.textContent = 'Войти';
  authError.textContent = '';
  authModal.style.display = 'flex';
});

if (registerBtn) registerBtn.addEventListener('click', () => {
  isLoginMode = false;
  modalTitle.textContent = 'Регистрация';
  authSubmit.textContent = 'Зарегистрироваться';
  authError.textContent = '';
  authModal.style.display = 'flex';
});

document.getElementById('register-big-btn')?.addEventListener('click', () => {
  isLoginMode = false;
  modalTitle.textContent = 'Регистрация';
  authSubmit.textContent = 'Зарегистрироваться';
  authError.textContent = '';
  authModal.style.display = 'flex';
});

if (closeModal) closeModal.addEventListener('click', () => {
  authModal.style.display = 'none';
});

if (authModal) authModal.addEventListener('click', (e) => {
  if (e.target === authModal) {
    authModal.style.display = 'none';
  }
});

// Регистрация и Вход
if (authSubmit) authSubmit.addEventListener('click', async () => {
  const email = authEmail.value.trim();
  const password = authPassword.value.trim();

  if (!email || !password) {
    authError.textContent = 'Заполни все поля';
    return;
  }

  authError.textContent = '';
  authSubmit.disabled = true;
  authSubmit.textContent = 'Загрузка...';

  try {
    if (isLoginMode) {
      await auth.signInWithEmailAndPassword(email, password);
    } else {
      const userCredential = await auth.createUserWithEmailAndPassword(email, password);
      await db.collection('users').doc(userCredential.user.uid).set({
        email: email,
        balance: 0,
        inventory: [],
        createdAt: new Date()
      });
    }

    authModal.style.display = 'none';
    authEmail.value = '';
    authPassword.value = '';

    await updateUIForAuthState(auth.currentUser);
    window.location.href = 'index.html';

  } catch (error) {
    console.error(error);
    if (error.code === 'auth/email-already-in-use') {
      authError.textContent = 'Такой email уже зарегистрирован';
    } else if (error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
      authError.textContent = 'Неверный email или пароль';
    } else if (error.code === 'auth/weak-password') {
      authError.textContent = 'Пароль должен быть минимум 6 символов';
    } else {
      authError.textContent = 'Ошибка: ' + error.message;
    }
  } finally {
    if (authSubmit) {
      authSubmit.disabled = false;
      authSubmit.textContent = isLoginMode ? 'Войти' : 'Зарегистрироваться';
    }
  }
});

// Выход
if (logoutBtn) logoutBtn.addEventListener('click', () => {
  auth.signOut();
});

// Обновление UI под статус входа
async function updateUIForAuthState(user) {
  if (user) {
    currentUser = user;
    document.body.classList.add('logged-in');
    if (authButtons) authButtons.style.display = 'none';
    if (userInfo) userInfo.style.display = 'flex';

    try {
      const userDoc = await db.collection('users').doc(user.uid).get();
      if (userDoc.exists) {
        const data = userDoc.data();
        currentBalance = data.balance || 0;
        if (userBalance) userBalance.textContent = `Баланс: ${currentBalance} G`;
      } else {
        await db.collection('users').doc(user.uid).set({
          email: user.email,
          balance: 0,
          inventory: [],
          createdAt: new Date()
        });
        currentBalance = 0;
        if (userBalance) userBalance.textContent = 'Баланс: 0 G';
      }
    } catch (err) {
      console.error(err);
      if (userBalance) userBalance.textContent = 'Баланс: —';
    }

    renderCases();

  } else {
    currentUser = null;
    document.body.classList.remove('logged-in');
    if (authButtons) authButtons.style.display = 'flex';
    if (userInfo) userInfo.style.display = 'none';
    if (casesList) casesList.innerHTML = '';
  }
}

// Отслеживание входа/выхода
auth.onAuthStateChanged((user) => {
  updateUIForAuthState(user);
});
