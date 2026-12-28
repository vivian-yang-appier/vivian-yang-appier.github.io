/*
 * Product catalog: the single source of product data for every page.
 * Artists and albums are fictional; covers are in /img/albums/.
 *
 * To add a product, add one entry here. It then shows up in the product
 * list, gets its own page at /product/?id=<id>, and can be added to the cart.
 *
 *   price          selling price in TWD
 *   originalPrice  list price, shown crossed out (leave out for none)
 *   status         'available' | 'preorder' | 'soldout'
 *   versions       album versions to choose from (leave out for none)
 *   releaseDate    used by the 最新上架 sort
 */
var CATEGORIES = [
  { id: 'boygroup',  name: '韓國男團' },
  { id: 'girlgroup', name: '韓國女團' },
  { id: 'solo',      name: '韓國 Solo' },
  { id: 'goods',     name: '周邊商品' }
];

var PRODUCTS = [
  { id: 1,  artist: 'NEON HARBOR', title: '迷你五輯 [AFTERGLOW]',            category: 'boygroup',  price: 560,  originalPrice: 620,  status: 'available', releaseDate: '2026-12-20', image: '/img/albums/neon-harbor-afterglow.svg',        versions: ['Photobook A版', 'Photobook B版', 'Digipack 版'] },
  { id: 2,  artist: 'NEON HARBOR', title: '正規二輯 [NIGHT SIGNAL]',         category: 'boygroup',  price: 790,  originalPrice: 850,  status: 'preorder',  releaseDate: '2027-01-15', image: '/img/albums/neon-harbor-night-signal.svg',     versions: ['一般版', '限定版'] },
  { id: 3,  artist: 'SEVEN TIDES', title: '單曲三輯 [Salt & Sugar]',         category: 'boygroup',  price: 340,  originalPrice: 360,  status: 'available', releaseDate: '2026-11-28', image: '/img/albums/seven-tides-salt-and-sugar.svg',   versions: ['Lime ver.', 'Berry ver.'] },
  { id: 4,  artist: 'SEVEN TIDES', title: '迷你三輯 [BLUE HOUR]',            category: 'boygroup',  price: 530,  originalPrice: 560,  status: 'soldout',   releaseDate: '2026-09-02', image: '/img/albums/seven-tides-blue-hour.svg',        versions: ['Dawn ver.', 'Dusk ver.'] },
  { id: 5,  artist: 'MIRAE BLOOM', title: '迷你四輯 [PETAL CODE]',           category: 'girlgroup', price: 580,  originalPrice: 640,  status: 'available', releaseDate: '2026-12-10', image: '/img/albums/mirae-bloom-petal-code.svg',       versions: ['Petal ver.', 'Code ver.', 'Jewel 版'] },
  { id: 6,  artist: 'MIRAE BLOOM', title: '單曲一輯 [Firefly]',              category: 'girlgroup', price: 360,                      status: 'preorder',  releaseDate: '2027-01-08', image: '/img/albums/mirae-bloom-firefly.svg' },
  { id: 7,  artist: 'AURORA LANE', title: '正規一輯 [Daydream Atlas]',       category: 'girlgroup', price: 820,  originalPrice: 880,  status: 'available', releaseDate: '2026-10-30', image: '/img/albums/aurora-lane-daydream-atlas.svg',   versions: ['Atlas ver.', 'Dream ver.'] },
  { id: 8,  artist: 'AURORA LANE', title: '迷你二輯 [Polaroid Summer]',      category: 'girlgroup', price: 520,  originalPrice: 560,  status: 'soldout',   releaseDate: '2026-07-18', image: '/img/albums/aurora-lane-polaroid-summer.svg' },
  { id: 9,  artist: 'ORIVEN',      title: '迷你一輯 [MONOLOGUE]',            category: 'solo',      price: 540,  originalPrice: 580,  status: 'available', releaseDate: '2026-11-12', image: '/img/albums/oriven-monologue.svg',              versions: ['Archive 版', 'Photobook 版'] },
  { id: 10, artist: 'ORIVEN',      title: '數位單曲 [Cold Coffee] 實體版',   category: 'solo',      price: 299,                      status: 'preorder',  releaseDate: '2027-01-22', image: '/img/albums/oriven-cold-coffee.svg' },
  { id: 11, artist: 'LUMIEL',      title: '正規一輯 [Paper Planes]',         category: 'solo',      price: 760,  originalPrice: 800,  status: 'available', releaseDate: '2026-12-01', image: '/img/albums/lumiel-paper-planes.svg',           versions: ['Sky ver.', 'Paper ver.'] },
  { id: 12, artist: 'LUMIEL',      title: '迷你二輯 [LATE BLOOMER]',         category: 'solo',      price: 520,                      status: 'available', releaseDate: '2026-08-21', image: '/img/albums/lumiel-late-bloomer.svg' },
  { id: 13, artist: 'NEON HARBOR', title: '官方手燈 Ver.2',                  category: 'goods',     price: 1650, originalPrice: 1750, status: 'available', releaseDate: '2026-12-05', image: '/img/albums/neon-harbor-lightstick.svg' },
  { id: 14, artist: 'MIRAE BLOOM', title: "2027 SEASON'S GREETINGS",         category: 'goods',     price: 1480, originalPrice: 1570, status: 'preorder',  releaseDate: '2026-12-18', image: '/img/albums/mirae-bloom-season-greetings.svg' },
  { id: 15, artist: 'SEVEN TIDES', title: '官方寫真書 [TIDE LOG]',           category: 'goods',     price: 1200,                     status: 'available', releaseDate: '2026-10-05', image: '/img/albums/seven-tides-photobook.svg' },
  { id: 16, artist: 'AURORA LANE', title: '官方應援毛巾',                    category: 'goods',     price: 450,                      status: 'soldout',   releaseDate: '2026-06-30', image: '/img/albums/aurora-lane-slogan-towel.svg' }
];

/* Shipping: free from FREE_SHIPPING_THRESHOLD, otherwise SHIPPING_FEE. */
var FREE_SHIPPING_THRESHOLD = 1599;
var SHIPPING_FEE = 60;

PRODUCTS.forEach(function (p) {
  p.name = p.artist + ' – ' + p.title;
  p.versions = p.versions || [];
});

function getProduct(id) {
  id = Number(id);
  for (var i = 0; i < PRODUCTS.length; i++) {
    if (PRODUCTS[i].id === id) return PRODUCTS[i];
  }
  return null;
}

function getCategoryName(id) {
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === id) return CATEGORIES[i].name;
  }
  return id;
}

function shippingFee(subtotal) {
  return subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
}
