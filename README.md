# ALBUM LAB test store

A static K-pop album shop for testing Appier tracking (loaded through GTM `GTM-W88S8VXT`) and iOS Universal Links.
Artists and albums are fictional; prices are in TWD. The UI is in Traditional Chinese.
Served by GitHub Pages at https://vivian-yang-appier.github.io/.

## Pages

| URL | Page |
| --- | --- |
| `/` | Home: member form (sends `identify`), new arrivals and pre-orders |
| `/products/` | All products; `?category=boygroup`, `girlgroup`, `solo`, `goods`; `?q=<keyword>` to search; `?sort=newest`, `price_asc`, `price_desc` |
| `/product/?id=<1-16>` | Product detail: version choice, quantity, add to cart, buy now |
| `/cart/` | Cart |
| `/checkout/` | Shipping form and order summary |
| `/order-complete/?order_id=<id>` | Order confirmation (last order placed in this browser) |
| any other path | `404.html` |

Every page's footer links to all the others, and shows the current URL.

## Events

Each call is also logged to the browser console. Calls made before GTM has loaded the SDK are queued and sent once it is there.

| Call | When | Parameters |
| --- | --- | --- |
| `identify` | Home form submit | `email`, `username`, `birthday` (always all three, even empty) |
| `category_viewed` | `/products/?category=...` opened | `category` |
| `product_viewed` | Product detail opened | `product_name`, `product_id`, `product_price`, `category` |
| `product_added_to_cart` | Add to cart or buy now | `product_name`, `product_id`, `product_variant`, `product_price`, `product_count` (total of that product and version now in the cart) |
| `removed_from_cart` | Product removed from cart | `product_name`, `product_id`, `product_variant` |
| `checkout_initiated` | Checkout opened with items in the cart | `num_products`, `total_amount` (including shipping) |
| `product_purchased` | Order placed, once per cart line | `order_id`, `product_name`, `product_id`, `product_variant`, `product_price`, `product_count` |
| `checkout_completed` | Order placed | `order_id`, `num_products`, `total_amount`, `shipping_fee`, `shipping_method`, `payment_method` |

`product_variant` is the album version (for example `Digipack 版`), or `""` for products without versions.
Shipping is free from NT$1,599, otherwise NT$60 (`FREE_SHIPPING_THRESHOLD` and `SHIPPING_FEE` in `catalog.js`).

## Test data

- Sold out (no add to cart): ids 4, 8, 16
- Pre-order: ids 2, 6, 10, 14
- No versions: ids 6, 8, 10, 12–16. Of these, 6, 10 and 12–15 can be added straight from a product card's cart icon; products with versions link to their page to pick one.

## Files

```
index.html, products/, product/, cart/, checkout/, order-complete/, 404.html   pages
assets/js/catalog.js        product list, categories and shipping rule: add or change products here
assets/js/app.js            tracking, cart (localStorage), header and footer
assets/js/pages/*.js        one script per page
assets/css/style.css
img/albums/                 cover art (SVG, made for this site); to use your own image, add it here and change `image` in catalog.js
qg-sw.4f4288602d6752bfa505.js       Appier web push service worker (must stay at the root)
.well-known/apple-app-site-association   Universal Links (all paths)
```

## Run locally

Pages use root-relative paths (`/assets/...`), so serve the folder instead of opening the file:

```
python3 -m http.server 8000
```

then open http://localhost:8000/.

Based on [add-to-cart-javascript](https://github.com/erajamanickam/add-to-cart-javascript) by Rajamanickam.
