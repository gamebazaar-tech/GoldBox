// ============================================================
// Gold Box — логика открытия кейса (рулетка + звук + эффекты)
// Кейс берём из адреса: case-open.html#sharp
// ============================================================

const user = getCurrentUser();

const caseId = (window.location.hash || '').replace('#', '');
const currentCase = CASES.find(function (c) { return c.id === caseId; }) || CASES[0];

const strip = document.getElementById('roulette-strip');
const roulette = document.getElementById('roulette');
const btnOpen = document.getElementById('btn-open');
const modal = document.getElementById('result-modal');

let spinning = false;

document.getElementById('case-title').textContent = currentCase.icon + ' ' + currentCase.name;
refreshBalanceOnPage(user);
updateOpenButton();

// ---------- Звуковой движок (Web Audio API, без файлов) ----------
let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  return audioCtx;
}

function playTone(freq, startAt, duration, type, volume) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ctx.currentTime + startAt);
  gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startAt);
  osc.stop(ctx.currentTime + startAt + duration + 0.05);
}

function playSound(kind) {
  try {
    if (kind === 'open') {
      playTone(220, 0, 0.4, 'sawtooth', 0.06);
      playTone(440, 0.05, 0.35, 'triangle', 0.05);
    }
    if (kind === 'win_common') {
      playTone(440, 0, 0.15, 'sine', 0.15);
    }
    if (kind === 'win_rare') {
      playTone(523, 0, 0.15, 'sine', 0.15);
      playTone(659, 0.12, 0.2, 'sine', 0.15);
    }
    if (kind === 'win_epic') {
      playTone(523, 0, 0.18, 'triangle', 0.16);
      playTone(659, 0.14, 0.18, 'triangle', 0.16);
      playTone(784, 0.28, 0.3, 'triangle', 0.16);
    }
    if (kind === 'win_legendary') {
      playTone(523, 0, 0.2, 'triangle', 0.18);
      playTone(659, 0.18, 0.2, 'triangle', 0.18);
      playTone(784, 0.36, 0.2, 'triangle', 0.18);
      playTone(1047, 0.54, 0.6, 'triangle', 0.2);
      playTone(1319, 0.54, 0.7, 'sine', 0.12);
    }
  } catch (e) {
    // Звук — не критично, если не сработал, играем дальше
  }
}

// ---------- Экранный эффект легендарки ----------
function triggerLegendaryEffect() {
  const overlay = document.createElement('div');
  overlay.className = 'legendary-overlay';
  document.body.appendChild(overlay);

  setTimeout(function () {
    overlay.classList.add('fade-out');
    setTimeout(function () {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    }, 700);
  }, 1800);
}

// ---------- Список предметов с шансами (стиль Bulldrop) ----------
const ITEM_PRICE = {
  common: 35,
  rare: 95,
  epic: 260,
  legendary: 1200,
  mythic: 4500
};

const itemsGrid = document.getElementById('items-grid');
currentCase.items.forEach(function (item) {
  const r = RARITY[item.rarity];
  const parts = item.name.split('|');
  const type = parts[0].trim();
  const skin = parts.length > 1 ? parts[1].trim() : '';

  const card = document.createElement('div');
  card.className = 'item-card';
  card.style.setProperty('--item-color', r.color);

  if (item.rarity === 'mythic') {
    // Мифика — «высокий риск»: предмет скрыт под замком
    card.classList.add('locked');
    card.innerHTML =
      itemVisual(item) +
      '<div class="item-type">' + type + '</div>' +
      '<div class="item-name">' + skin + '</div>' +
      '<div class="item-rarity">' + r.name + '</div>' +
      '<div class="item-price"><span class="g">G</span> ' + ITEM_PRICE[item.rarity] + '</div>' +
      '<div class="item-lock"><span>🔒 Высокий риск</span></div>';
  } else {
    card.innerHTML =
      itemVisual(item) +
      '<div class="item-type">' + type + '</div>' +
      '<div class="item-name">' + skin + '</div>' +
      '<div class="item-rarity">' + r.name + '</div>' +
      '<div class="item-price"><span class="g">G</span> ' + ITEM_PRICE[item.rarity] + '</div>' +
      '<div class="item-chance">Шанс: ' + item.chance + '%</div>';
  }

  itemsGrid.appendChild(card);
});

// ---------- Взвешенный рандом ----------
function rollItem(items) {
  const total = items.reduce(function (sum, i) { return sum + i.chance; }, 0);
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= items[i].chance;
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

// ---------- Построение ленты рулетки ----------
const STRIP_LENGTH = 60;
const WINNER_INDEX = 52;
let wonItem = null;

function buildStrip() {
  strip.innerHTML = '';
  wonItem = rollItem(currentCase.items);

  for (let i = 0; i < STRIP_LENGTH; i++) {
    const item = (i === WINNER_INDEX) ? wonItem : rollItem(currentCase.items);
    const el = document.createElement('div');
    el.className = 'roulette-item';
    el.style.setProperty('--item-color', RARITY[item.rarity].color);
    el.innerHTML =
      itemVisual(item) +
      '<div class="item-name">' + item.name + '</div>';
    strip.appendChild(el);
  }

  strip.style.transition = 'none';
  strip.style.transform = 'translateX(0px)';
}

buildStrip();

// ---------- Кнопка открытия ----------
function updateOpenButton() {
  const fresh = getCurrentUser();
  btnOpen.disabled = fresh.balance < currentCase.price || spinning;
  document.getElementById('case-hint').textContent =
    'Цена открытия: G ' + currentCase.price + '. Ваш баланс: G ' + fresh.balance;
}

btnOpen.addEventListener('click', function () {
  if (spinning) return;
  const fresh = getCurrentUser();
  if (fresh.balance < currentCase.price) return;

  spinning = true;
  fresh.balance -= currentCase.price;
  updateUser(fresh);
  refreshBalanceOnPage(fresh);

  btnOpen.disabled = true;
  playSound('open');
  buildStrip();

  setTimeout(function () {
    const winnerEl = strip.children[WINNER_INDEX];
    const target = winnerEl.offsetLeft - (roulette.clientWidth / 2) + (winnerEl.offsetWidth / 2);
    strip.style.transition = 'transform 5s cubic-bezier(0.12, 0.75, 0.2, 1)';
    strip.style.transform = 'translateX(-' + target + 'px)';
  }, 50);
});

// ---------- Показ результата ----------
strip.addEventListener('transitionend', function () {
  spinning = false;

  if (wonItem.rarity === 'common') playSound('win_common');
  if (wonItem.rarity === 'rare') playSound('win_rare');
  if (wonItem.rarity === 'epic') playSound('win_epic');
  if (wonItem.rarity === 'legendary' || wonItem.rarity === 'mythic') {
    playSound('win_legendary');
    triggerLegendaryEffect();
  }

  document.getElementById('result-rarity').textContent = RARITY[wonItem.rarity].name + '!';
  document.getElementById('result-rarity').style.color = RARITY[wonItem.rarity].color;

  const sellPrice = ITEM_PRICE[wonItem.rarity];

  const resultItem = document.getElementById('result-item');
  resultItem.style.setProperty('--item-color', RARITY[wonItem.rarity].color);
  resultItem.innerHTML =
    itemVisual(wonItem) +
    '<div class="result-name">' + wonItem.name + '</div>' +
    '<div class="result-price">Цена: <span class="g">G</span> ' + sellPrice + '</div>';

  // Превращаем кнопку «Забрать» в кнопку продажи
  const btnSell = document.getElementById('btn-result-close');
  btnSell.textContent = 'ПРОДАТЬ ЗА G ' + sellPrice;
  btnSell.onclick = function () {
    const fresh = getCurrentUser();
    fresh.balance += sellPrice;
    updateUser(fresh);
    refreshBalanceOnPage(fresh);

    modal.style.display = 'none';
    updateOpenButton();
  };

  modal.style.display = 'flex';
  updateOpenButton();
});
