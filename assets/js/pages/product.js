/* Product detail: /product/?id=1 */
(function () {
  var product = getProduct(getParam('id'));
  var root = document.getElementById('product-detail');

  if (!product) {
    root.innerHTML = '' +
      '<div class="empty-state">' +
        '<h2>Product not found</h2>' +
        '<p>No product has id <code>' + esc(getParam('id') || '(none)') + '</code>.</p>' +
        '<a class="default-btn" href="/products/">Back to products</a>' +
      '</div>';
    return;
  }

  document.title = product.name + ' | Shopping Mall';
  var categoryUrl = '/products/?category=' + product.category;

  root.innerHTML = '' +
    '<nav aria-label="breadcrumb"><ol class="breadcrumb">' +
      '<li class="breadcrumb-item"><a href="/">Home</a></li>' +
      '<li class="breadcrumb-item"><a href="' + categoryUrl + '">' + esc(getCategoryName(product.category)) + '</a></li>' +
      '<li class="breadcrumb-item active" aria-current="page">' + esc(product.name) + '</li>' +
    '</ol></nav>' +
    '<div class="panel"><div class="row">' +
      '<div class="col-md-6"><img class="detail-img" src="' + esc(product.image) + '" alt="' + esc(product.name) + '"></div>' +
      '<div class="col-md-6 detail-info">' +
        '<h1>' + esc(product.name) + '</h1>' +
        '<div class="detail-meta">' +
          '<span class="badge badge-light">' + esc(getCategoryName(product.category)) + '</span> ' +
          '<span>(' + product.rating.toFixed(1) + ') <i class="fa fa-star"></i></span> ' +
          '<span class="text-muted">Product ID: ' + product.id + '</span>' +
        '</div>' +
        '<div class="detail-price">' + formatPrice(product.price) + '</div>' +
        '<div class="form-inline detail-actions">' +
          '<label class="mr-2" for="qty">Qty</label>' +
          '<input id="qty" type="number" min="1" value="1" class="form-control mr-3 qty-input">' +
          '<button type="button" class="default-btn" data-add-to-cart="' + product.id + '" data-qty-input="#qty">Add to cart</button>' +
        '</div>' +
        '<a class="btn btn-outline-dark mt-3" href="/cart/">Go to cart</a>' +
      '</div>' +
    '</div></div>';

  var related = PRODUCTS.filter(function (p) {
    return p.category === product.category && p.id !== product.id;
  });
  document.getElementById('related-products').innerHTML = related.map(productCardHtml).join('');

  Tracking.event('product_viewed', {
    product_name: product.name,
    product_id: product.id,
    product_price: product.price,
    category: product.category
  });
})();
