/* Product list: /products/  /products/?category=men  /products/?q=shirt */
(function () {
  var category = getParam('category');
  if (category && !CATEGORIES.some(function (c) { return c.id === category; })) {
    category = null;
  }

  // Category tabs; each one is its own URL.
  var tabs = [{ id: null, name: 'All' }].concat(CATEGORIES);
  document.getElementById('category-tabs').innerHTML = tabs.map(function (c) {
    var href = c.id ? '/products/?category=' + c.id : '/products/';
    return '<li class="' + (c.id === category ? 'current' : '') + '"><a href="' + href + '">' + c.name + '</a></li>';
  }).join('');

  document.getElementById('list-title').textContent = category ? getCategoryName(category) : 'All Products';
  document.title = (category ? getCategoryName(category) : 'All Products') + ' | Shopping Mall';

  var inCategory = PRODUCTS.filter(function (p) { return !category || p.category === category; });
  var grid = document.getElementById('product-grid');
  var notFound = document.getElementById('not_found');
  var search = document.getElementById('search_field');

  function render() {
    var keyword = (search ? search.value : '').trim().toLowerCase();
    var shown = inCategory.filter(function (p) {
      return !keyword || p.name.toLowerCase().indexOf(keyword) >= 0;
    });
    grid.innerHTML = shown.map(productCardHtml).join('');
    notFound.style.display = shown.length ? 'none' : 'block';
  }

  // The header search box filters this page as you type.
  if (search) search.addEventListener('input', render);
  render();

  if (category) {
    Tracking.event('category_viewed', { category: category });
  }
})();
