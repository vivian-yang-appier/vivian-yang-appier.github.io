/*
 * Product list:
 *   /products/                    all products
 *   /products/?category=boygroup  one category (boygroup, girlgroup, solo, goods)
 *   /products/?q=neon             search
 *   /products/?sort=price_asc     sort (newest, price_asc, price_desc)
 */
(function () {
  var SORTS = {
    newest:     { label: '最新上架',       fn: function (a, b) { return a.releaseDate < b.releaseDate ? 1 : a.releaseDate > b.releaseDate ? -1 : 0; } },
    price_asc:  { label: '價格：低到高',   fn: function (a, b) { return a.price - b.price; } },
    price_desc: { label: '價格：高到低',   fn: function (a, b) { return b.price - a.price; } }
  };

  var params = new URLSearchParams(location.search);
  var category = params.get('category');
  if (category && !CATEGORIES.some(function (c) { return c.id === category; })) category = null;
  var sort = SORTS[params.get('sort')] ? params.get('sort') : 'newest';
  var categoryName = category ? getCategoryName(category) : '全站商品';

  document.title = categoryName + ' | ALBUM LAB';
  document.getElementById('list-title').textContent = categoryName;
  document.getElementById('crumb-current').textContent = categoryName;

  // Build a URL to this page with some parameters changed.
  function urlWith(changes) {
    var next = new URLSearchParams(location.search);
    Object.keys(changes).forEach(function (k) {
      if (changes[k]) next.set(k, changes[k]); else next.delete(k);
    });
    var qs = next.toString();
    return '/products/' + (qs ? '?' + qs : '');
  }

  // Sidebar: each category is its own URL.
  var cats = [{ id: null, name: '全站商品' }].concat(CATEGORIES);
  document.getElementById('category-list').innerHTML = cats.map(function (c) {
    var count = PRODUCTS.filter(function (p) { return !c.id || p.category === c.id; }).length;
    return '<li><a class="' + (c.id === category ? 'active' : '') + '" href="' + urlWith({ category: c.id, q: null }) + '">' +
      esc(c.name) + '<span>' + count + '</span></a></li>';
  }).join('');

  var sortSelect = document.getElementById('sort-select');
  sortSelect.innerHTML = Object.keys(SORTS).map(function (k) {
    return '<option value="' + k + '"' + (k === sort ? ' selected' : '') + '>' + SORTS[k].label + '</option>';
  }).join('');
  sortSelect.addEventListener('change', function () {
    location.href = urlWith({ sort: sortSelect.value === 'newest' ? null : sortSelect.value });
  });

  var inCategory = PRODUCTS.filter(function (p) { return !category || p.category === category; }).sort(SORTS[sort].fn);
  var grid = document.getElementById('product-grid');
  var notFound = document.getElementById('not_found');
  var countEl = document.getElementById('result-count');
  var search = document.getElementById('search_field');

  function render() {
    var keyword = (search ? search.value : '').trim().toLowerCase();
    var shown = inCategory.filter(function (p) {
      return !keyword || p.name.toLowerCase().indexOf(keyword) >= 0;
    });
    grid.innerHTML = shown.map(function (p) { return productCardHtml(p, 'col-6 col-md-4'); }).join('');
    countEl.textContent = '共 ' + shown.length + ' 項商品';
    notFound.style.display = shown.length ? 'none' : 'block';
  }

  // The header search box filters this page as you type.
  if (search) search.addEventListener('input', render);
  render();

  if (category) {
    Tracking.event('category_viewed', { category: category });
  }
})();
