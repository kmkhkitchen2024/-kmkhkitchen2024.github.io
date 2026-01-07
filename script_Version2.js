// Simple cart & WhatsApp order builder for KHANE ME KYA HAI
(() => {
  const PHONE = "919973107881"; // WhatsApp phone (international format without +)
  const waBase = `https://wa.me/${PHONE}`;

  const menuCards = document.querySelectorAll('.menu-card');
  const cartItemsEl = document.getElementById('cart-items');
  const cartTotalEl = document.getElementById('cart-total');
  const orderBtn = document.getElementById('order-whatsapp');
  const clearBtn = document.getElementById('clear-cart');
  const searchInput = document.getElementById('menu-search');

  let cart = {};

  function formatCurrency(n) { return `₹${n}`; }

  function saveCart() {
    try { localStorage.setItem('kmkh_cart_v1', JSON.stringify(cart)); } catch (e) {}
  }
  function loadCart() {
    try {
      const raw = localStorage.getItem('kmkh_cart_v1');
      if (raw) cart = JSON.parse(raw);
    } catch (e) { cart = {}; }
  }

  function renderCart() {
    cartItemsEl.innerHTML = '';
    const names = Object.keys(cart);
    if (names.length === 0) {
      cartItemsEl.innerHTML = '<li class="empty">No items yet. Tap items to add.</li>';
      cartTotalEl.textContent = formatCurrency(0);
      return;
    }
    let total = 0;
    names.forEach(name => {
      const { price, qty } = cart[name];
      total += price * qty;
      const li = document.createElement('li');
      li.innerHTML = `
        <div class="left"><strong>${name}</strong><div class="muted">₹${price} × ${qty}</div></div>
        <div class="qty">
          <button class="decrease" data-name="${encodeURIComponent(name)}" aria-label="Decrease ${name} quantity">−</button>
          <span>${qty}</span>
          <button class="increase" data-name="${encodeURIComponent(name)}" aria-label="Increase ${name} quantity">+</button>
          <button class="remove" data-name="${encodeURIComponent(name)}" aria-label="Remove ${name}" style="margin-left:8px;">✕</button>
        </div>
      `;
      cartItemsEl.appendChild(li);
    });
    cartTotalEl.textContent = formatCurrency(total);

    cartItemsEl.querySelectorAll('.increase').forEach(btn => {
      btn.addEventListener('click', e => {
        const name = decodeURIComponent(e.currentTarget.dataset.name);
        cart[name].qty++;
        saveCart(); renderCart();
      });
    });
    cartItemsEl.querySelectorAll('.decrease').forEach(btn => {
      btn.addEventListener('click', e => {
        const name = decodeURIComponent(e.currentTarget.dataset.name);
        if (cart[name].qty > 1) cart[name].qty--;
        else delete cart[name];
        saveCart(); renderCart();
      });
    });
    cartItemsEl.querySelectorAll('.remove').forEach(btn => {
      btn.addEventListener('click', e => {
        const name = decodeURIComponent(e.currentTarget.dataset.name);
        delete cart[name];
        saveCart(); renderCart();
      });
    });
  }

  function addToCart(name, price) {
    if (!cart[name]) cart[name] = { price: Number(price), qty: 0 };
    cart[name].qty++;
    saveCart();
    renderCart();
  }

  menuCards.forEach(card => {
    const name = card.dataset.name;
    const price = Number(card.dataset.price || 0);
    card.addEventListener('click', () => { addToCart(name, price); });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        addToCart(name, price);
      }
    });
  });

  orderBtn.addEventListener('click', () => {
    const names = Object.keys(cart);
    if (names.length === 0) {
      alert('Your order is empty. Tap items to add.');
      return;
    }
    let msg = `Hello KHANE ME KYA HAI, I would like to place an order:%0A`;
    let total = 0;
    names.forEach(name => {
      const { price, qty } = cart[name];
      total += price * qty;
      msg += `- ${name} x${qty} (₹${price * qty})%0A`;
    });
    msg += `%0ATotal: ₹${total}%0A`;
    msg += `Name:%0APhone:%0APickup/Delivery (choose):%0AAddress (if delivery):`;

    const waLink = `${waBase}?text=${msg}`;
    window.open(waLink, '_blank', 'noopener');
  });

  clearBtn.addEventListener('click', () => {
    if (confirm('Clear your order?')) {
      cart = {};
      saveCart();
      renderCart();
    }
  });

  if (searchInput) {
    searchInput.addEventListener('input', function(){
      const q = this.value.trim().toLowerCase();
      document.querySelectorAll('.menu-card').forEach(card => {
        const name = (card.dataset.name || card.textContent).toLowerCase();
        card.style.display = q === '' || name.includes(q) ? '' : 'none';
      });
    });
  }

  loadCart();
  renderCart();
})();