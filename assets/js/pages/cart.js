/* Cart: /cart/ */
(function () {
  var root = document.getElementById('cart-content');

  function render() {
    var lines = Cart.lines();
    if (!lines.length) {
      root.innerHTML = '' +
        '<div class="empty-state">' +
          '<h2>Your cart is empty</h2>' +
          '<a class="default-btn" href="/products/">Browse products</a>' +
        '</div>';
      return;
    }

    var rows = lines.map(function (line) {
      var p = line.product;
      return '' +
        '<tr>' +
          '<td><a class="cart-product" href="/product/?id=' + p.id + '">' +
            '<img src="' + esc(p.image) + '" alt="">' + esc(p.name) + '</a></td>' +
          '<td>' + formatPrice(p.price) + '</td>' +
          '<td><input type="number" min="0" class="form-control qty-input item-count" data-id="' + p.id + '" value="' + line.count + '"></td>' +
          '<td>' + formatPrice(line.total) + '</td>' +
          '<td><button type="button" class="btn btn-danger btn-sm delete-item" data-id="' + p.id + '" aria-label="Remove ' + esc(p.name) + '">&times;</button></td>' +
        '</tr>';
    }).join('');

    root.innerHTML = '' +
      '<div class="panel">' +
        '<div class="table-responsive">' +
          '<table class="table cart-table">' +
            '<thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Subtotal</th><th></th></tr></thead>' +
            '<tbody>' + rows + '</tbody>' +
          '</table>' +
        '</div>' +
        '<div class="cart-summary">' +
          '<button type="button" class="btn btn-outline-secondary clear-cart">Clear cart</button>' +
          '<div class="grand-total">Total (' + Cart.totalCount() + ' items): ' + formatPrice(Cart.totalPrice()) + '</div>' +
        '</div>' +
        '<div class="cart-actions">' +
          '<a class="btn btn-outline-dark" href="/products/">Continue shopping</a>' +
          '<a class="default-btn checkout" href="/checkout/">Checkout</a>' +
        '</div>' +
      '</div>';
  }

  root.addEventListener('click', function (event) {
    var del = event.target.closest('.delete-item');
    if (del) {
      Cart.remove(del.getAttribute('data-id'));
      render();
    } else if (event.target.closest('.clear-cart')) {
      Cart.clear();
      render();
    }
  });

  root.addEventListener('change', function (event) {
    if (event.target.classList.contains('item-count')) {
      Cart.setCount(event.target.getAttribute('data-id'), event.target.value);
      render();
    }
  });

  render();
})();
