let coffeeData = [];
const defaultCoffeeData = [
  { id: 1, name: 'Espresso', description: 'Rich and intense, a classic shot of pure coffee energy.', image: 'images/img2.jfif', category: 'Hot', price: 2.5 },
  { id: 2, name: 'Cappuccino', description: 'Smooth espresso topped with velvety steamed milk foam.', image: 'images/img3.jpg', category: 'Hot', price: 3.5 },
  { id: 3, name: 'Latte', description: 'Creamy and comforting, with steamed milk blended with espresso.', image: 'images/img4.jpg', category: 'Hot', price: 3.75 },
  { id: 4, name: 'Cold Brew', description: 'Cold steeped for a smooth, mellow flavor sensation.', image: 'images/img5.jpg', category: 'Cold', price: 4.0 },
  { id: 5, name: 'Mocha', description: 'Chocolate and espresso come together for a delicious treat.', image: 'images/img6.webp', category: 'Hot', price: 4.25 },
  { id: 6, name: 'Americano', description: 'Espresso diluted with hot water for a smoother taste.', image: 'images/img2.jfif', category: 'Hot', price: 3.0 }
];

const coffeeCardsContainer = document.getElementById('coffee-cards');
const categoryFiltersEl = document.getElementById('category-filters');
const sortSelect = document.getElementById('sort-select');
const searchInput = document.getElementById('search-input');
const showFavoritesSwitch = document.getElementById('show-favorites');
const offerBox = document.getElementById('daily-offer');
// Cache product card DOM nodes to avoid re-creating images and causing flicker
const cardCache = new Map(); // id -> {card, img, starsWrap, avgEl, favBtn}

let selectedCategory = 'All';
let sortOption = 'default';
let searchText = '';
let favoritesOnly = false;

function loadFavorites(){ const raw = localStorage.getItem('favorites'); return raw ? JSON.parse(raw) : []; }
function saveFavorites(favs){ localStorage.setItem('favorites', JSON.stringify(favs)); }
var favorites = loadFavorites();

function loadRatings(){ const raw = localStorage.getItem('ratings'); return raw ? JSON.parse(raw) : {}; }
function saveRatings(r){ localStorage.setItem('ratings', JSON.stringify(r)); }
var ratings = loadRatings();

function loadCoffeesFromJSON() {
  return fetch('coffees.json')
    .then(function(res){ return res.json(); })
    .then(function(data){
      if (Array.isArray(data) && data.length > 0) {
        coffeeData = data;
      } else {
        coffeeData = defaultCoffeeData; // fallback if JSON empty/invalid
      }
    })
    .catch(function(){ coffeeData = defaultCoffeeData; }); // fallback if fetch fails
}

// Build categories
function getCategories() {
  const set = new Set(coffeeData.map(c => c.category));
  return ['All', ...Array.from(set)];
}
function renderFilters() {
  categoryFiltersEl.innerHTML = '';
  getCategories().forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'chip' + (selectedCategory === cat ? ' active' : '');
    btn.textContent = cat;
    btn.dataset.category = cat;
    categoryFiltersEl.appendChild(btn);
  });
}

function applyFiltersAndSort(list) {
  let out = list.slice();

  if (searchText && searchText.trim() !== '') {
    var s = searchText.toLowerCase();
    out = out.filter(function(item){ return item.name.toLowerCase().indexOf(s) !== -1; });
  }

  if (selectedCategory !== 'All') {
    out = out.filter(function(item){ return item.category === selectedCategory; });
  }

  if (favoritesOnly) {
    out = out.filter(function(item){ return favorites.indexOf(item.id) !== -1; });
  }

  if (sortOption === 'name-asc') {
    out.sort(function(a, b){ return a.name.localeCompare(b.name); });
  } else if (sortOption === 'name-desc') {
    out.sort(function(a, b){ return b.name.localeCompare(a.name); });
  } else if (sortOption === 'price-asc') {
    out.sort(function(a, b){ return a.price - b.price; });
  } else if (sortOption === 'price-desc') {
    out.sort(function(a, b){ return b.price - a.price; });
  }

  return out;
}

function formatPrice(n) { return n.toFixed(2); }

// Create a card once and cache it
function createCard(coffee) {
  const card = document.createElement('div');
  card.className = 'card';
  card.dataset.id = String(coffee.id);

  var badgeText = '';
  if (coffee.category === 'Hot') badgeText = 'Hot';
  if (coffee.id >= 5) badgeText = badgeText || 'New';
  if (coffee.price >= 4.0) badgeText = badgeText || 'Popular';

  const img = document.createElement('img');
  img.src = coffee.image;
  img.alt = coffee.name;
  // No lazy loading on dynamic product images

  if (badgeText) {
    var badge = document.createElement('div');
    badge.className = 'product-badge';
    badge.textContent = badgeText;
    card.appendChild(badge);
  }

  const content = document.createElement('div');
  content.className = 'card-content';

  const title = document.createElement('h3');
  title.textContent = coffee.name;

  const desc = document.createElement('p');
  desc.textContent = coffee.description;

  var starsWrap = document.createElement('div');
  starsWrap.className = 'stars-wrap';
  for (var s = 1; s <= 5; s++) {
    var starBtn = document.createElement('button');
    starBtn.innerHTML = '<i class="bi bi-star"></i>';
    starBtn.style.background = 'transparent';
    starBtn.style.border = 'none';
    starBtn.style.cursor = 'pointer';
    starBtn.setAttribute('data-id', String(coffee.id));
    starBtn.setAttribute('data-rate', String(s));
    starsWrap.appendChild(starBtn);
  }
  var avgEl = document.createElement('div');
  avgEl.className = 'avg-rating';
  avgEl.style.color = '#6f4e37';
  avgEl.style.fontSize = '0.9rem';

  // Favorite toggle
  var favBtn = document.createElement('button');
  var isFav = favorites.indexOf(coffee.id) !== -1;
  favBtn.className = 'fav-btn';
  favBtn.setAttribute('aria-pressed', isFav ? 'true' : 'false');
  favBtn.setAttribute('data-fav-id', String(coffee.id));
  favBtn.innerHTML = isFav ? '<i class="bi bi-heart-fill"></i>' : '<i class="bi bi-heart"></i>';

  const footer = document.createElement('div');
  footer.className = 'card-footer';

  const price = document.createElement('span');
  price.className = 'price';
  price.textContent = '$' + formatPrice(coffee.price);

  const btn = document.createElement('button');
  btn.className = 'btn-add';
  btn.textContent = 'Add to Cart';
  btn.dataset.id = String(coffee.id);

  var detailsBtn = document.createElement('button');
  detailsBtn.className = 'btn btn-sm btn-outline-primary';
  detailsBtn.textContent = 'Details';
  detailsBtn.setAttribute('data-details-id', String(coffee.id));

  content.appendChild(title);
  content.appendChild(desc);
  content.appendChild(starsWrap);
  content.appendChild(avgEl);
  content.appendChild(favBtn);
  footer.appendChild(price);
  footer.appendChild(btn);
  footer.appendChild(detailsBtn);

  card.appendChild(img);
  card.appendChild(content);
  card.appendChild(footer);

  cardCache.set(coffee.id, { card, img, starsWrap, avgEl, favBtn });
  updateStarsAndAverage(coffee.id, starsWrap, avgEl);
  return card;
}

// Render product cards: reuse cached nodes and reorder without recreating
function renderCards() {
  const list = applyFiltersAndSort(coffeeData);
  const idsToShow = new Set(list.map(function(c){ return c.id; }));

  // Ensure cards exist in cache for items to show
  list.forEach(function(coffee){
    if (!cardCache.has(coffee.id)) {
      createCard(coffee);
    } else {
      // Update any dynamic texts that might have changed (name/desc/price) without touching image
      var cached = cardCache.get(coffee.id);
      if (cached && cached.card) {
        var t = cached.card.querySelector('h3'); if (t) t.textContent = coffee.name;
        var d = cached.card.querySelector('p'); if (d) d.textContent = coffee.description;
        var p = cached.card.querySelector('.price'); if (p) p.textContent = '$' + formatPrice(coffee.price);
      }
    }
  });

  // Rebuild container order using existing nodes (no image reload)
  const frag = document.createDocumentFragment();
  list.forEach(function(c){
    var cached = cardCache.get(c.id);
    if (cached && cached.card) {
      cached.card.style.display = '';
      frag.appendChild(cached.card);
    }
  });
  // Hide cards not in the list (remain in cache)
  cardCache.forEach(function(entry, id){
    if (!idsToShow.has(id) && entry && entry.card) {
      entry.card.style.display = 'none';
    }
  });
  // Replace children with stable nodes
  coffeeCardsContainer.textContent = '';
  coffeeCardsContainer.appendChild(frag);
}

// Category chips
categoryFiltersEl.addEventListener('click', function(e) {
  const target = e.target;
  if (target && target.dataset && target.dataset.category) {
    selectedCategory = target.dataset.category;
    renderFilters();
    renderCards();
  }
});

sortSelect.addEventListener('change', function(e) {
  sortOption = e.target.value;
  renderCards();
});

if (searchInput) searchInput.addEventListener('input', function(){
  searchText = searchInput.value || '';
  renderCards();
});

if (showFavoritesSwitch) showFavoritesSwitch.addEventListener('change', function(){
  favoritesOnly = showFavoritesSwitch.checked;
  renderCards();
});

const contactForm = document.getElementById('contact-form');
const formSuccessMsg = document.getElementById('form-success');

contactForm.addEventListener('submit', function(event) {
  event.preventDefault();

  var errorName = document.getElementById('error-name');
  var errorEmail = document.getElementById('error-email');
  var errorMessage = document.getElementById('error-message');
  if (errorName) errorName.textContent = '';
  if (errorEmail) errorEmail.textContent = '';
  if (errorMessage) errorMessage.textContent = '';

  const formData = {
    name: contactForm.name.value.trim(),
    email: contactForm.email.value.trim(),
    message: contactForm.message.value.trim(),
    timestamp: new Date().toISOString()
  };

  var valid = true;
  if (!formData.name) { if (errorName) errorName.textContent = 'Please enter your name.'; valid = false; }
  if (!formData.email) { if (errorEmail) errorEmail.textContent = 'Please enter your email address.'; valid = false; }
  else {
    var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(formData.email)) { if (errorEmail) errorEmail.textContent = 'Please enter a valid email (e.g., you@example.com).'; valid = false; }
  }
  if (!formData.message) { if (errorMessage) errorMessage.textContent = 'Please enter a message.'; valid = false; }
  if (!valid) { return; }

  var submitBtn = document.getElementById('contact-submit');
  var prevHTML = '';
  if (submitBtn) {
    prevHTML = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Sending...';
  }

  var savedData = JSON.parse(localStorage.getItem('contactFeedback')) || [];
  savedData.push(formData);
  localStorage.setItem('contactFeedback', JSON.stringify(savedData));

  setTimeout(function(){
    contactForm.reset();
    formSuccessMsg.classList.remove('hidden');
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = prevHTML || 'Submit';
    }
  }, 400);

  setTimeout(function() {
    formSuccessMsg.classList.add('hidden');
  }, 4000);

});

document.querySelectorAll('.nav-links a').forEach(function(anchor){
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const targetID = this.getAttribute('href').substring(1);
    document.getElementById(targetID).scrollIntoView({behavior: 'smooth'});
    var nav = document.getElementById('primary-navigation');
    var toggle = document.getElementById('nav-toggle');
    if (nav && nav.classList.contains('open')) {
      nav.classList.remove('open');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    }
  });
});

var navToggleBtn = document.getElementById('nav-toggle');
if (navToggleBtn) {
  navToggleBtn.addEventListener('click', function(){
    var nav = document.getElementById('primary-navigation');
    if (!nav) return;
    var opened = nav.classList.toggle('open');
    navToggleBtn.setAttribute('aria-expanded', opened ? 'true' : 'false');
  });
}

var sections = ['hero','coffees','map','contact'];
var navLinks = Array.from(document.querySelectorAll('.nav-links a'));
function setActiveLink() {
  var scrollPos = window.scrollY + 120; // offset for fixed navbar
  var current = sections[0];
  sections.forEach(function(id){
    var el = document.getElementById(id);
    if (el && el.offsetTop <= scrollPos) current = id;
  });
  navLinks.forEach(function(a){
    if (!a.hash) return;
    var id = a.hash.substring(1);
    if (id === current) a.classList.add('active'); else a.classList.remove('active');
  });
}
window.addEventListener('scroll', setActiveLink);
window.addEventListener('load', setActiveLink);

const cartButton = document.getElementById('cart-button');
const cartModal = document.getElementById('cart-modal');
const cartBackdrop = document.getElementById('cart-backdrop');
const closeCartBtn = document.getElementById('close-cart');
const cartItemsEl = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total');
const cartCountEl = document.getElementById('cart-count');
const clearCartBtn = document.getElementById('clear-cart');
const checkoutBtn = document.getElementById('checkout');

let cart = [];

function loadCart() {
  const raw = localStorage.getItem('cart');
  cart = raw ? JSON.parse(raw) : [];
}
function saveCart() { localStorage.setItem('cart', JSON.stringify(cart)); }
function updateCartCount() {
  var count = 0;
  for (var i = 0; i < cart.length; i++) { count += cart[i].qty; }
  cartCountEl.textContent = String(count);
}
function renderCart() {
  cartItemsEl.innerHTML = '';
  var total = 0;
  cart.forEach(function(item){
    total += item.price * item.qty;
    const row = document.createElement('div');
    row.className = 'cart-item';

    const left = document.createElement('div');
    const title = document.createElement('div');
    title.className = 'cart-item-title';
    title.textContent = item.name;
    const sub = document.createElement('div');
    sub.className = 'cart-item-sub';
    sub.textContent = '$' + formatPrice(item.price) + ' • ' + item.category;
    left.appendChild(title);
    left.appendChild(sub);

    const right = document.createElement('div');
    const qty = document.createElement('div');
    qty.className = 'qty-controls';
    const minus = document.createElement('button');
    minus.className = 'qty-btn';
    minus.textContent = '-';
    minus.dataset.id = String(item.id);
    minus.dataset.action = 'dec';
    const q = document.createElement('span');
    q.textContent = String(item.qty);
    const plus = document.createElement('button');
    plus.className = 'qty-btn';
    plus.textContent = '+';
    plus.dataset.id = String(item.id);
    plus.dataset.action = 'inc';
    const remove = document.createElement('button');
    remove.className = 'remove-btn';
    remove.textContent = 'Remove';
    remove.dataset.id = String(item.id);
    remove.dataset.action = 'remove';

    qty.appendChild(minus);
    qty.appendChild(q);
    qty.appendChild(plus);
    right.appendChild(qty);
    right.appendChild(remove);

    row.appendChild(left);
    row.appendChild(right);
    cartItemsEl.appendChild(row);
  });
  cartTotalEl.textContent = formatPrice(total);
  updateCartCount();
}
function addToCart(id) {
  var product = coffeeData.find(function(c){ return c.id === id; });
  if (!product) return;
  var existing = cart.find(function(i){ return i.id === id; });
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, category: product.category, qty: 1 });
  }
  saveCart(); renderCart();
}
function changeQty(id, delta) {
  var idx = -1;
  for (var i=0;i<cart.length;i++){ if (cart[i].id === id) { idx = i; break; } }
  if (idx === -1) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  saveCart(); renderCart();
}
function removeItem(id) {
  cart = cart.filter(function(i){ return i.id !== id; });
  saveCart(); renderCart();
}
function clearCart() { cart = []; saveCart(); renderCart(); }
function openCart() { cartModal.classList.remove('hidden'); cartModal.setAttribute('aria-hidden', 'false'); }
function closeCart() { cartModal.classList.add('hidden'); cartModal.setAttribute('aria-hidden', 'true'); }

coffeeCardsContainer.addEventListener('click', function(e) {
  var target = e.target;
  var addBtn = target.closest && target.closest('.btn-add');
  if (addBtn) {
    var id = Number(addBtn.dataset.id);
    addToCart(id);
    return;
  }
  var rateEl = target.closest && target.closest('[data-rate]');
  if (rateEl) {
    var idR = Number(rateEl.getAttribute('data-id'));
    var rate = Number(rateEl.getAttribute('data-rate'));
    // Update ratings state and only refresh stars/average in this card
    rateCoffee(idR, rate);
    var cardEl = rateEl.closest && rateEl.closest('.card');
    if (cardEl) {
      var starsWrap = cardEl.querySelector('.stars-wrap');
      var avgEl = cardEl.querySelector('.avg-rating');
      if (starsWrap && avgEl) { updateStarsAndAverage(idR, starsWrap, avgEl); }
    }
    return;
  }
  var favEl = target.closest && target.closest('[data-fav-id]');
  if (favEl) {
    var fid = Number(favEl.getAttribute('data-fav-id'));
    // Toggle favorite in state only; update just the button UI and optionally remove card if filtering favorites-only
    var nowFav = toggleFavorite(fid);
    favEl.setAttribute('aria-pressed', nowFav ? 'true' : 'false');
    favEl.innerHTML = nowFav ? '<i class="bi bi-heart-fill"></i>' : '<i class="bi bi-heart"></i>';
    if (favoritesOnly && !nowFav) {
      var cardToRemove = favEl.closest && favEl.closest('.card');
      if (cardToRemove && cardToRemove.parentNode) { cardToRemove.parentNode.removeChild(cardToRemove); }
    }
    return;
  }
  var detailsEl = target.closest && target.closest('[data-details-id]');
  if (detailsEl) {
    var did = Number(detailsEl.getAttribute('data-details-id'));
    openDetailsModal(did);
    return;
  }
});

cartItemsEl.addEventListener('click', function(e) {
  const target = e.target;
  if (!target || !target.dataset) return;
  const id = Number(target.dataset.id);
  if (target.dataset.action === 'inc') changeQty(id, 1);
  if (target.dataset.action === 'dec') changeQty(id, -1);
  if (target.dataset.action === 'remove') removeItem(id);
});

cartButton.addEventListener('click', openCart);
closeCartBtn.addEventListener('click', closeCart);
cartBackdrop.addEventListener('click', closeCart);
clearCartBtn.addEventListener('click', clearCart);
checkoutBtn.addEventListener('click', function() {
  alert('Checkout is a placeholder. Implement payment flow here.');
});

var detailsTitleEl = document.getElementById('details-title');
var detailsImageEl = document.getElementById('details-image');
var detailsDescEl = document.getElementById('details-desc');
var detailsCategoryEl = document.getElementById('details-category');
var detailsPriceEl = document.getElementById('details-price');
var detailsAddBtn = document.getElementById('details-add');
var detailsModalInstance = null;
var modalSelectedId = null;

function ensureModalInstance() {
  if (!detailsModalInstance && window.bootstrap && bootstrap.Modal) {
    var modalEl = document.getElementById('detailsModal');
    detailsModalInstance = new bootstrap.Modal(modalEl);
  }
}
function openDetailsModal(id) {
  var prod = coffeeData.find(function(p){ return p.id === id; });
  if (!prod) return;
  modalSelectedId = id;
  detailsTitleEl.textContent = prod.name;
  detailsImageEl.src = prod.image;
  detailsImageEl.alt = prod.name;
  if (detailsImageEl.setAttribute) { detailsImageEl.setAttribute('loading', 'lazy'); }
  detailsDescEl.textContent = prod.description;
  detailsCategoryEl.textContent = prod.category;
  detailsPriceEl.textContent = formatPrice(prod.price);
  ensureModalInstance();
  if (detailsModalInstance) detailsModalInstance.show();
}
if (detailsAddBtn) {
  detailsAddBtn.addEventListener('click', function(){
    if (modalSelectedId != null) { addToCart(modalSelectedId); }
  });
}

function rateCoffee(id, value) {
  if (!ratings[id]) ratings[id] = { total: 0, count: 0 };
  ratings[id].total += value;
  ratings[id].count += 1;
  saveRatings(ratings);
  // Do not re-render entire list; UI is updated in-place by caller
}
function getAverageRating(id) {
  var r = ratings[id];
  if (!r || r.count === 0) return 0;
  return r.total / r.count;
}
function getRatingCount(id) {
  var r = ratings[id];
  return r ? r.count : 0;
}
function updateStarsAndAverage(id, starsWrap, avgEl) {
  var avg = getAverageRating(id);
  var rounded = Math.round(avg);
  var children = starsWrap.children;
  for (var i = 0; i < children.length; i++) {
    var icon = children[i].querySelector('i');
    if (!icon) continue;
    if (i < rounded) {
      icon.className = 'bi bi-star-fill';
      icon.style.color = '#f5b301';
    } else {
      icon.className = 'bi bi-star';
      icon.style.color = '#ccc';
    }
  }
  var count = getRatingCount(id);
  if (count === 0) {
    avgEl.textContent = '';
  } else {
    avgEl.textContent = 'Average Rating: ' + avg.toFixed(1);
  }
}

function toggleFavorite(id) {
  var idx = favorites.indexOf(id);
  var nowFav;
  if (idx === -1) { favorites.push(id); nowFav = true; }
  else { favorites.splice(idx, 1); nowFav = false; }
  saveFavorites(favorites);
  return nowFav;
}


function setDailyOffer() {
  var today = new Date();
  var dayKey = today.getFullYear() + '-' + (today.getMonth()+1) + '-' + today.getDate();
  var saved = localStorage.getItem('dailyOffer');
  var data = saved ? JSON.parse(saved) : null;
  if (!data || data.day !== dayKey) {
    var options = [5, 10, 15, 20];
    var pick = options[Math.floor(Math.random() * options.length)];
    data = { day: dayKey, percent: pick };
    localStorage.setItem('dailyOffer', JSON.stringify(data));
  }
  if (offerBox) offerBox.textContent = 'Today\'s Offer: Get ' + data.percent + '% off on any coffee!';
}

// INIT
function init() {
  loadCoffeesFromJSON().finally(function(){
    renderFilters();
    renderCards(); // All cards appear by default here
  });

  setDailyOffer();

  // Load and show cart
  loadCart();
  renderCart();
}
init();
// Adds a blur effect when scrolling down
window.addEventListener("scroll", function() {
  const navbar = document.querySelector(".navbar");
  if (window.scrollY > 50) {
    navbar.classList.add("scrolled");
  } else {
    navbar.classList.remove("scrolled");
  }
});

// Function: Scroll to top when arrow button clicked
const backToTopBtn = document.getElementById('back-to-top');
window.addEventListener('scroll', function(){
  if (!backToTopBtn) return;
  if (window.scrollY > 200) { backToTopBtn.classList.add('show'); }
  else { backToTopBtn.classList.remove('show'); }
});
if (backToTopBtn) {
  backToTopBtn.addEventListener('click', function(){
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// Image fade-in when loaded
window.addEventListener('load', function(){
  document.querySelectorAll('.card img').forEach(function(img){
    if (img.complete) img.classList.add('loaded');
    else img.addEventListener('load', function(){ img.classList.add('loaded'); });
  });
  // Footer year
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  // Gallery lightbox
  var galleryModalImg = document.getElementById('gallery-modal-img');
  var galleryModal = null;
  if (window.bootstrap && bootstrap.Modal) {
    var el = document.getElementById('galleryModal');
    if (el) galleryModal = new bootstrap.Modal(el);
  }
  document.querySelectorAll('#gallery img').forEach(function(g){
    g.addEventListener('click', function(){
      if (!galleryModalImg) return;
      galleryModalImg.src = g.src;
      galleryModalImg.alt = g.alt || '';
      if (galleryModal) galleryModal.show();
    });
  });

  // Newsletter signup basic handling
  var newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function(e){
      e.preventDefault();
      var emailInput = document.getElementById('newsletter-email');
      if (!emailInput) return;
      var email = (emailInput.value || '').trim();
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      var btn = newsletterForm.querySelector('button[type="submit"]');
      if (!ok) {
        emailInput.classList.add('is-invalid');
        setTimeout(function(){ emailInput.classList.remove('is-invalid'); }, 1000);
        return;
      }
      var prev = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Subscribing...'; }
      var saved = JSON.parse(localStorage.getItem('newsletterSubs') || '[]');
      if (saved.indexOf(email) === -1) saved.push(email);
      localStorage.setItem('newsletterSubs', JSON.stringify(saved));
      setTimeout(function(){
        if (btn) { btn.textContent = 'Subscribed!'; }
        setTimeout(function(){ if (btn) { btn.disabled = false; btn.textContent = prev || 'Subscribe'; } }, 1200);
        newsletterForm.reset();
      }, 500);
    });
  }

  // Scroll reveal animations
  var revealEls = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(function(el){ io.observe(el); });
  } else {
    // Fallback
    revealEls.forEach(function(el){ el.classList.add('revealed'); });
  }
});
