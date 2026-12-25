// ===========================
// PRODUCT FILTER
// ===========================
const filterButtons = document.querySelectorAll('.filter-btn');
const productCards = document.querySelectorAll('.product-card');

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;

    // Update active button style
    filterButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');

    // Show/hide products based on category
    productCards.forEach(card => {
      const category = card.dataset.category;
      const shouldShow = filter === 'all' || category === filter;
      card.classList.toggle('hidden', !shouldShow);
    });
  });
});

// ===========================
// CART
// ===========================
const cartBtn = document.getElementById('cartBtn');
const cartModal = document.getElementById('cartModal');
const closeCart = document.getElementById('closeCart');
const cartItemsContainer = document.getElementById('cartItems');
const cartCountEl = document.getElementById('cartCount');
const cartTotalEl = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');
const checkoutNote = document.getElementById('checkoutNote');
const addButtons = document.querySelectorAll('.add-btn');

// Cart data: an array of { name, price, quantity }
let cart = [];

function openCart() {
  cartModal.classList.add('open');
  cartModal.setAttribute('aria-hidden', 'false');
  checkoutNote.textContent = '';
}

function closeCartModal() {
  cartModal.classList.remove('open');
  cartModal.setAttribute('aria-hidden', 'true');
}

cartBtn.addEventListener('click', openCart);
closeCart.addEventListener('click', closeCartModal);

// Close when clicking the dark backdrop (outside the panel)
cartModal.addEventListener('click', (event) => {
  if (event.target === cartModal) {
    closeCartModal();
  }
});

// Close with Escape key
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && cartModal.classList.contains('open')) {
    closeCartModal();
  }
});

// Add to cart
addButtons.forEach(button => {
  button.addEventListener('click', () => {
    const name = button.dataset.name;
    const price = Number(button.dataset.price);

    // If item already exists, increase quantity
    const existing = cart.find(item => item.name === name);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ name, price, quantity: 1 });
    }

    renderCart();

    // Small button feedback
    button.textContent = 'Added!';
    button.classList.add('added');
    setTimeout(() => {
      button.textContent = 'Add to cart';
      button.classList.remove('added');
    }, 900);
  });
});

function renderCart() {
  // Update count (total number of items)
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCountEl.textContent = totalItems;

  // Update total price
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartTotalEl.textContent = '$' + totalPrice;

  // Render items list
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
    return;
  }

  cartItemsContainer.innerHTML = cart.map((item, index) => `
    <div class="cart-item">
      <div>
        <p class="cart-item-name">${escapeHtml(item.name)}</p>
        <p class="cart-item-meta">$${item.price} each</p>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn" data-action="decrease" data-index="${index}" aria-label="Decrease quantity">-</button>
        <span class="cart-item-qty">${item.quantity}</span>
        <button class="qty-btn" data-action="increase" data-index="${index}" aria-label="Increase quantity">+</button>
      </div>
    </div>
  `).join('');
}

// Handle quantity buttons inside the cart (event delegation)
cartItemsContainer.addEventListener('click', (event) => {
  const btn = event.target.closest('.qty-btn');
  if (!btn) return;

  const index = Number(btn.dataset.index);
  const action = btn.dataset.action;
  const item = cart[index];
  if (!item) return;

  if (action === 'increase') {
    item.quantity += 1;
  } else if (action === 'decrease') {
    item.quantity -= 1;
    if (item.quantity <= 0) {
      cart.splice(index, 1); // remove item
    }
  }

  renderCart();
});

// Demo checkout
checkoutBtn.addEventListener('click', () => {
  if (cart.length === 0) {
    checkoutNote.style.color = '#a0624a';
    checkoutNote.textContent = 'Your cart is empty. Add some items first!';
    return;
  }
  checkoutNote.style.color = '#3a7a52';
  checkoutNote.textContent = 'Thank you! This is a demo checkout — no real payment was made.';
  cart = [];
  renderCart();
});

// Helper to avoid HTML injection when rendering names
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ===========================
// NEWSLETTER FORM
// ===========================
const newsletterForm = document.getElementById('newsletterForm');
const emailInput = document.getElementById('emailInput');
const formMessage = document.getElementById('formMessage');

newsletterForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const email = emailInput.value.trim();
  if (email) {
    formMessage.textContent = `Thanks! We'll send offers to ${email}. (Demo only)`;
    newsletterForm.reset();
  }
});
