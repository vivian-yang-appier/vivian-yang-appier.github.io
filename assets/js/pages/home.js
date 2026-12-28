/* Home page: member form, new arrivals and pre-orders. */

// Same attributes as before: all three are always sent, even when empty.
function log() {
  var custom_attributes = {
    'email': document.getElementById('email').value,
    'username': document.getElementById('user').value,
    'birthday': document.getElementById('birthday').value
  };
  Tracking.identify(custom_attributes);
  showToast('已送出會員資料，內容可在瀏覽器 console 查看。');
}

document.getElementById('identify-form').addEventListener('submit', function (event) {
  event.preventDefault();
  log();
});

function byNewest(a, b) {
  return a.releaseDate < b.releaseDate ? 1 : a.releaseDate > b.releaseDate ? -1 : 0;
}

var newest = PRODUCTS.filter(function (p) { return p.status === 'available'; }).sort(byNewest).slice(0, 8);
document.getElementById('new-arrivals').innerHTML = newest.map(function (p) { return productCardHtml(p); }).join('');

var preorders = PRODUCTS.filter(function (p) { return p.status === 'preorder'; }).sort(byNewest).slice(0, 4);
document.getElementById('preorders').innerHTML = preorders.map(function (p) { return productCardHtml(p); }).join('');
