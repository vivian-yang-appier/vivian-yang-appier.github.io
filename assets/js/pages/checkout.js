/* Checkout: /checkout/ */
(function () {
  var form = document.getElementById('checkout-form');
  var summary = document.getElementById('order-summary');
  var lines = Cart.lines();

  if (!lines.length) {
    document.getElementById('checkout-content').innerHTML = '' +
      '<div class="col-12"><div class="empty-state">' +
        '<h2>Your cart is empty</h2>' +
        '<p>Add something to your cart before checking out.</p>' +
        '<a class="default-btn" href="/products/">Browse products</a>' +
      '</div></div>';
    return;
  }

  summary.innerHTML = '' +
    '<ul class="list-unstyled summary-list">' +
      lines.map(function (line) {
        return '<li><span>' + esc(line.product.name) + ' &times; ' + line.count + '</span>' +
          '<span>' + formatPrice(line.total) + '</span></li>';
      }).join('') +
    '</ul>' +
    '<div class="summary-total"><span>Total</span><span>' + formatPrice(Cart.totalPrice()) + '</span></div>' +
    '<a href="/cart/" class="small">Edit cart</a>';

  Tracking.event('checkout_initiated', {
    num_products: Cart.totalCount(),
    total_amount: Cart.totalPrice()
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      return;
    }

    var data = new FormData(form);
    var order = {
      order_id: 'ORD-' + Date.now(),
      created_at: new Date().toISOString(),
      customer: {
        name: data.get('name'),
        email: data.get('email'),
        phone: data.get('phone'),
        address: data.get('address')
      },
      payment: data.get('payment'),
      lines: lines.map(function (line) {
        return { id: line.product.id, name: line.product.name, price: line.product.price, count: line.count, total: line.total };
      }),
      total: Cart.totalPrice()
    };
    localStorage.setItem('lastOrder', JSON.stringify(order));

    order.lines.forEach(function (line) {
      Tracking.event('product_purchased', {
        order_id: order.order_id,
        product_name: line.name,
        product_id: line.id,
        product_price: line.price,
        product_count: line.count
      });
    });
    Tracking.event('checkout_completed', {
      order_id: order.order_id,
      num_products: Cart.totalCount(),
      total_amount: order.total,
      payment_method: order.payment
    });

    Cart.clear();

    // Give the SDK a moment to send the events before the page changes.
    var btn = document.getElementById('place-order');
    btn.disabled = true;
    btn.textContent = 'Placing order...';
    setTimeout(function () {
      window.location.href = '/order-complete/?order_id=' + encodeURIComponent(order.order_id);
    }, 1000);
  });
})();
