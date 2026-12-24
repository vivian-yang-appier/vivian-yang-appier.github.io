/* Order complete: /order-complete/?order_id=ORD-... */
(function () {
  var root = document.getElementById('order-content');
  var orderId = getParam('order_id');
  var order = null;
  try {
    order = JSON.parse(localStorage.getItem('lastOrder'));
  } catch (e) {
    order = null;
  }

  // With no order_id in the URL, show the last order placed in this browser.
  if (!order || (orderId && order.order_id !== orderId)) {
    root.innerHTML = '' +
      '<div class="empty-state">' +
        '<h2>No order found</h2>' +
        '<p>' + (orderId ? 'Order <code>' + esc(orderId) + '</code> was not placed in this browser.' :
          'No order has been placed in this browser yet.') + '</p>' +
        '<a class="default-btn" href="/products/">Browse products</a>' +
      '</div>';
    return;
  }

  var rows = order.lines.map(function (line) {
    return '<li><span>' + esc(line.name) + ' &times; ' + line.count + '</span><span>' + formatPrice(line.total) + '</span></li>';
  }).join('');

  root.innerHTML = '' +
    '<div class="panel text-center">' +
      '<div class="success-icon"><i class="fas fa-check-circle"></i></div>' +
      '<h1>Thank you for your order!</h1>' +
      '<p class="text-muted">Order ID <strong id="order-id">' + esc(order.order_id) + '</strong></p>' +
    '</div>' +
    '<div class="panel">' +
      '<h2 class="h5">Order details</h2>' +
      '<ul class="list-unstyled summary-list">' + rows + '</ul>' +
      '<div class="summary-total"><span>Total</span><span>' + formatPrice(order.total) + '</span></div>' +
      '<hr class="my-3">' +
      '<dl class="row mb-0">' +
        '<dt class="col-sm-3">Name</dt><dd class="col-sm-9">' + esc(order.customer.name) + '</dd>' +
        '<dt class="col-sm-3">Email</dt><dd class="col-sm-9">' + esc(order.customer.email) + '</dd>' +
        '<dt class="col-sm-3">Phone</dt><dd class="col-sm-9">' + esc(order.customer.phone) + '</dd>' +
        '<dt class="col-sm-3">Address</dt><dd class="col-sm-9">' + esc(order.customer.address) + '</dd>' +
        '<dt class="col-sm-3">Payment</dt><dd class="col-sm-9">' + esc(order.payment) + '</dd>' +
        '<dt class="col-sm-3">Placed at</dt><dd class="col-sm-9">' + esc(new Date(order.created_at).toLocaleString()) + '</dd>' +
      '</dl>' +
    '</div>' +
    '<div class="text-center"><a class="default-btn" href="/products/">Continue shopping</a></div>';
})();
