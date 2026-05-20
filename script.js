/* ===================================================
   MLSNÁ LÍŠKA — script.js
   Логика: корзина, меню, язык, оплата, форма
=================================================== */

/* ---------- ЯЗЫК / LANGUAGE ---------- */
let currentLang = 'cs'; // по умолчанию чешский

const langBtn = document.getElementById('langBtn');

function updateLanguage(lang) {
  currentLang = lang;
  langBtn.textContent = lang === 'cs' ? 'EN' : 'CS';

  // Обновляем все элементы с data-cs / data-en
  document.querySelectorAll('[data-cs]').forEach(el => {
    const text = el.getAttribute('data-' + lang);
    if (!text) return;

    // Если это кнопка добавления — обновляем span внутри
    if (el.classList.contains('add-btn')) {
      const span = el.querySelector('span');
      if (span) span.textContent = text;
    } else if (el.tagName === 'BUTTON' || el.tagName === 'A') {
      el.textContent = text;
    } else if (el.getAttribute('data-cs') && el.innerHTML.includes('<br>')) {
      el.innerHTML = text;
    } else {
      el.textContent = text;
    }
  });

  // Обновляем плейсхолдеры
  document.getElementById('address').placeholder =
    lang === 'cs' ? 'Ulice, číslo popisné, Praha' : 'Street, house number, Prague';
  document.getElementById('note').placeholder =
    lang === 'cs' ? 'Bez cibule, extra omáčka...' : 'No onions, extra sauce...';

  // Обновляем корзину
  renderCart();
  renderSummary();
}

langBtn.addEventListener('click', () => {
  updateLanguage(currentLang === 'cs' ? 'en' : 'cs');
});

/* ---------- ШАПКА: скролл + мобильное меню ---------- */
const header = document.getElementById('header');
const burger = document.getElementById('burger');
const nav    = document.getElementById('nav');

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 20);
});

burger.addEventListener('click', () => {
  burger.classList.toggle('open');
  nav.classList.toggle('open');
});

// Закрываем меню при клике на ссылку
nav.querySelectorAll('.nav__link').forEach(link => {
  link.addEventListener('click', () => {
    burger.classList.remove('open');
    nav.classList.remove('open');
  });
});

/* ---------- КОРЗИНА / KOŠÍK ---------- */
let cart = []; // массив: { id, name, emoji, price, qty }

const cartBtn     = document.getElementById('cartBtn');
const cartClose   = document.getElementById('cartClose');
const cartOverlay = document.getElementById('cartOverlay');
const cartPanel   = document.getElementById('cartPanel');
const cartBody    = document.getElementById('cartBody');
const cartCount   = document.getElementById('cartCount');
const cartTotal   = document.getElementById('cartTotal');
const goToOrder   = document.getElementById('goToOrder');

function openCart() {
  cartPanel.classList.add('open');
  cartOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  cartPanel.classList.remove('open');
  cartOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

cartBtn.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);
goToOrder.addEventListener('click', () => {
  closeCart();
  document.getElementById('order').scrollIntoView({ behavior: 'smooth' });
});

// Добавить в корзину
function addToCart(name, price, emoji) {
  const existing = cart.find(i => i.name === name);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ name, price: Number(price), emoji, qty: 1 });
  }
  renderCart();
  renderSummary();
  bumpCount();

  // Показываем тост
  const msg = currentLang === 'cs'
    ? `${emoji} ${name} přidáno do košíku!`
    : `${emoji} ${name} added to cart!`;
  showToast(msg);
}

// Изменить количество
function changeQty(name, delta) {
  const item = cart.find(i => i.name === name);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(i => i.name !== name);
  renderCart();
  renderSummary();
}

// Отрисовка корзины
function renderCart() {
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const count = cart.reduce((s, i) => s + i.qty, 0);

  cartCount.textContent = count;
  cartTotal.textContent = total + ' Kč';

  if (cart.length === 0) {
    cartBody.innerHTML = `<p class="cart-empty">${currentLang === 'cs' ? 'Košík je prázdný' : 'Cart is empty'}</p>`;
    return;
  }

  cartBody.innerHTML = cart.map(item => `
    <div class="cart-item">
      <span class="cart-item__emoji">${item.emoji}</span>
      <div class="cart-item__info">
        <p class="cart-item__name">${item.name}</p>
        <p class="cart-item__price">${item.price * item.qty} Kč</p>
      </div>
      <div class="cart-item__qty">
        <button class="qty-btn" onclick="changeQty('${item.name}', -1)">−</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty('${item.name}', 1)">+</button>
      </div>
    </div>
  `).join('');
}

// Анимация счётчика
function bumpCount() {
  cartCount.classList.add('bump');
  setTimeout(() => cartCount.classList.remove('bump'), 300);
}

/* ---------- КНОПКИ "PŘIDAT" ---------- */
document.querySelectorAll('.add-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const name  = btn.getAttribute('data-name');
    const price = btn.getAttribute('data-price');
    const emoji = btn.getAttribute('data-emoji');
    addToCart(name, price, emoji);

    // Визуальная обратная связь
    btn.classList.add('added');
    const span = btn.querySelector('span');
    const prev = span.textContent;
    span.textContent = currentLang === 'cs' ? 'Přidáno ✓' : 'Added ✓';
    setTimeout(() => {
      btn.classList.remove('added');
      span.textContent = currentLang === 'cs' ? 'Přidat' : 'Add';
    }, 1200);
  });
});

/* ---------- ФИЛЬТР МЕНЮ ---------- */
const menuTabs = document.getElementById('menuTabs');

menuTabs.querySelectorAll('.menu-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    // Активируем вкладку
    menuTabs.querySelectorAll('.menu-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    const category = tab.getAttribute('data-category');

    document.querySelectorAll('.menu-card').forEach(card => {
      const match = category === 'all' || card.getAttribute('data-category') === category;
      card.classList.toggle('hidden', !match);
    });
  });
});

/* ---------- ДОСТАВКА / САМОВЫВОЗ ---------- */
const deliveryTabs  = document.getElementById('deliveryTabs');
const addressGroup  = document.getElementById('addressGroup');
const deliveryFeeRow = document.getElementById('deliveryFeeRow');
const summaryDelivery = document.getElementById('summaryDelivery');
let deliveryType = 'delivery'; // 'delivery' или 'pickup'

deliveryTabs.querySelectorAll('.delivery-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    deliveryTabs.querySelectorAll('.delivery-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    deliveryType = tab.getAttribute('data-type');

    // Показываем/скрываем поле адреса
    addressGroup.style.display = deliveryType === 'delivery' ? 'block' : 'none';

    // Показываем/скрываем стоимость доставки
    deliveryFeeRow.style.display = deliveryType === 'delivery' ? 'flex' : 'none';

    renderSummary();
  });
});

/* ---------- СПОСОБЫ ОПЛАТЫ ---------- */
const cardDetails = document.getElementById('cardDetails');
const cashOption  = document.getElementById('cashOption');

document.getElementById('paymentGrid').querySelectorAll('input[type="radio"]').forEach(radio => {
  radio.addEventListener('change', () => {
    const val = radio.value;
    // Показываем поля карты только при оплате картой
    cardDetails.classList.toggle('hidden', val !== 'card');
  });
});

// Форматирование номера карты (пробел каждые 4 цифры)
const cardNumber = document.getElementById('cardNumber');
cardNumber.addEventListener('input', () => {
  let v = cardNumber.value.replace(/\D/g, '').substring(0, 16);
  cardNumber.value = v.replace(/(.{4})/g, '$1 ').trim();
});

// Форматирование даты карты MM/YY
const cardExpiry = document.getElementById('cardExpiry');
cardExpiry.addEventListener('input', () => {
  let v = cardExpiry.value.replace(/\D/g, '').substring(0, 4);
  if (v.length >= 2) v = v.substring(0, 2) + '/' + v.substring(2);
  cardExpiry.value = v;
});

/* ---------- СВОДКА ЗАКАЗА / ORDER SUMMARY ---------- */
const summaryItems    = document.getElementById('summaryItems');
const summarySubtotal = document.getElementById('summarySubtotal');
const summaryTotal    = document.getElementById('summaryTotal');
const DELIVERY_FEE    = 49;

function renderSummary() {
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery = deliveryType === 'delivery' ? DELIVERY_FEE : 0;
  const total    = subtotal + delivery;

  summarySubtotal.textContent = subtotal + ' Kč';
  summaryDelivery.textContent = delivery + ' Kč';
  summaryTotal.innerHTML      = `<strong>${total} Kč</strong>`;

  if (cart.length === 0) {
    summaryItems.innerHTML = `<p class="cart-empty">${currentLang === 'cs' ? 'Zatím nic v košíku' : 'Nothing in cart yet'}</p>`;
    return;
  }

  summaryItems.innerHTML = cart.map(item => `
    <div class="summary-item">
      <span class="summary-item__name">${item.emoji} ${item.name} × ${item.qty}</span>
      <span class="summary-item__price">${item.price * item.qty} Kč</span>
    </div>
  `).join('');
}

/* ---------- КНОПКА "PŘEJÍT K OBJEDNÁVCE" ---------- */
const submitOrder = document.getElementById('submitOrder');

submitOrder.addEventListener('click', () => {
  // Проверяем: есть ли товары
  if (cart.length === 0) {
    showToast(currentLang === 'cs'
      ? '🛒 Přidejte položky do košíku!'
      : '🛒 Add items to cart first!');
    document.getElementById('menu').scrollIntoView({ behavior: 'smooth' });
    return;
  }

  // Проверяем: заполнено ли имя и телефон
  const name  = document.getElementById('name').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const addr  = document.getElementById('address').value.trim();

  if (!name || !phone) {
    showToast(currentLang === 'cs'
      ? '⚠️ Vyplňte jméno a telefon!'
      : '⚠️ Please fill in name and phone!');
    return;
  }

  if (deliveryType === 'delivery' && !addr) {
    showToast(currentLang === 'cs'
      ? '⚠️ Vyplňte adresu doručení!'
      : '⚠️ Please fill in delivery address!');
    return;
  }

  // Получаем способ оплаты
  const payMethod = document.querySelector('input[name="payment"]:checked').value;
  const payNames  = {
    card:   { cs: 'kartou online',    en: 'card online' },
    gopay:  { cs: 'přes GoPay',       en: 'via GoPay' },
    apple:  { cs: 'Apple/Google Pay', en: 'Apple/Google Pay' },
    cash:   { cs: 'hotově',           en: 'cash' },
  };

  // Успешное сообщение
  const payLabel = payNames[payMethod][currentLang];
  const msg = currentLang === 'cs'
    ? `✅ Objednávka přijata! Platba ${payLabel}. Děkujeme, ${name}! 🦊`
    : `✅ Order received! Payment ${payLabel}. Thank you, ${name}! 🦊`;

  showToast(msg, 4000);

  // Очищаем корзину
  cart = [];
  renderCart();
  renderSummary();

  // Сбрасываем форму
  document.getElementById('name').value  = '';
  document.getElementById('phone').value = '';
  document.getElementById('email').value = '';
  document.getElementById('address').value = '';
  document.getElementById('note').value  = '';
});

/* ---------- TOAST — всплывашка ---------- */
const toast   = document.getElementById('toast');
const toastMsg = document.getElementById('toastMsg');
let toastTimer = null;

function showToast(msg, duration = 2500) {
  toastMsg.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), duration);
}

/* ---------- ИНИЦИАЛИЗАЦИЯ ---------- */
renderCart();
renderSummary();
