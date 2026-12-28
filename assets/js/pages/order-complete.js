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
  if (!order || !order.lines || (orderId && order.order_id !== orderId)) {
    root.innerHTML = '' +
      '<div class="empty-state">' +
        '<h2>找不到訂單</h2>' +
        '<p>' + (orderId ? '這個瀏覽器沒有訂單 <code>' + esc(orderId) + '</code>。' : '這個瀏覽器還沒有下過訂單。') + '</p>' +
        '<a class="btn btn-primary-teal" href="/products/">去逛逛</a>' +
      '</div>';
    return;
  }

  var rows = order.lines.map(function (line) {
    return '<li><span class="summary-name">' + esc(line.name) +
      (line.variant ? '<small>' + esc(line.variant) + '</small>' : '') + '<small>x ' + line.count + '</small></span>' +
      '<span class="text-nowrap">' + formatPrice(line.total) + '</span></li>';
  }).join('');

  root.innerHTML = '' +
    '<div class="panel text-center">' +
      '<div class="success-icon"><i class="fas fa-check-circle"></i></div>' +
      '<h1 class="h3">訂單已成立，謝謝您的購買！</h1>' +
      '<p class="text-muted mb-0">訂單編號 <strong id="order-id">' + esc(order.order_id) + '</strong></p>' +
    '</div>' +
    '<div class="panel">' +
      '<h2 class="panel-title">訂單明細</h2>' +
      '<ul class="list-unstyled summary-list">' + rows + '</ul>' +
      '<div class="summary-row"><span>商品小計</span><span>' + formatPrice(order.subtotal) + '</span></div>' +
      '<div class="summary-row"><span>運費</span><span>' + (order.shipping_fee ? formatPrice(order.shipping_fee) : '免運') + '</span></div>' +
      '<div class="summary-total"><span>合計</span><span>' + formatPrice(order.total) + '</span></div>' +
      '<hr class="my-3">' +
      '<dl class="row mb-0">' +
        '<dt class="col-sm-3">收件人</dt><dd class="col-sm-9">' + esc(order.customer.name) + '</dd>' +
        '<dt class="col-sm-3">Email</dt><dd class="col-sm-9">' + esc(order.customer.email) + '</dd>' +
        '<dt class="col-sm-3">手機</dt><dd class="col-sm-9">' + esc(order.customer.phone) + '</dd>' +
        '<dt class="col-sm-3">配送方式</dt><dd class="col-sm-9">' + esc(order.shipping_method) + '</dd>' +
        '<dt class="col-sm-3">地址 / 門市</dt><dd class="col-sm-9">' + esc(order.customer.address) + '</dd>' +
        '<dt class="col-sm-3">付款方式</dt><dd class="col-sm-9">' + esc(order.payment) + '</dd>' +
        '<dt class="col-sm-3">下單時間</dt><dd class="col-sm-9">' + esc(new Date(order.created_at).toLocaleString('zh-TW')) + '</dd>' +
      '</dl>' +
    '</div>' +
    '<div class="text-center"><a class="btn btn-primary-teal" href="/products/">繼續購物</a></div>';
})();
