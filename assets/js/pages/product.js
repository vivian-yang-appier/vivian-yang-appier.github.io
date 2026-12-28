/* Product detail: /product/?id=1 */
(function () {
  var product = getProduct(getParam('id'));
  var root = document.getElementById('product-detail');

  if (!product) {
    root.innerHTML = '' +
      '<div class="empty-state">' +
        '<h2>找不到商品</h2>' +
        '<p>沒有 id 為 <code>' + esc(getParam('id') || '(空白)') + '</code> 的商品。</p>' +
        '<a class="btn btn-primary-teal" href="/products/">回到商品列表</a>' +
      '</div>';
    document.getElementById('related-section').style.display = 'none';
    return;
  }

  document.title = product.name + ' | ALBUM LAB';
  var soldOut = product.status === 'soldout';
  var selectedVersion = product.versions[0] || '';

  var tags = '<span class="tag tag-info">超取滿' + formatPrice(FREE_SHIPPING_THRESHOLD) + '免運</span>';
  if (product.status === 'preorder') tags += '<span class="tag tag-preorder">PRE-ORDER</span>';
  if (soldOut) tags += '<span class="tag tag-muted">已售完</span>';

  var versionsHtml = '';
  if (product.versions.length) {
    versionsHtml = '' +
      '<div class="detail-label">版本</div>' +
      '<div class="option-list" id="version-options">' +
        product.versions.map(function (v) {
          return '<button type="button" class="option-btn' + (v === selectedVersion ? ' selected' : '') + '" data-version="' + esc(v) + '"' +
            (soldOut ? ' disabled' : '') + '>' + esc(v) + '</button>';
        }).join('') +
      '</div>';
  }

  var releaseNote = product.status === 'preorder'
    ? '預購商品，預計 ' + esc(product.releaseDate) + ' 發行後依訂單順序出貨。'
    : '發行日：' + esc(product.releaseDate);

  root.innerHTML = '' +
    '<nav aria-label="breadcrumb"><ol class="breadcrumb">' +
      '<li class="breadcrumb-item"><a href="/">首頁</a></li>' +
      '<li class="breadcrumb-item"><a href="/products/?category=' + product.category + '">' + esc(getCategoryName(product.category)) + '</a></li>' +
      '<li class="breadcrumb-item active" aria-current="page">' + esc(product.artist) + '</li>' +
    '</ol></nav>' +
    '<div class="row">' +
      '<div class="col-md-6 mb-4">' +
        '<div class="detail-img-wrap"><img class="detail-img" src="' + esc(product.image) + '" alt="' + esc(product.name) + '">' +
          (soldOut ? '<span class="img-status">已售完</span>' : '') + '</div>' +
      '</div>' +
      '<div class="col-md-6 detail-info">' +
        '<h1>' + esc(product.name) + '</h1>' +
        '<div class="tag-row">' + tags + '</div>' +
        '<div class="detail-price">' + priceHtml(product) + '</div>' +
        versionsHtml +
        '<div class="detail-label">數量</div>' +
        '<div class="qty-stepper">' +
          '<button type="button" data-step="-1" aria-label="減少"' + (soldOut ? ' disabled' : '') + '>&minus;</button>' +
          '<input id="qty" type="number" min="1" value="1" aria-label="數量"' + (soldOut ? ' disabled' : '') + '>' +
          '<button type="button" data-step="1" aria-label="增加"' + (soldOut ? ' disabled' : '') + '>+</button>' +
        '</div>' +
        '<div class="detail-actions">' +
          (soldOut
            ? '<button type="button" class="btn btn-block btn-soldout" disabled>已售完</button>'
            : '<button type="button" class="btn btn-outline-teal" id="add-to-cart">加入購物車</button>' +
              '<button type="button" class="btn btn-primary-teal" id="buy-now">立即結帳</button>') +
        '</div>' +
        '<div class="detail-section">' +
          '<div class="detail-section-title">付款與運送方式</div>' +
          '<p>超商取貨、宅配到府；超取滿 ' + formatPrice(FREE_SHIPPING_THRESHOLD) + ' 免運，未滿酌收運費 ' + formatPrice(SHIPPING_FEE) + '。</p>' +
        '</div>' +
        '<div class="detail-section">' +
          '<div class="detail-section-title">商品資訊</div>' +
          '<p>' + releaseNote + '<br>商品編號：' + product.id + '</p>' +
        '</div>' +
      '</div>' +
    '</div>';

  // Version buttons
  var versionBox = document.getElementById('version-options');
  if (versionBox) {
    versionBox.addEventListener('click', function (event) {
      var btn = event.target.closest('.option-btn');
      if (!btn || btn.disabled) return;
      selectedVersion = btn.getAttribute('data-version');
      var all = versionBox.querySelectorAll('.option-btn');
      for (var i = 0; i < all.length; i++) all[i].classList.toggle('selected', all[i] === btn);
    });
  }

  // Quantity stepper
  var qty = document.getElementById('qty');
  root.addEventListener('click', function (event) {
    var step = event.target.closest('[data-step]');
    if (!step) return;
    qty.value = Math.max(1, (Number(qty.value) || 1) + Number(step.getAttribute('data-step')));
  });

  function addToCart() {
    return Cart.add(product.id, selectedVersion, qty.value);
  }

  if (!soldOut) {
    document.getElementById('add-to-cart').addEventListener('click', function () {
      if (addToCart()) {
        showToast('已加入購物車：' + esc(product.name) + (selectedVersion ? '（' + esc(selectedVersion) + '）' : '') +
          ' <a href="/cart/">查看購物車</a>');
      }
    });
    document.getElementById('buy-now').addEventListener('click', function () {
      if (!addToCart()) return;
      this.disabled = true;
      // Give the SDK a moment to send the event before the page changes.
      setTimeout(function () { location.href = '/checkout/'; }, 600);
    });
  }

  var related = PRODUCTS.filter(function (p) {
    return p.id !== product.id && (p.artist === product.artist || p.category === product.category);
  }).sort(function (a, b) {
    return (b.artist === product.artist) - (a.artist === product.artist);
  }).slice(0, 4);
  document.getElementById('related-products').innerHTML = related.map(function (p) { return productCardHtml(p); }).join('');

  Tracking.event('product_viewed', {
    product_name: product.name,
    product_id: product.id,
    product_price: product.price,
    category: product.category
  });
})();
