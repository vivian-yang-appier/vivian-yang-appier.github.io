/* Cart: /cart/ */
(function () {
  var root = document.getElementById('cart-content');

  function summaryHtml() {
    var subtotal = Cart.subtotal();
    var fee = shippingFee(subtotal);
    var gap = FREE_SHIPPING_THRESHOLD - subtotal;
    return '' +
      '<div class="summary-row"><span>商品小計</span><span>' + formatPrice(subtotal) + '</span></div>' +
      '<div class="summary-row"><span>運費</span><span>' + (fee ? formatPrice(fee) : '免運') + '</span></div>' +
      (gap > 0 ? '<div class="free-ship-hint">再買 ' + formatPrice(gap) + ' 即可享免運</div>' : '') +
      '<div class="summary-total"><span>合計</span><span>' + formatPrice(subtotal + fee) + '</span></div>';
  }

  function render() {
    var lines = Cart.lines();
    if (!lines.length) {
      root.innerHTML = '' +
        '<div class="empty-state">' +
          '<h2>購物車是空的</h2>' +
          '<a class="btn btn-primary-teal" href="/products/">去逛逛</a>' +
        '</div>';
      return;
    }

    var rows = lines.map(function (line) {
      var p = line.product;
      var key = 'data-id="' + p.id + '" data-variant="' + esc(line.variant) + '"';
      return '' +
        '<tr>' +
          '<td><a class="cart-product" href="/product/?id=' + p.id + '">' +
            '<img src="' + esc(p.image) + '" alt="">' +
            '<span><span class="cart-product-name">' + esc(p.name) + '</span>' +
            (line.variant ? '<span class="cart-variant">' + esc(line.variant) + '</span>' : '') +
            (p.status === 'preorder' ? '<span class="tag tag-preorder">PRE-ORDER</span>' : '') +
            '</span></a></td>' +
          '<td class="text-nowrap">' + formatPrice(p.price) + '</td>' +
          '<td><input type="number" min="0" class="form-control qty-input item-count" ' + key + ' value="' + line.count + '" aria-label="數量"></td>' +
          '<td class="text-nowrap">' + formatPrice(line.total) + '</td>' +
          '<td><button type="button" class="btn btn-link text-muted delete-item" ' + key + ' aria-label="刪除 ' + esc(p.name) + '">' +
            '<i class="fas fa-trash-alt"></i></button></td>' +
        '</tr>';
    }).join('');

    root.innerHTML = '' +
      '<div class="row">' +
        '<div class="col-lg-8">' +
          '<div class="panel">' +
            '<div class="table-responsive">' +
              '<table class="table cart-table">' +
                '<thead><tr><th>商品</th><th>單價</th><th>數量</th><th>小計</th><th></th></tr></thead>' +
                '<tbody>' + rows + '</tbody>' +
              '</table>' +
            '</div>' +
            '<button type="button" class="btn btn-outline-secondary btn-sm clear-cart">清空購物車</button>' +
          '</div>' +
        '</div>' +
        '<div class="col-lg-4">' +
          '<div class="panel">' +
            '<h2 class="panel-title">訂單摘要（' + Cart.totalCount() + ' 件）</h2>' +
            summaryHtml() +
            '<a class="btn btn-primary-teal btn-block checkout" href="/checkout/">前往結帳</a>' +
            '<a class="btn btn-outline-teal btn-block" href="/products/">繼續購物</a>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  root.addEventListener('click', function (event) {
    var del = event.target.closest('.delete-item');
    if (del) {
      Cart.remove(del.getAttribute('data-id'), del.getAttribute('data-variant'));
      render();
    } else if (event.target.closest('.clear-cart')) {
      Cart.clear();
      render();
    }
  });

  root.addEventListener('change', function (event) {
    var input = event.target;
    if (input.classList.contains('item-count')) {
      Cart.setCount(input.getAttribute('data-id'), input.getAttribute('data-variant'), input.value);
      render();
    }
  });

  render();
})();
