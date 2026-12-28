/* Checkout: /checkout/ */
(function () {
  var form = document.getElementById('checkout-form');
  var summary = document.getElementById('order-summary');
  var lines = Cart.lines();

  if (!lines.length) {
    document.getElementById('checkout-content').innerHTML = '' +
      '<div class="col-12"><div class="empty-state">' +
        '<h2>購物車是空的</h2>' +
        '<p>請先把商品加入購物車再結帳。</p>' +
        '<a class="btn btn-primary-teal" href="/products/">去逛逛</a>' +
      '</div></div>';
    return;
  }

  var subtotal = Cart.subtotal();
  var fee = shippingFee(subtotal);
  var total = subtotal + fee;

  summary.innerHTML = '' +
    '<ul class="list-unstyled summary-list">' +
      lines.map(function (line) {
        return '<li><img src="' + esc(line.product.image) + '" alt="">' +
          '<span class="summary-name">' + esc(line.product.name) +
          (line.variant ? '<small>' + esc(line.variant) + '</small>' : '') +
          '<small>x ' + line.count + '</small></span>' +
          '<span class="text-nowrap">' + formatPrice(line.total) + '</span></li>';
      }).join('') +
    '</ul>' +
    '<div class="summary-row"><span>商品小計</span><span>' + formatPrice(subtotal) + '</span></div>' +
    '<div class="summary-row"><span>運費</span><span>' + (fee ? formatPrice(fee) : '免運') + '</span></div>' +
    '<div class="summary-total"><span>合計</span><span>' + formatPrice(total) + '</span></div>' +
    '<a href="/cart/" class="small">修改購物車</a>';

  Tracking.event('checkout_initiated', {
    num_products: Cart.totalCount(),
    total_amount: total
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
      shipping_method: data.get('shipping'),
      payment: data.get('payment'),
      lines: lines.map(function (line) {
        return {
          id: line.product.id, name: line.product.name, variant: line.variant,
          price: line.product.price, count: line.count, total: line.total
        };
      }),
      subtotal: subtotal,
      shipping_fee: fee,
      total: total
    };
    localStorage.setItem('lastOrder', JSON.stringify(order));

    order.lines.forEach(function (line) {
      Tracking.event('product_purchased', {
        order_id: order.order_id,
        product_name: line.name,
        product_id: line.id,
        product_variant: line.variant,
        product_price: line.price,
        product_count: line.count
      });
    });
    Tracking.event('checkout_completed', {
      order_id: order.order_id,
      num_products: Cart.totalCount(),
      total_amount: order.total,
      shipping_fee: order.shipping_fee,
      shipping_method: order.shipping_method,
      payment_method: order.payment
    });

    Cart.clear();

    // Give the SDK a moment to send the events before the page changes.
    var btn = document.getElementById('place-order');
    btn.disabled = true;
    btn.textContent = '訂單送出中…';
    setTimeout(function () {
      window.location.href = '/order-complete/?order_id=' + encodeURIComponent(order.order_id);
    }, 1000);
  });
})();
