/* ═══════════════════════════════════════════════════════════
   Lumière Perfume Store — script.js
═══════════════════════════════════════════════════════════ */

// ── Product Data ─────────────────────────────────────────────
const products = [
  { id:1,  name:'Rose Éternelle',  notes:'Rose · Peony · Musk',            price:185, category:'floral',   emoji:'🌹', bg:'linear-gradient(135deg,#fce4ec,#f8bbd0)',  badge:'Bestseller' },
  { id:2,  name:'Velvet Noir',     notes:'Oud · Amber · Vanilla',           price:220, category:'oriental', emoji:'🖤', bg:'linear-gradient(135deg,#3d1f3d,#5a2d5a)',  badge:'New'        },
  { id:3,  name:'Jardin Blanc',    notes:'Jasmine · Lily · Sandalwood',     price:165, category:'floral',   emoji:'🌸', bg:'linear-gradient(135deg,#f3e5f5,#e1bee7)'                      },
  { id:4,  name:'Océan Libre',     notes:'Sea Salt · Bergamot · Cedar',     price:145, category:'fresh',    emoji:'🌊', bg:'linear-gradient(135deg,#e3f2fd,#bbdefb)',  badge:'New'        },
  { id:5,  name:'Bois Sacré',      notes:'Cedarwood · Vetiver · Patchouli', price:195, category:'woody',    emoji:'🌲', bg:'linear-gradient(135deg,#efebe9,#d7ccc8)'                      },
  { id:6,  name:'Citrus Soleil',   notes:'Lemon · Neroli · White Tea',      price:135, category:'fresh',    emoji:'🍋', bg:'linear-gradient(135deg,#fffde7,#fff9c4)'                      },
  { id:7,  name:'Ambre Mystique',  notes:'Amber · Incense · Tonka Bean',    price:210, category:'oriental', emoji:'✨', bg:'linear-gradient(135deg,#fff3e0,#ffe0b2)',  badge:'Bestseller' },
  { id:8,  name:'Pivoine Dorée',   notes:'Peony · Iris · Musk',             price:175, category:'floral',   emoji:'🌺', bg:'linear-gradient(135deg,#fce4ec,#ffccbc)'                      },
  { id:9,  name:'Forêt Noire',     notes:'Black Pepper · Birch · Leather',  price:230, category:'woody',    emoji:'🌑', bg:'linear-gradient(135deg,#37474f,#546e7a)',  badge:'Limited'    },
  { id:10, name:'Thé Vert',        notes:'Green Tea · Bamboo · Mint',       price:125, category:'fresh',    emoji:'🍵', bg:'linear-gradient(135deg,#e8f5e9,#c8e6c9)'                      },
  { id:11, name:'Santal Doux',     notes:'Sandalwood · Coconut · Vanilla',  price:190, category:'woody',    emoji:'🪵', bg:'linear-gradient(135deg,#fbe9e7,#ffccbc)'                      },
  { id:12, name:'Nuit Étoilée',    notes:'Iris · Violet · Musk',            price:200, category:'oriental', emoji:'🌙', bg:'linear-gradient(135deg,#e8eaf6,#c5cae9)'                      }
];

// ── State ─────────────────────────────────────────────────────
let cart = [];
const wishlist = new Set();
let activeCategory = 'all';

// ── Render Products ───────────────────────────────────────────
function renderProducts(filter, searchTerm) {
  filter     = filter     || 'all';
  searchTerm = searchTerm || '';
  activeCategory = filter;

  const grid = document.getElementById('products-grid');
  if (!grid) return;

  const filtered = products.filter(function (p) {
    const matchCat    = filter === 'all' || p.category === filter;
    const term        = searchTerm.toLowerCase();
    const matchSearch = !term ||
      p.name.toLowerCase().includes(term) ||
      p.notes.toLowerCase().includes(term);
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = '<p class="no-results">No fragrances found. Try a different search.</p>';
    return;
  }

  grid.innerHTML = filtered.map(function (p) {
    const badge      = p.badge ? '<span class="product-badge">' + p.badge + '</span>' : '';
    const isWished   = wishlist.has(p.id);
    const heart      = isWished ? '♥' : '♡';
    const wClass     = isWished ? 'wishlist-btn active' : 'wishlist-btn';

    return (
      '<div class="product-card" data-id="' + p.id + '">' +
        '<div class="product-img" style="background:' + p.bg + '">' +
          '<span class="product-emoji">' + p.emoji + '</span>' +
          badge +
        '</div>' +
        '<div class="product-info">' +
          '<h3 class="product-name">' + p.name + '</h3>' +
          '<p class="product-notes">' + p.notes + '</p>' +
          '<div class="product-footer">' +
            '<span class="product-price">$' + p.price + '</span>' +
            '<div class="product-actions">' +
              '<button class="' + wClass + '" onclick="toggleWishlist(' + p.id + ',this)" aria-label="Wishlist">' + heart + '</button>' +
              '<button class="add-to-cart" onclick="addToCart(' + p.id + ')">Add to Cart</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }).join('');
}

// ── Filter by Category ────────────────────────────────────────
function filterCategory(category, btn) {
  document.querySelectorAll('.filter-btn').forEach(function (b) {
    b.classList.remove('active');
  });
  if (btn) btn.classList.add('active');
  const term = document.getElementById('search-input')
    ? document.getElementById('search-input').value : '';
  renderProducts(category, term);
}

// ── Filter by Search ──────────────────────────────────────────
function filterProducts() {
  const term = document.getElementById('search-input')
    ? document.getElementById('search-input').value : '';
  renderProducts(activeCategory, term);
}

// ── Navigate to Featured + apply category filter ──────────────
function goFilter(category) {
  document.getElementById('featured').scrollIntoView({ behavior: 'smooth' });
  setTimeout(function () {
    const btn = document.querySelector('.filter-btn[data-filter="' + category + '"]');
    filterCategory(category, btn);
  }, 400);
}

// ── Cart: Add ─────────────────────────────────────────────────
function addToCart(id) {
  const product = products.find(function (p) { return p.id === id; });
  if (!product) return;

  const existing = cart.find(function (item) { return item.product.id === id; });
  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ product: product, quantity: 1 });
  }

  updateCartBadge();
  renderCartItems();
  showToast(product.emoji + '  Added to cart!');
}

// ── Cart: Render ──────────────────────────────────────────────
function renderCartItems() {
  const container = document.getElementById('cart-items');
  const footer    = document.getElementById('cart-footer');
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML =
      '<div class="cart-empty">' +
        '<p style="font-size:2rem">🛍️</p>' +
        '<p>Your cart is empty.</p>' +
      '</div>';
    if (footer) footer.style.display = 'none';
    return;
  }

  if (footer) footer.style.display = 'block';

  container.innerHTML = cart.map(function (item) {
    return (
      '<div class="cart-item">' +
        '<div class="cart-item-img">' + item.product.emoji + '</div>' +
        '<div class="cart-item-info">' +
          '<div class="cart-item-name">'  + item.product.name  + '</div>' +
          '<div class="cart-item-notes">' + item.product.notes + '</div>' +
          '<div class="cart-item-price">$' + (item.product.price * item.quantity).toFixed(2) + '</div>' +
          '<div class="cart-item-controls">' +
            '<button class="qty-btn" onclick="changeQuantity(' + item.product.id + ',-1)">−</button>' +
            '<span class="qty-display">' + item.quantity + '</span>' +
            '<button class="qty-btn" onclick="changeQuantity(' + item.product.id + ',1)">+</button>' +
            '<button class="remove-btn" onclick="removeFromCart(' + item.product.id + ')" aria-label="Remove">✕</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }).join('');

  updateCartTotal();
}

// ── Cart: Total ───────────────────────────────────────────────
function updateCartTotal() {
  const total = cart.reduce(function (sum, item) {
    return sum + item.product.price * item.quantity;
  }, 0);
  const el = document.getElementById('cart-total');
  if (el) el.textContent = '$' + total.toFixed(2);
}

// ── Cart: Badge ───────────────────────────────────────────────
function updateCartBadge() {
  const count = cart.reduce(function (sum, item) { return sum + item.quantity; }, 0);
  const badge = document.getElementById('cart-badge');
  if (badge) badge.textContent = count;
}

// ── Cart: Remove ──────────────────────────────────────────────
function removeFromCart(id) {
  cart = cart.filter(function (item) { return item.product.id !== id; });
  renderCartItems();
  updateCartBadge();
}

// ── Cart: Change Quantity ─────────────────────────────────────
function changeQuantity(id, delta) {
  const item = cart.find(function (i) { return i.product.id === id; });
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) {
    removeFromCart(id);
  } else {
    renderCartItems();
    updateCartBadge();
  }
}

// ── Wishlist ──────────────────────────────────────────────────
function toggleWishlist(id, btn) {
  if (wishlist.has(id)) {
    wishlist.delete(id);
    btn.classList.remove('active');
    btn.textContent = '♡';
    showToast('Removed from wishlist');
  } else {
    wishlist.add(id);
    btn.classList.add('active');
    btn.textContent = '♥';
    showToast('♥  Added to wishlist!');
  }
}

// ── UI Toggles ────────────────────────────────────────────────
function toggleCart() {
  document.getElementById('cart-overlay').classList.toggle('open');
}

function closeCartOutside(e) {
  if (e.target.id === 'cart-overlay') toggleCart();
}

function toggleSearch() {
  const overlay = document.getElementById('search-overlay');
  overlay.classList.toggle('active');
  if (overlay.classList.contains('active')) {
    setTimeout(function () {
      document.getElementById('search-input').focus();
    }, 100);
  }
}

function toggleMenu() {
  document.getElementById('mobile-menu').classList.toggle('open');
  document.getElementById('hamburger').classList.toggle('open');
}

// ── Toast ─────────────────────────────────────────────────────
var toastTimer = null;
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.remove('show');
  }, 3000);
}

// ── Newsletter ────────────────────────────────────────────────
function subscribeNewsletter(e) {
  e.preventDefault();
  const msg = document.getElementById('newsletter-msg');
  if (msg) msg.textContent = 'Thank you for subscribing! 🌸';
  e.target.reset();
}

// ── Contact Form ──────────────────────────────────────────────
function submitContact(e) {
  e.preventDefault();
  const msg = document.getElementById('contact-msg');
  if (msg) msg.textContent = "Message sent! We'll get back to you soon.";
  e.target.reset();
}

// ── Navbar Scroll Effect ──────────────────────────────────────
window.addEventListener('scroll', function () {
  const nav = document.getElementById('navbar');
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 50);
});

// ── Keyboard: Escape closes overlays ─────────────────────────
document.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape') return;
  const search = document.getElementById('search-overlay');
  if (search && search.classList.contains('active')) toggleSearch();
  const cart = document.getElementById('cart-overlay');
  if (cart && cart.classList.contains('open')) toggleCart();
});

// ── Init ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
  renderProducts();
});
