/*
 * Product catalog: the single source of product data for every page.
 * To add a product, add one entry here. It then shows up in the product
 * list, gets its own page at /product/?id=<id>, and can be added to the cart.
 */
var CATEGORIES = [
  { id: 'men', name: 'Men' },
  { id: 'women', name: 'Women' },
  { id: 'watch', name: 'Watch' }
];

var PRODUCTS = [
  { id: 1,  name: 'Oxford Shirts',      category: 'men',   price: 1200, rating: 4.9, image: '/img/men-1.jpg' },
  { id: 2,  name: 'Short-Sleeve Shirt', category: 'men',   price: 800,  rating: 4.9, image: '/img/men-2.jpg' },
  { id: 3,  name: 'Cuban Collar Shirt', category: 'men',   price: 499,  rating: 4.9, image: '/img/men-3.jpg' },
  { id: 4,  name: 'T-shirt',            category: 'men',   price: 700,  rating: 3.9, image: '/img/men-4.jpg' },
  { id: 5,  name: 'Tunic',              category: 'women', price: 459,  rating: 4.4, image: '/img/women-1.jpg' },
  { id: 6,  name: 'Culotte Dress',      category: 'women', price: 2459, rating: 4.4, image: '/img/women-2.jpg' },
  { id: 7,  name: 'Babydoll',           category: 'women', price: 1159, rating: 4.0, image: '/img/women-3.jpg' },
  { id: 8,  name: 'Wrap Around',        category: 'women', price: 4059, rating: 4.4, image: '/img/women-4.jpg' },
  { id: 9,  name: 'Huawei Watch Buds',  category: 'watch', price: 4059, rating: 4.4, image: '/img/watch-1.jpg' },
  { id: 10, name: 'Fire Boltt Dazzle',  category: 'watch', price: 1999, rating: 4.4, image: '/img/watch-2.jpg' },
  { id: 11, name: 'Google Pixel Watch', category: 'watch', price: 2059, rating: 4.4, image: '/img/watch-3.jpg' },
  { id: 12, name: 'Titan Power',        category: 'watch', price: 459,  rating: 4.4, image: '/img/watch-4.jpg' }
];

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
