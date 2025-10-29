// App data source
// Coffee items will be loaded from coffees.json. Define a safe fallback array.
let coffeeData = [];
const defaultCoffeeData = [
  { id: 1, name: 'Espresso', description: 'Rich and intense, a classic shot of pure coffee energy.', image: 'images/img2.jfif', category: 'Hot', price: 2.5 },
  { id: 2, name: 'Cappuccino', description: 'Smooth espresso topped with velvety steamed milk foam.', image: 'images/img3.jpg', category: 'Hot', price: 3.5 },
  { id: 3, name: 'Latte', description: 'Creamy and comforting, with steamed milk blended with espresso.', image: 'images/img4.jpg', category: 'Hot', price: 3.75 },
  { id: 4, name: 'Cold Brew', description: 'Cold steeped for a smooth, mellow flavor sensation.', image: 'images/img5.jpg', category: 'Cold', price: 4.0 },
  { id: 5, name: 'Mocha', description: 'Chocolate and espresso come together for a delicious treat.', image: 'images/img6.webp', category: 'Hot', price: 4.25 },
  { id: 6, name: 'Americano', description: 'Espresso diluted with hot water for a smoother taste.', image: 'images/img2.jfif', category: 'Hot', price: 3.0 }
];

// DOM references
const coffeeCardsContainer = document.getElementById('coffee-cards');
const categoryFiltersEl = document.getElementById('category-filters');
const sortSelect = document.getElementById('sort-select');
const searchInput = document.getElementById('search-input');
const showFavoritesSwitch = document.getElementById('show-favorites');
const offerBox = document.getElementById('daily-offer');
const greetingEl = document.getElementById('greeting');

let selectedCategory = 'All';
let sortOption = 'default';
let searchText = '';
let favoritesOnly = false;

// Favorites stored in localStorage (array of IDs)
function loadFavorites() {
  var raw = localStorage.getItem('favorites');
  return raw ? JSON.parse(raw) : [];
}
function saveFavorites(favs) {
  localStorage.setItem('favorites', JSON.stringify(favs));
}
var favorites = loadFavorites();

// Ratings stored in localStorage as object: { [id]: { total: number, count: number } }
function loadRatings() {
  var raw = localStorage.getItem('ratings');
  return raw ? JSON.parse(raw) : {};
}
function saveRatings(r) { localStorage.setItem('ratings', JSON.stringify(r)); }
var ratings = loadRatings();

// Using fetch() to load JSON file with coffee data (beginner JSON/fetch example)
function loadCoffeesFromJSON() {
  // Try to fetch; if it fails (e.g., running from file://), we keep default data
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

// Apply search, category filter, favorites, and sorting
function applyFiltersAndSort(list) {
  let out = list.slice();

  // Using DOM input to filter by name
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

// Helper
function formatPrice(n) { return n.toFixed(2); }

// Render product cards
function renderCards() {
  // Used DOM manipulation to display all cards by default
  coffeeCardsContainer.innerHTML = '';
  const list = applyFiltersAndSort(coffeeData);

  list.forEach(function(coffee){
    const card = document.createElement('div');
    card.className = 'card';

    // Badge logic: Hot (category), New (recent id), Popular (higher price)
    var badgeText = '';
    if (coffee.category === 'Hot') badgeText = 'Hot';
    if (coffee.id >= 5) badgeText = badgeText || 'New';
    if (coffee.price >= 4.0) badgeText = badgeText || 'Popular';

    const img = document.createElement('img');
    img.src = coffee.image;
    img.alt = coffee.name;
    img.loading = 'lazy'; // performance: lazy-load product images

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

    // Rating UI (1-5 stars) - Beginner arrays, events, localStorage
    var starsWrap = document.createElement('div');
    // Build 5 clickable stars
    for (var s = 1; s <= 5; s++) {
      var starBtn = document.createElement('button');
      // Use Bootstrap Icons for stars
      starBtn.innerHTML = '<i class="bi bi-star"></i>';
      starBtn.style.background = 'transparent';
      starBtn.style.border = 'none';
      starBtn.style.cursor = 'pointer';
      starBtn.setAttribute('data-id', String(coffee.id));
      starBtn.setAttribute('data-rate', String(s));
      starsWrap.appendChild(starBtn);
    }
    var avgEl = document.createElement('div');
    avgEl.style.color = '#6f4e37';
    avgEl.style.fontSize = '0.9rem';

    // Favorite toggle
    var favBtn = document.createElement('button');
    favBtn.className = 'btn btn-sm ' + (favorites.indexOf(coffee.id) !== -1 ? 'btn-warning' : 'btn-outline-warning');
    favBtn.textContent = (favorites.indexOf(coffee.id) !== -1 ? '★ Favorite' : '☆ Favorite');
    favBtn.setAttribute('data-fav-id', String(coffee.id));

    const footer = document.createElement('div');
    footer.className = 'card-footer';

    const price = document.createElement('span');
    price.className = 'price';
    price.textContent = '$' + formatPrice(coffee.price);

    const btn = document.createElement('button');
    btn.className = 'btn-add';
    btn.textContent = 'Add to Cart';
    btn.dataset.id = String(coffee.id);

    // Details button (Bootstrap modal)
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

    coffeeCardsContainer.appendChild(card);

    // Fixed missing updateStarsAndAverage() function
    updateStarsAndAverage(coffee.id, starsWrap, avgEl);
  });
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

// Sort dropdown
// Sort by dropdown using array sort()
sortSelect.addEventListener('change', function(e) {
  sortOption = e.target.value;
  renderCards();
});

// Single dropdown controls all sorting (A–Z, Z–A, Price)

// Search input: show only matching cards, clear to show all
if (searchInput) searchInput.addEventListener('input', function(){
  searchText = searchInput.value || '';
  renderCards();
});

// Favorites switch
if (showFavoritesSwitch) showFavoritesSwitch.addEventListener('change', function(){
  favoritesOnly = showFavoritesSwitch.checked;
  renderCards();
});

// Contact form submission - Save data to localStorage
// Form data saved to localStorage
const contactForm = document.getElementById('contact-form');
const formSuccessMsg = document.getElementById('form-success');

contactForm.addEventListener('submit', function(event) {
  event.preventDefault();

  // Inline validation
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

  // Show loading spinner and disable button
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

  // Small delay to show spinner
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

  // Display user's name after form submit
  updateGreetingFromContact();
});

// Smooth scrolling for nav links
document.querySelectorAll('.nav-links a').forEach(function(anchor){
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const targetID = this.getAttribute('href').substring(1);
    document.getElementById(targetID).scrollIntoView({behavior: 'smooth'});
    // Close mobile menu after click
    var nav = document.getElementById('primary-navigation');
    var toggle = document.getElementById('nav-toggle');
    if (nav && nav.classList.contains('open')) {
      nav.classList.remove('open');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    }
  });
});

// Mobile nav toggle
var navToggleBtn = document.getElementById('nav-toggle');
if (navToggleBtn) {
  navToggleBtn.addEventListener('click', function(){
    var nav = document.getElementById('primary-navigation');
    if (!nav) return;
    var opened = nav.classList.toggle('open');
    navToggleBtn.setAttribute('aria-expanded', opened ? 'true' : 'false');
  });
}

// Active nav link on scroll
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

// CART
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

// Card actions: add to cart, rate, favorite, details
coffeeCardsContainer.addEventListener('click', function(e) {
  var target = e.target;
  // Add to cart (robust for inner spans/icons)
  var addBtn = target.closest && target.closest('.btn-add');
  if (addBtn) {
    var id = Number(addBtn.dataset.id);
    addToCart(id);
    return;
  }
  // Rating: find any element with data-rate
  var rateEl = target.closest && target.closest('[data-rate]');
  if (rateEl) {
    var idR = Number(rateEl.getAttribute('data-id'));
    var rate = Number(rateEl.getAttribute('data-rate'));
    rateCoffee(idR, rate);
    return;
  }
  // Favorite toggle
  var favEl = target.closest && target.closest('[data-fav-id]');
  if (favEl) {
    var fid = Number(favEl.getAttribute('data-fav-id'));
    toggleFavorite(fid);
    return;
  }
  // Details button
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

// DETAILS MODAL (Bootstrap)
var detailsTitleEl = document.getElementById('details-title');
var detailsImageEl = document.getElementById('details-image');
var detailsDescEl = document.getElementById('details-desc');
var detailsCategoryEl = document.getElementById('details-category');
var detailsPriceEl = document.getElementById('details-price');
var detailsAddBtn = document.getElementById('details-add');
var detailsModalInstance = null;
var modalSelectedId = null;

function ensureModalInstance() {
  // Create Bootstrap modal instance once
  if (!detailsModalInstance && window.bootstrap && bootstrap.Modal) {
    var modalEl = document.getElementById('detailsModal');
    detailsModalInstance = new bootstrap.Modal(modalEl);
  }
}
function openDetailsModal(id) {
  // Show Coffee Details Popup (Bootstrap 5 modal)
  var prod = coffeeData.find(function(p){ return p.id === id; });
  if (!prod) return;
  modalSelectedId = id;
  detailsTitleEl.textContent = prod.name;
  detailsImageEl.src = prod.image;
  detailsImageEl.alt = prod.name;
  // optional: let browser lazily load modal image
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

// RATING SYSTEM
function rateCoffee(id, value) {
  if (!ratings[id]) ratings[id] = { total: 0, count: 0 };
  ratings[id].total += value;
  ratings[id].count += 1;
  saveRatings(ratings);
  renderCards(); // Re-render to update average and stars color
}
// Fixed missing updateStarsAndAverage() function
function getAverageRating(id) {
  var r = ratings[id];
  if (!r || r.count === 0) return 0;
  return r.total / r.count;
}
function updateStarsAndAverage(id, starsWrap, avgEl) {
  // Update icon classes and colors based on average rating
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
  avgEl.textContent = 'Average Rating: ' + (avg ? avg.toFixed(1) : 'No ratings yet');
}

// FAVORITES
function toggleFavorite(id) {
  var idx = favorites.indexOf(id);
  if (idx === -1) { favorites.push(id); } else { favorites.splice(idx, 1); }
  saveFavorites(favorites);
  renderCards();
}


// DAILY DISCOUNT OFFER
// Fixed missing setDailyOffer() function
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

// GREETING FROM CONTACT FORM NAME
function updateGreetingFromContact() {
  var raw = localStorage.getItem('contactFeedback');
  if (!raw) { if (greetingEl) greetingEl.textContent = 'Tell us about your coffee love in the contact form!'; return; }
  var list = JSON.parse(raw);
  if (!list || list.length === 0) { if (greetingEl) greetingEl.textContent = 'Tell us about your coffee love in the contact form!'; return; }
  var last = list[list.length - 1];
  if (last && last.name) { if (greetingEl) greetingEl.textContent = 'Welcome back, ' + last.name + '! Grab your favorite brew.'; }
}

// INIT
function init() {
  // JSON Update Example with fetch(): always render all products by default
  loadCoffeesFromJSON().finally(function(){
    renderFilters();
    renderCards(); // All cards appear by default here
  });

  // Daily offer 
  setDailyOffer();


  // Greeting from saved contact name
  updateGreetingFromContact();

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
});
