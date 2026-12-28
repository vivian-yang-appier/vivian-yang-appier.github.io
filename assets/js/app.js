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
/*
 * Stored in localStorage as [{ id, variant, count }]; names and prices come
 * from the catalog. One line per product + version.
 */
var Cart = (function () {
  var KEY = 'shoppingCart';

  function validVariant(product, variant) {
    return product.versions.length ? product.versions.indexOf(variant) >= 0 : variant === '';
  }

  function load() {
    var raw;
    try {
      raw = JSON.parse(localStorage.getItem(KEY)) || [];
    } catch (e) {
      raw = [];
    }
    // Drop anything that is not a known product and version (including carts saved by older versions of the site).
    return raw.filter(function (item) {
      var product = item && getProduct(item.id);
      return product && typeof item.variant === 'string' && validVariant(product, item.variant) && item.count > 0;
    });
  }

  function save(items) {
    localStorage.setItem(KEY, JSON.stringify(items));
    updateCartBadge();
  }

  function find(items, id, variant) {
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id && items[i].variant === variant) return i;
    }
    return -1;
  }

  return {
    add: function (id, variant, qty) {
      id = Number(id);
      variant = variant || '';
      qty = Math.max(1, Math.floor(Number(qty)) || 1);
      var product = getProduct(id);
      if (!product || product.status === 'soldout' || !validVariant(product, variant)) return false;
      var items = load();
      var i = find(items, id, variant);
      if (i >= 0) {
        items[i].count += qty;
      } else {
        items.push({ id: id, variant: variant, count: qty });
        i = items.length - 1;
      }
      save(items);
      Tracking.event('product_added_to_cart', {
        product_name: product.name,
        product_id: product.id,
        product_variant: variant,
        product_price: product.price,
        product_count: items[i].count
      });
      return true;
    },

    setCount: function (id, variant, count) {
      id = Number(id);
      count = Math.floor(Number(count));
      if (!(count > 0)) {
        this.remove(id, variant);
        return;
      }
      var items = load();
      var i = find(items, id, variant);
      if (i < 0) return;
      items[i].count = count;
      save(items);
    },

    remove: function (id, variant) {
      id = Number(id);
      var items = load();
      var i = find(items, id, variant);
      if (i < 0) return;
      var product = getProduct(id);
      items.splice(i, 1);
      save(items);
      Tracking.event('removed_from_cart', {
        product_name: product.name,
        product_id: product.id,
        product_variant: variant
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
          variant: item.variant,
          count: item.count,
          total: product.price * item.count
        };
      });
    },

    totalCount: function () {
      return load().reduce(function (sum, item) { return sum + item.count; }, 0);
    },

    subtotal: function () {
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
  return 'NT$' + Number(amount).toLocaleString('en-US');
}

function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function priceHtml(p) {
  return (p.originalPrice ? '<del class="price-original">' + formatPrice(p.originalPrice) + '</del>' : '') +
    '<div class="price">' + formatPrice(p.price) + '</div>';
}

function statusBadgeHtml(p) {
  if (p.status === 'preorder') return '<span class="tag tag-preorder">PRE-ORDER</span>';
  return '';
}

/*
 * A product card. Products with versions link to their page to pick one;
 * others can be added straight from the card.
 */
function productCardHtml(p, colClass) {
  var url = '/product/?id=' + p.id;
  var action;
  if (p.status === 'soldout') {
    action = '<span class="icon-btn disabled" title="已售完"><i class="fas fa-shopping-cart"></i></span>';
  } else if (p.versions.length) {
    action = '<a class="icon-btn" href="' + url + '" title="選擇版本"><i class="fas fa-shopping-cart"></i></a>';
  } else {
    action = '<button type="button" class="icon-btn" data-add-to-cart="' + p.id + '" title="加入購物車" aria-label="加入購物車">' +
      '<i class="fas fa-shopping-cart"></i></button>';
  }
  return '' +
    '<div class="' + (colClass || 'col-6 col-md-4 col-lg-3') + '">' +
      '<div class="product-card">' +
        '<a class="product-img" href="' + url + '">' +
          '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="lazy">' +
          (p.status === 'soldout' ? '<span class="img-status">已售完</span>' : '') +
        '</a>' +
        '<div class="product-body">' +
          '<div class="tag-row">' + statusBadgeHtml(p) + '</div>' +
          '<a class="product-name" href="' + url + '">' + esc(p.name) + '</a>' +
          '<div class="product-foot">' +
            // Keep an empty original-price line so prices line up across a row.
            '<div>' + (p.originalPrice ? '' : '<span class="price-original">&nbsp;</span>') + priceHtml(p) + '</div>' +
            action +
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
  { path: '/',                label: '首頁' },
  { path: '/products/',       label: '商品列表' },
  { path: '/product/?id=1',   label: '商品頁' },
  { path: '/cart/',           label: '購物車' },
  { path: '/checkout/',       label: '結帳' },
  { path: '/order-complete/', label: '訂單完成' }
];

function updateCartBadge() {
  var badges = document.querySelectorAll('.cart-count');
  var count = Cart.totalCount();
  for (var i = 0; i < badges.length; i++) {
    badges[i].textContent = count;
    badges[i].style.display = count ? '' : 'none';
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

  var items = navItem('/products/', '全站商品', page === 'products' && !category);
  CATEGORIES.forEach(function (c) {
    items += navItem('/products/?category=' + c.id, c.name, page === 'products' && category === c.id);
  });

  var q = page === 'products' ? (getParam('q') || '') : '';

  el.innerHTML = '' +
    '<div class="topbar">免運活動：全館超取滿 ' + formatPrice(FREE_SHIPPING_THRESHOLD) + ' 免運費</div>' +
    '<nav class="navbar navbar-expand-lg navbar-dark site-nav">' +
      '<a class="navbar-brand" href="/"><span class="brand-mark">ALBUM LAB</span><span class="brand-sub">測試商店</span></a>' +
      '<a href="/cart/" class="nav-cart d-lg-none ml-auto mr-3" aria-label="購物車">' +
        '<i class="fas fa-shopping-cart"></i><span class="cart-count">0</span>' +
      '</a>' +
      '<button class="navbar-toggler" type="button" data-toggle="collapse" data-target="#navbarSupportedContent" ' +
        'aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="切換選單">' +
        '<span class="navbar-toggler-icon"></span>' +
      '</button>' +
      '<div class="collapse navbar-collapse" id="navbarSupportedContent">' +
        '<ul class="navbar-nav mr-auto">' + items + '</ul>' +
        '<form class="nav-search my-2 my-lg-0" action="/products/" method="get" role="search">' +
          '<input class="form-control" type="search" name="q" id="search_field" ' +
            'placeholder="搜尋商品" aria-label="搜尋商品" value="' + esc(q) + '">' +
          '<button type="submit" aria-label="搜尋"><i class="fas fa-search"></i></button>' +
        '</form>' +
        '<a href="/cart/" class="nav-cart d-none d-lg-inline-block" aria-label="購物車">' +
          '<i class="fas fa-shopping-cart"></i><span class="cart-count">0</span>' +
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
        '<div class="footer-title">測試頁面</div>' +
        '<div class="footer-links">' + links + '</div>' +
        '<div class="footer-path">目前網址：<code>' + esc(location.pathname + location.search) + '</code></div>' +
        '<div class="footer-note">本站為測試用商店，藝人與商品皆為虛構，不會實際出貨或收款。</div>' +
      '</div>' +
    '</footer>';
}

/* Quick "add to cart" buttons on product cards (products without versions). */
document.addEventListener('click', function (event) {
  var btn = event.target.closest('[data-add-to-cart]');
  if (!btn) return;
  event.preventDefault();
  var product = getProduct(btn.getAttribute('data-add-to-cart'));
  if (product && Cart.add(product.id, '', 1)) {
    showToast('已加入購物車：' + esc(product.name) + ' <a href="/cart/">查看購物車</a>');
  }
});

renderHeader();
renderFooter();
updateCartBadge();
