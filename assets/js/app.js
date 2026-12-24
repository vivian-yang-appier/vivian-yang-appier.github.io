/*
 * Shared code for every page: tracking, cart, header/footer, helpers.
 * Load after catalog.js and before the page's own script.
 */

/* ---------- Tracking ---------- */
/*
 * The Appier SDK is loaded by GTM, so `appier` may not exist yet when a page
 * first runs. Calls made before then are queued here and sent once it shows up,
 * instead of throwing and breaking the page.
 */
var Tracking = (function () {
  var pending = [];
  var timer = null;
  var waited = 0;
  var POLL_MS = 200;
  var MAX_WAIT_MS = 15000;

  function sdkReady() {
    return typeof window.appier === 'function';
  }

  function flush() {
    while (pending.length) {
      window.appier.apply(window, pending.shift());
    }
  }

  function waitForSdk() {
    if (timer) return;
    timer = setInterval(function () {
      waited += POLL_MS;
      if (sdkReady()) {
        clearInterval(timer);
        timer = null;
        flush();
      } else if (waited >= MAX_WAIT_MS) {
        clearInterval(timer);
        timer = null;
        console.warn('[appier] SDK not found after ' + MAX_WAIT_MS / 1000 + 's; ' +
          pending.length + ' call(s) not sent. Check the GTM tag that loads the SDK.');
      }
    }, POLL_MS);
  }

  function call(args) {
    if (sdkReady()) {
      flush();
      window.appier.apply(window, args);
    } else {
      pending.push(args);
      waitForSdk();
    }
  }

  return {
    event: function (name, params) {
      console.log('[appier] event:', name, params || {});
      call(params ? ['event', name, params] : ['event', name]);
    },
    identify: function (attributes) {
      console.log('[appier] identify:', attributes);
      call(['identify', attributes]);
    }
  };
})();

/* ---------- Cart ---------- */
/* Stored in localStorage as [{ id, count }]; names and prices come from the catalog. */
var Cart = (function () {
  var KEY = 'shoppingCart';

  function load() {
    var raw;
    try {
      raw = JSON.parse(localStorage.getItem(KEY)) || [];
    } catch (e) {
      raw = [];
    }
    // Drop anything that is not a known product (including carts saved by the old one-page site).
    return raw.filter(function (item) {
      return item && getProduct(item.id) && item.count > 0;
    });
  }

  function save(items) {
    localStorage.setItem(KEY, JSON.stringify(items));
    updateCartBadge();
  }

  function find(items, id) {
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) return i;
    }
    return -1;
  }

  return {
    add: function (id, qty) {
      id = Number(id);
      qty = Math.max(1, Number(qty) || 1);
      var product = getProduct(id);
      if (!product) return;
      var items = load();
      var i = find(items, id);
      if (i >= 0) {
        items[i].count += qty;
      } else {
        items.push({ id: id, count: qty });
        i = items.length - 1;
      }
      save(items);
      Tracking.event('product_added_to_cart', {
        product_name: product.name,
        product_id: product.id,
        product_price: product.price,
        product_count: items[i].count
      });
    },

    setCount: function (id, count) {
      id = Number(id);
      count = Math.floor(Number(count));
      if (!(count > 0)) {
        this.remove(id);
        return;
      }
      var items = load();
      var i = find(items, id);
      if (i < 0) return;
      items[i].count = count;
      save(items);
    },

    remove: function (id) {
      id = Number(id);
      var items = load();
      var i = find(items, id);
      if (i < 0) return;
      var product = getProduct(id);
      items.splice(i, 1);
      save(items);
      Tracking.event('removed_from_cart', {
        product_name: product.name,
        product_id: product.id
      });
    },

    clear: function () {
      save([]);
    },

    /* Cart lines with product details and line totals. */
    lines: function () {
      return load().map(function (item) {
        var product = getProduct(item.id);
        return {
          product: product,
          count: item.count,
          total: product.price * item.count
        };
      });
    },

    totalCount: function () {
      return load().reduce(function (sum, item) { return sum + item.count; }, 0);
    },

    totalPrice: function () {
      return this.lines().reduce(function (sum, line) { return sum + line.total; }, 0);
    }
  };
})();

/* ---------- Helpers ---------- */
function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function formatPrice(amount) {
  return '₹ ' + Number(amount).toLocaleString('en-IN');
}

function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function productCardHtml(p) {
  var url = '/product/?id=' + p.id;
  return '' +
    '<div class="col-lg-3 col-md-4 col-sm-6">' +
      '<div class="featured-item">' +
        '<div class="featured-item-img">' +
          '<a href="' + url + '"><img src="' + esc(p.image) + '" alt="' + esc(p.name) + '"></a>' +
        '</div>' +
        '<div class="content">' +
          '<h3><a href="' + url + '">' + esc(p.name) + '</a></h3>' +
          '<hr>' +
          '<div class="content-in">' +
            '<h4>' + formatPrice(p.price) + '</h4>' +
            '<span>(' + p.rating.toFixed(1) + ')<i class="fa fa-star"></i></span>' +
          '</div>' +
          '<hr>' +
          '<div class="featured-content-list">' +
            '<button type="button" class="default-btn" data-add-to-cart="' + p.id + '">Add to cart</button>' +
            '<a class="details-link" href="' + url + '">Details</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
}

var toastTimer = null;
function showToast(html) {
  var el = document.getElementById('site-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'site-toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.innerHTML = html;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2500);
}

/* ---------- Header & footer ---------- */
var SITE_PAGES = [
  { path: '/',                label: 'Home' },
  { path: '/products/',       label: 'Products' },
  { path: '/product/?id=1',   label: 'Product detail' },
  { path: '/cart/',           label: 'Cart' },
  { path: '/checkout/',       label: 'Checkout' },
  { path: '/order-complete/', label: 'Order complete' }
];

function updateCartBadge() {
  var badges = document.querySelectorAll('.cart-count');
  var count = Cart.totalCount();
  for (var i = 0; i < badges.length; i++) {
    badges[i].textContent = count;
  }
}

function renderHeader() {
  var el = document.getElementById('site-header');
  if (!el) return;
  var page = document.body.getAttribute('data-page');
  var category = getParam('category');

  function navItem(href, label, active) {
    return '<li class="nav-item' + (active ? ' active' : '') + '">' +
      '<a class="nav-link" href="' + href + '">' + label + '</a></li>';
  }

  var items = navItem('/', 'Home', page === 'home') +
    navItem('/products/', 'All Products', page === 'products' && !category);
  CATEGORIES.forEach(function (c) {
    items += navItem('/products/?category=' + c.id, c.name, page === 'products' && category === c.id);
  });

  var q = page === 'products' ? (getParam('q') || '') : '';

  el.innerHTML = '' +
    '<nav class="navbar navbar-expand-lg navbar-dark fixed-top bg-dark">' +
      '<a class="navbar-brand" href="/"><strong>Shopping</strong></a>' +
      '<button class="navbar-toggler" type="button" data-toggle="collapse" data-target="#navbarSupportedContent" ' +
        'aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">' +
        '<span class="navbar-toggler-icon"></span>' +
      '</button>' +
      '<div class="collapse navbar-collapse" id="navbarSupportedContent">' +
        '<ul class="navbar-nav mr-auto">' + items + '</ul>' +
        '<form class="form-inline my-2 my-lg-0" action="/products/" method="get" role="search">' +
          '<input class="form-control mr-sm-2" type="search" name="q" id="search_field" ' +
            'placeholder="Search" aria-label="Search" value="' + esc(q) + '">' +
        '</form>' +
        '<a href="/cart/" class="btn btn-success my-2 my-sm-0" aria-label="Cart">' +
          '<i class="fas fa-shopping-cart"></i> <span class="cart-count">0</span>' +
        '</a>' +
      '</div>' +
    '</nav>';
}

function renderFooter() {
  var el = document.getElementById('site-footer');
  if (!el) return;
  var links = SITE_PAGES.map(function (p) {
    return '<a href="' + p.path + '">' + p.label + ' <code>' + esc(p.path) + '</code></a>';
  }).join('');
  el.innerHTML = '' +
    '<footer class="site-footer">' +
      '<div class="container">' +
        '<div class="footer-title">Test pages</div>' +
        '<div class="footer-links">' + links + '</div>' +
        '<div class="footer-path">Current URL: <code>' + esc(location.pathname + location.search) + '</code></div>' +
      '</div>' +
    '</footer>';
}

/* "Add to cart" buttons anywhere on any page. */
document.addEventListener('click', function (event) {
  var btn = event.target.closest('[data-add-to-cart]');
  if (!btn) return;
  event.preventDefault();
  var id = Number(btn.getAttribute('data-add-to-cart'));
  var qtyInput = btn.getAttribute('data-qty-input') && document.querySelector(btn.getAttribute('data-qty-input'));
  var qty = qtyInput ? Number(qtyInput.value) : 1;
  Cart.add(id, qty);
  var product = getProduct(id);
  showToast(esc(product.name) + ' added to cart. <a href="/cart/">View cart</a>');
});

renderHeader();
renderFooter();
updateCartBadge();
