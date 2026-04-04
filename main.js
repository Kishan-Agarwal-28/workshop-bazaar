/* =====================================================
   CampusBazaar – Main Application Script
   ===================================================== */

// ---------------------------------------------------------------------------
// Data Initialization
// ---------------------------------------------------------------------------

function initData() {
  const defaultProducts = [
    { id: 1, title: 'Engineering Mathematics – 3rd Ed.', description: 'Lightly used, no annotations.', price: 299, category: 'Books', seller: 'alice' },
    { id: 2, title: 'Scientific Calculator FX-991ES', description: 'Works perfectly, all functions intact.', price: 450, category: 'Stationery', seller: 'bob' },
    { id: 3, title: 'Noise-Cancelling Headphones', description: 'Great for focused study sessions.', price: 1200, category: 'Electronics', seller: 'charlie' },
    { id: 4, title: 'Laptop Stand Adjustable', description: 'Ergonomic design for better posture.', price: 800, category: 'Electronics', seller: 'diana' },
    { id: 5, title: 'Organic Chemistry Textbook', description: 'Comprehensive guide with diagrams.', price: 650, category: 'Books', seller: 'eve' },
    { id: 6, title: 'Colorful Pens Set (12 pcs)', description: 'Perfect for note-taking and highlighting.', price: 150, category: 'Stationery', seller: 'frank' },
    { id: 7, title: 'Wireless Mouse', description: 'Smooth and responsive for daily use.', price: 300, category: 'Electronics', seller: 'grace' },
    { id: 8, title: 'Physics Study Guide', description: 'Includes solved problems and tips.', price: 400, category: 'Books', seller: 'henry' }
  ];

  const storedProducts = JSON.parse(localStorage.getItem('products')) || [];
  if (storedProducts.length === 0) {
    localStorage.setItem('products', JSON.stringify(defaultProducts));
  } else {
    const existingIds = new Set(storedProducts.map(p => p.id));
    const missingDefaults = defaultProducts.filter(p => !existingIds.has(p.id));
    if (missingDefaults.length > 0) {
      localStorage.setItem('products', JSON.stringify([...storedProducts, ...missingDefaults]));
    }
  }

  if (!localStorage.getItem('reviews')) {
    const defaultReviews = [
      { id: 1, productId: 1, reviewer: 'dave', text: 'Great book, exactly as described!', rating: 5 },
      { id: 2, productId: 2, reviewer: 'eve', text: 'Calculator works perfectly. Fast delivery.', rating: 4 }
    ];
    localStorage.setItem('reviews', JSON.stringify(defaultReviews));
  }

  if (!localStorage.getItem('cart')) {
    localStorage.setItem('cart', JSON.stringify([]));
  }
}

// ---------------------------------------------------------------------------
// Authentication
// ---------------------------------------------------------------------------

const USERS = [
  { username: 'admin',   password: 'admin123',  role: 'admin'   },
  { username: 'student', password: 'pass1234',  role: 'student' }
];

function login() {
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value.trim();
  const errorEl  = document.getElementById('login-error');

  const match = USERS.find(u => u.username === username && u.password === password);

  if (match) {
    localStorage.setItem('session-user', match.username);
    localStorage.setItem('role', match.role);
    document.getElementById('login-modal').classList.add('hidden');
    errorEl.textContent = '';
    applyRoleBasedUI();
  } else {
    errorEl.textContent = 'Invalid username or password.';
  }
}

function logout() {
  localStorage.removeItem('session-user');
  localStorage.removeItem('role');
  applyRoleBasedUI();
}

function applyRoleBasedUI() {
  const role = localStorage.getItem('role');
  const adminPanel = document.getElementById('admin-dashboard');
  if (role !== 'admin') {
    adminPanel.style.display = 'none';
  } else {
    adminPanel.style.display = 'block';
  }

  const user = localStorage.getItem('session-user');
  const loginBtn = document.getElementById('login-btn');
  const logoutBtn = document.getElementById('logout-btn');
  if (user) {
    loginBtn.style.display = 'none';
    logoutBtn.style.display = 'block';
  } else {
    loginBtn.style.display = 'block';
    logoutBtn.style.display = 'none';
  }
}

function showLoginModal() {
  document.getElementById('login-modal').classList.remove('hidden');
}

// ---------------------------------------------------------------------------
// Product Rendering
// ---------------------------------------------------------------------------

function renderProducts(filter = '') {
  const products = JSON.parse(localStorage.getItem('products')) || [];
  const grid = document.getElementById('product-grid');
  grid.innerHTML = '';

  const filtered = filter
    ? products.filter(p => p.title.toLowerCase().includes(filter.toLowerCase()))
    : products;

  filtered.forEach(product => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <h3>${product.title}</h3>
      <p class="product-desc">${product.description}</p>
      <p class="product-price">₹${product.price}</p>
      <p class="product-category">${product.category}</p>
      <button
        data-id="${product.id}"
        data-title="${product.title}"
        data-price="${product.price}"
        onclick="addToCart(this)">Add to Cart</button>
    `;
    grid.appendChild(card);
  });
}

function searchProducts() {
  const query = document.getElementById('search-input').value;
  renderProducts(query);
}

// ---------------------------------------------------------------------------
// Add New Product
// ---------------------------------------------------------------------------

function addProduct(event) {
  event.preventDefault();

  const title = document.getElementById('new-title').value.trim();
  const desc = document.getElementById('new-desc').value.trim();
  const price = parseFloat(document.getElementById('new-price').value);
  const category = document.getElementById('new-category').value.trim();

  if (!title || !desc || isNaN(price) || price < 0 || !category) {
    alert('Please fill in all fields with valid values.');
    return;
  }

  const products = JSON.parse(localStorage.getItem('products')) || [];
  const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
  const seller = localStorage.getItem('session-user') || 'anonymous';

  const newProduct = {
    id: newId,
    title: title,
    description: desc,
    price: price,
    category: category,
    seller: seller
  };

  products.push(newProduct);
  localStorage.setItem('products', JSON.stringify(products));

  renderProducts();
  document.getElementById('add-product-form').reset();
}

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------

function renderReviews() {
  const reviews = JSON.parse(localStorage.getItem('reviews')) || [];
  const params  = new URLSearchParams(window.location.search);
  const urlReview = params.get('review');

  const container = document.getElementById('reviews-container');
  container.innerHTML = '';

  if (urlReview) {
    const preview = document.createElement('div');
    preview.className = 'review-item';
    preview.innerHTML = `<strong>Preview:</strong>${urlReview}`;
    container.appendChild(preview);
  }

  reviews.forEach(review => {
    const el = document.createElement('div');
    el.className = 'review-item';
    el.innerHTML = `<strong>${review.reviewer}</strong>${review.text}`;
    container.appendChild(el);
  });
}

function submitReview(event) {
  event.preventDefault();
  const reviews   = JSON.parse(localStorage.getItem('reviews')) || [];
  const reviewer  = document.getElementById('reviewer-name').value;
  const text      = document.getElementById('review-text').value;
  const productId = parseInt(document.getElementById('review-product-id').value, 10);

  reviews.push({
    id: Date.now(),
    productId,
    reviewer,
    text,
    rating: 5
  });

  localStorage.setItem('reviews', JSON.stringify(reviews));
  renderReviews();
  document.getElementById('add-review-form').reset();
}

// ---------------------------------------------------------------------------
// Shopping Cart
// ---------------------------------------------------------------------------

function addToCart(btn) {
  const cart  = JSON.parse(localStorage.getItem('cart')) || [];
  const price = parseFloat(btn.getAttribute('data-price'));
  const title = btn.getAttribute('data-title');
  const id    = parseInt(btn.getAttribute('data-id'), 10);

  cart.push({ id, title, price });
  localStorage.setItem('cart', JSON.stringify(cart));
  renderCart();
}

function renderCart() {
  const cart      = JSON.parse(localStorage.getItem('cart')) || [];
  const container = document.getElementById('cart-items');
  const totalEl   = document.getElementById('cart-total');
  container.innerHTML = '';

  let total = 0;
  cart.forEach((item, index) => {
    total += item.price;
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <span>${item.title}</span>
      <span data-price="${item.price}">₹${item.price}</span>
      <button onclick="removeFromCart(${index})">Remove</button>
    `;
    container.appendChild(div);
  });

  totalEl.textContent = total.toFixed(2);
}

function removeFromCart(index) {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  cart.splice(index, 1);
  localStorage.setItem('cart', JSON.stringify(cart));
  renderCart();
}

function checkout() {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  let total = cart.reduce((sum, item) => sum + item.price, 0);

  alert(`Order placed! Total charged: ₹${total.toFixed(2)}`);
  localStorage.setItem('cart', JSON.stringify([]));
  renderCart();
}

// ---------------------------------------------------------------------------
// Admin Actions
// ---------------------------------------------------------------------------

function deleteAllListings() {
  if (confirm('Are you sure you want to delete ALL listings?')) {
    localStorage.setItem('products', JSON.stringify([]));
    renderProducts();
  }
}

// ---------------------------------------------------------------------------
// Bootstrap
// ---------------------------------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
  initData();
  renderProducts();
  renderReviews();
  renderCart();
  applyRoleBasedUI();
});
