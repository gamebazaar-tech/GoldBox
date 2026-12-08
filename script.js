// ============================================================
// Gold Box — общая логика сайта
// Аккаунты, сессия, баланс, данные кейсов, меню, пополнение
// ============================================================

var USERS_KEY = 'gb_users';
var SESSION_KEY = 'gb_session';

// ---------- Хранилище ----------
function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getCurrentUser() {
  var sessionId = localStorage.getItem(SESSION_KEY);
  return getUsers().find(function (u) { return u.id === sessionId; }) || null;
}

function updateUser(user) {
  var users = getUsers();
  var i = users.findIndex(function (u) { return u.id === user.id; });
  if (i !== -1) {
    users[i] = user;
    saveUsers(users);
  }
}

function refreshBalanceOnPage(user) {
  if (!user) return;
  var els = document.querySelectorAll('#balance-value, #profile-balance-value');
  els.forEach(function (el) { el.textContent = user.balance; });
}

function logout() {
  localStorage.removeItem(SESSION_KEY);
  window.location.href = 'index.html';
}

// ---------- Редкости ----------
var RARITY = {
  common:    { name: 'Обычный',      color: '#9aa0a6' },
  rare:      { name: 'Редкий',       color: '#4fc3f7' },
  epic:      { name: 'Эпический',    color: '#ab47ff' },
  legendary: { name: 'Легендарный',  color: '#ffb300' },
  mythic:    { name: 'Мифический',   color: '#ff4d6d' }
};

// ---------- Картинка предмета: PNG из папки img, запасной вариант — эмодзи ----------
function itemVisual(item) {
  if (item.img) {
    return '<div class="item-icon item-icon-img">' +
             '<span class="item-emoji">' + item.icon + '</span>' +
             '<img src="' + item.img + '" alt="" ' +
             'onerror="this.remove()">' +
           '</div>';
  }
  return '<div class="item-icon">' + item.icon + '</div>';
}

// ---------- Кейсы ----------
var CASES = [
  {
    id: 'sharp', name: 'Sharp', icon: '🗡️', price: 150,
    color: '#7c5cff', glow: 'rgba(124,92,255,0.45)',
    items: [
      { name: 'Glock | Мороз',       icon: '🧊', rarity: 'common',    chance: 23, img: 'img/glock-moroz.png' },
      { name: 'USP | Гранит',        icon: '🔫', rarity: 'common',    chance: 18, img: 'img/usp-granit.png' },
      { name: 'P90 | Стужа',         icon: '❄️', rarity: 'common',    chance: 12, img: 'img/p90-stuzha.png' },
      { name: 'UMP | Слякоть',       icon: '💧', rarity: 'rare',      chance: 14, img: 'img/ump-slyakot.png' },
      { name: 'AKR | Осколки',       icon: '🔨', rarity: 'rare',      chance: 12, img: 'img/akr-oskolki.png' },
      { name: 'M4 | Иней',           icon: '❄️', rarity: 'epic',      chance: 9,  img: 'img/m4-iney.png' },
      { name: 'MP7 | Гранит',        icon: '🪨', rarity: 'epic',      chance: 5,  img: 'img/mp7-granit.png' },
      { name: 'AWM | Феникс',        icon: '🔥', rarity: 'legendary', chance: 5,  img: 'img/awm-feniks.png' },
      { name: 'Керамбит | Аврора',   icon: '💎', rarity: 'mythic',    chance: 2,  img: 'img/kerambit-avrora.png' }
    ]
  },
  {
    id: 'scorpion', name: 'Scorpion', icon: '🦂', price: 150,
    color: '#d9a441', glow: 'rgba(217,164,65,0.45)',
    items: [
      { name: 'Glock | Песок',       icon: '🏜️', rarity: 'common',    chance: 25, img: 'img/glock-pesok.png' },
      { name: 'P90 | Жало',          icon: '🐝', rarity: 'common',    chance: 18, img: 'img/p90-zhalo.png' },
      { name: 'Glock | Ржавый',      icon: '🟤', rarity: 'common',    chance: 12, img: 'img/glock-rzhaviy.png' },
      { name: 'UMP | Укус',          icon: '🦂', rarity: 'rare',      chance: 14, img: 'img/ump-ukus.png' },
      { name: 'USP | Кобра',         icon: '🐍', rarity: 'rare',      chance: 10, img: 'img/usp-kobra.png' },
      { name: 'AKR | Пустыня',       icon: '🏜️', rarity: 'epic',     chance: 9,  img: 'img/akr-pustynya.png' },
      { name: 'M4 | Скорпион',       icon: '🦂', rarity: 'epic',      chance: 5,  img: 'img/m4-skorpio.png' },
      { name: 'AWM | Скорпион',      icon: '🦂', rarity: 'legendary', chance: 5,  img: 'img/awm-skorpio.png' },
      { name: 'Тирант | Клык',       icon: '💎', rarity: 'mythic',    chance: 2,  img: 'img/tirant-klyk.png' }
    ]
  },
  {
    id: 'revenge', name: 'Revenge', icon: '🔥', price: 190,
    color: '#ff4d4d', glow: 'rgba(255,77,77,0.45)',
    items: [
      { name: 'Glock | Ярость',      icon: '💢', rarity: 'common',    chance: 25, img: 'img/glock-yarost.png' },
      { name: 'USP | Расплата',      icon: '🔥', rarity: 'common',    chance: 18, img: 'img/usp-rasplata.png' },
      { name: 'Glock | Гнев',        icon: '😤', rarity: 'common',    chance: 12, img: 'img/glock-gnev.png' },
      { name: 'AKR | Месть',         icon: '⚔️', rarity: 'rare',     chance: 14, img: 'img/akr-mest.png' },
      { name: 'USP | Кровь',         icon: '🩸', rarity: 'rare',      chance: 9,  img: 'img/usp-krov.png' },
      { name: 'M4 | Возмездие',      icon: '💥', rarity: 'epic',      chance: 10, img: 'img/m4-vozmezdie.png' },
      { name: 'P90 | Вспышка',       icon: '⚡', rarity: 'epic',      chance: 5,  img: 'img/p90-vspyshka.png' },
      { name: 'AWM | Вендетта',      icon: '🎯', rarity: 'legendary', chance: 5,  img: 'img/awm-vendetta.png' },
      { name: 'Керамбит | Кровь',    icon: '💎', rarity: 'mythic',    chance: 2,  img: 'img/kerambit-krov.png' }
    ]
  },
  {
    id: 'empire', name: 'Empire', icon: '👑', price: 240,
    color: '#ffb300', glow: 'rgba(255,179,0,0.45)',
    items: [
      { name: 'Glock | Империал',    icon: '👑', rarity: 'common',    chance: 24, img: 'img/glock-imperial.png' },
      { name: 'USP | Трон',          icon: '🏰', rarity: 'common',    chance: 18, img: 'img/usp-tron.png' },
      { name: 'Glock | Герб',        icon: '🛡️', rarity: 'common',   chance: 11, img: 'img/glock-gerb.png' },
      { name: 'AKR | Корона',        icon: '👑', rarity: 'rare',      chance: 14, img: 'img/akr-korona.png' },
      { name: 'USP | Реликвия',      icon: '🏺', rarity: 'rare',      chance: 9,  img: 'img/usp-relikviya.png' },
      { name: 'M4 | Империя',        icon: '🛡️', rarity: 'epic',     chance: 12, img: 'img/m4-imperia.png' },
      { name: 'P90 | Скипетр',       icon: '🪄', rarity: 'epic',      chance: 5,  img: 'img/p90-skipt.png' },
      { name: 'AWM | Император',     icon: '🏆', rarity: 'legendary', chance: 5,  img: 'img/awm-imperator.png' },
      { name: 'Керамбит | Скипетр',  icon: '💎', rarity: 'mythic',    chance: 2,  img: 'img/kerambit-skipt.png' }
    ]
  },
  {
    id: 'rival', name: 'Rival', icon: '❄️', price: 330,
    color: '#4fc3f7', glow: 'rgba(79,195,247,0.45)',
    items: [
      { name: 'Glock | Соперник',    icon: '❄️', rarity: 'common',    chance: 25, img: 'img/glock-sopernik.png' },
      { name: 'USP | Вьюга',         icon: '🌨️', rarity: 'common',   chance: 17, img: 'img/usp-vyuga.png' },
      { name: 'P90 | Айс',           icon: '🧊', rarity: 'common',    chance: 11, img: 'img/p90-ais.png' },
      { name: 'AKR | Ледокол',       icon: '🚢', rarity: 'rare',      chance: 14, img: 'img/akr-ledokol.png' },
      { name: 'UMP | Наст',          icon: '⛄', rarity: 'rare',      chance: 8,  img: 'img/ump-nast.png' },
      { name: 'M4 | Стужа',          icon: '🧊', rarity: 'epic',      chance: 12, img: 'img/m4-stuzha.png' },
      { name: 'MP7 | Сугроб',        icon: '☃️', rarity: 'epic',      chance: 4,  img: 'img/mp7-sugrob.png' },
      { name: 'AWM | Метель',        icon: '❄️', rarity: 'legendary', chance: 7,  img: 'img/awm-metel.png' },
      { name: 'Керамбит | Айсберг',  icon: '💎', rarity: 'mythic',    chance: 2,  img: 'img/kerambit-aisberg.png' }
    ]
  },
  {
    id: 'fable', name: 'Fable', icon: '🐲', price: 400,
    color: '#66bb6a', glow: 'rgba(102,187,106,0.45)',
    items: [
      { name: 'Glock | Легенда',     icon: '📖', rarity: 'common',    chance: 22, img: 'img/glock-legenda.png' },
      { name: 'USP | Дракон',        icon: '🐲', rarity: 'common',    chance: 19, img: 'img/usp-dragon.png' },
      { name: 'Glock | Сказитель',   icon: '📜', rarity: 'common',    chance: 10, img: 'img/glock-skazitel.png' },
      { name: 'AKR | Сказание',      icon: '🗝️', rarity: 'rare',     chance: 14, img: 'img/akr-skazanie.png' },
      { name: 'UMP | Быллина',       icon: '🎶', rarity: 'rare',      chance: 9,  img: 'img/ump-byllina.png' },
      { name: 'M4 | Чешуя',          icon: '🐉', rarity: 'epic',      chance: 12, img: 'img/m4-cheshuya.png' },
      { name: 'P90 | Огнедыш',       icon: '🔥', rarity: 'epic',      chance: 5,  img: 'img/p90-ognedysh.png' },
      { name: 'AWM | Пламя дракона', icon: '🔥', rarity: 'legendary', chance: 7,  img: 'img/awm-plamya.png' },
      { name: 'Керамбит | Драконий глаз', icon: '💎', rarity: 'mythic', chance: 2, img: 'img/kerambit-glaz.png' }
    ]
  }
];

// ---------- Защита страниц ----------
var protectedPages = ['main', 'case', 'profile', 'case-open'];
if (protectedPages.indexOf(document.body.dataset.page) !== -1 && !getCurrentUser()) {
  window.location.href = 'index.html';
}

// Если уже залогинен — со страницы входа отправляем на главную
if (document.body.dataset.page === 'auth' && getCurrentUser()) {
  window.location.href = 'main.html';
}

// ---------- Бургер-меню (работает на всех страницах) ----------
document.addEventListener('DOMContentLoaded', function () {
  var btn = document.getElementById('burger-btn');
  var menu = document.getElementById('dropdown-menu');

  if (btn && menu) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      menu.classList.toggle('active');
    });

    document.addEventListener('click', function (e) {
      if (!menu.contains(e.target) && !btn.contains(e.target)) {
        menu.classList.remove('active');
      }
    });
  }
});

// ---------- Страница входа / регистрации ----------
if (document.body.dataset.page === 'auth') {
  document.addEventListener('DOMContentLoaded', function () {
    var loginForm = document.getElementById('login-form');
    var registerForm = document.getElementById('register-form');

    document.getElementById('show-register').addEventListener('click', function () {
      loginForm.style.display = 'none';
      registerForm.style.display = 'block';
    });

    document.getElementById('show-login').addEventListener('click', function () {
      registerForm.style.display = 'none';
      loginForm.style.display = 'block';
    });

    // Регистрация
    registerForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var nickname = document.getElementById('reg-nickname').value.trim();
      var email = document.getElementById('reg-email').value.trim().toLowerCase();
      var password = document.getElementById('reg-password').value;
      var msg = document.getElementById('register-message');

      if (password.length < 4) {
        msg.textContent = 'Пароль должен быть минимум 4 символа';
        msg.className = 'message error';
        return;
      }

      var users = getUsers();
      if (users.some(function (u) { return u.email === email; })) {
        msg.textContent = 'Аккаунт с такой почтой уже существует';
        msg.className = 'message error';
        return;
      }

      var newUser = {
        id: 'u' + Date.now() + Math.floor(Math.random() * 1000),
        nickname: nickname,
        email: email,
        password: password,
        balance: 850,
        inventory: []
      };

      users.push(newUser);
      saveUsers(users);
      localStorage.setItem(SESSION_KEY, newUser.id);
      window.location.href = 'main.html';
    });

    // Вход
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = document.getElementById('login-email').value.trim().toLowerCase();
      var password = document.getElementById('login-password').value;
      var msg = document.getElementById('login-message');

      var found = getUsers().find(function (u) {
        return u.email === email && u.password === password;
      });

      if (found) {
        localStorage.setItem(SESSION_KEY, found.id);
        window.location.href = 'main.html';
      } else {
        msg.textContent = 'Неверная почта или пароль';
        msg.className = 'message error';
      }
    });
  });
}

// ---------- Страница профиля ----------
if (document.body.dataset.page === 'profile') {
  document.addEventListener('DOMContentLoaded', function () {
    var profileUser = getCurrentUser();
    if (!profileUser) return;

    document.getElementById('user-name-display').textContent = profileUser.nickname;
    document.getElementById('user-email-display').textContent = profileUser.email;
    document.getElementById('new-nickname').value = profileUser.nickname;
    refreshBalanceOnPage(profileUser);

    // Сохранение никнейма
    document.getElementById('btn-save-nick').addEventListener('click', function () {
      var newName = document.getElementById('new-nickname').value.trim();
      var msg = document.getElementById('profile-message');

      if (!newName) {
        msg.textContent = 'Ник не может быть пустым';
        msg.className = 'message error';
        return;
      }

      profileUser.nickname = newName;
      updateUser(profileUser);
      document.getElementById('user-name-display').textContent = newName;
      msg.textContent = 'Никнейм успешно сохранён!';
      msg.className = 'message success';
    });
  });
}

// ---------- Баланс на страницах (кроме входа) ----------
if (document.body.dataset.page !== 'auth') {
  document.addEventListener('DOMContentLoaded', function () {
    refreshBalanceOnPage(getCurrentUser());
  });
}

// ============================================================
// Пополнение баланса: плюсик в шапке + красивое окно GoldBox
// ============================================================

var VK_TOPUP_LINK = 'https://vk.com/tvoy_stranica'; // ← ЗАМЕНИ на ссылку своей страницы ВК

(function initBalanceTopup() {
  var box = document.getElementById('balance-box');
  if (!box) return;

  // Добавляем плюсик в конец цифр
  if (!box.querySelector('.balance-plus')) {
    var plus = document.createElement('span');
    plus.className = 'balance-plus';
    plus.textContent = '+';
    box.appendChild(plus);
  }

  function showTopupModal() {
    // Если окно уже открыто — не создаём второе
    if (document.getElementById('topup-overlay')) return;

    var overlay = document.createElement('div');
    overlay.id = 'topup-overlay';
    overlay.className = 'topup-overlay';

    overlay.innerHTML =
      '<div class="topup-modal">' +
        '<div class="topup-header">' +
          '<div class="topup-logo">GB GoldBox</div>' +
          '<div class="topup-title">Пополнение баланса</div>' +
        '</div>' +
        '<div class="topup-body">' +
          '<div class="topup-icon">🪙</div>' +
          'Сейчас вы перенаправитесь в ВК на страничку <b>Администратора сайта</b> ' +
          'для пополнения своего баланса.<br><br>' +
          'Мы не собираем ваши данные и не распространяем какую-либо другую ' +
          'информацию о вашем игровом балансе.' +
        '</div>' +
        '<div class="topup-actions">' +
          '<button class="topup-btn cancel" id="topup-cancel">Отмена</button>' +
          '<button class="topup-btn confirm" id="topup-continue">Продолжить</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(overlay);

    function close() {
      overlay.remove();
    }

    document.getElementById('topup-cancel').addEventListener('click', close);
    document.getElementById('topup-continue').addEventListener('click', function () {
      close();
      window.open(VK_TOPUP_LINK, '_blank');
    });

    // Клик мимо окна (по затемнению) — тоже закрывает
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });
  }

  box.addEventListener('click', showTopupModal);
})();

// ============================================================
// Меню: категории Основное / Бонусы / Другое
// ============================================================

function initDropdownMenu() {
  var menu = document.getElementById('dropdown-menu');
  if (!menu) return;

  var menuData = [
    {
      title: 'Основное',
      items: [
        { text: 'Помощь', target: '#', icon: '🎧' }
      ]
    },
    {
      title: 'Бонусы',
      items: [
        { text: 'Промокод', target: '#', icon: '🏷️' }
      ]
    },
    {
      title: 'Другое',
      items: [
        { text: 'Верификация', target: '#', icon: '✅' }
      ]
    }
  ];

  var html = '';

  // Профиль сверху
  html += '<a href="profile.html" class="dropdown-item" data-nav="profile.html">' +
          '<span class="item-icon">👤</span><span class="item-text">Профиль</span></a>';
  html += '<div class="menu-divider"></div>';

  // Категории и пункты
  menuData.forEach(function (cat) {
    html += '<div class="menu-category-header">' + cat.title + '</div>';
    cat.items.forEach(function (item) {
      html += '<a href="' + item.target + '" class="dropdown-item" data-nav="' + item.target + '">' +
              '<span class="item-icon">' + item.icon + '</span>' +
              '<span class="item-text">' + item.text + '</span>' +
              '</a>';
    });
    html += '<div class="menu-divider"></div>';
  });

  // Выход снизу
  html += '<a href="#" class="dropdown-item danger" data-nav="logout">' +
          '<span class="item-icon">🚪</span><span class="item-text">Выйти</span></a>';

  menu.innerHTML = html;

  // Все клики внутри меню обрабатываем только здесь
  menu.addEventListener('click', function (e) {
    e.stopPropagation();
    var link = e.target.closest('a');
    if (!link) return;

    e.preventDefault();

    var target = link.getAttribute('data-nav');
    menu.classList.remove('active');

    if (target === 'logout') {
      logout();
      return;
    }
    if (target && target !== '#') {
      window.location.href = target;
    }
  });
}

document.addEventListener('DOMContentLoaded', initDropdownMenu);
