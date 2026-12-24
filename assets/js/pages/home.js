/* Home page: identify form and featured products. */

// Same attributes as the old one-page site: all three are always sent, even when empty.
function log() {
  var custom_attributes = {
    'email': document.getElementById('email').value,
    'username': document.getElementById('user').value,
    'birthday': document.getElementById('birthday').value
  };
  Tracking.identify(custom_attributes);
  showToast('Identify sent. See the browser console for the payload.');
}

document.getElementById('identify-form').addEventListener('submit', function (event) {
  event.preventDefault();
  log();
});

// One product from each category, then the next one, up to 4 cards.
var featured = [];
for (var round = 0; featured.length < 4 && round < PRODUCTS.length; round++) {
  CATEGORIES.forEach(function (c) {
    var inCategory = PRODUCTS.filter(function (p) { return p.category === c.id; });
    if (inCategory[round] && featured.length < 4) featured.push(inCategory[round]);
  });
}
document.getElementById('featured-products').innerHTML = featured.map(productCardHtml).join('');
