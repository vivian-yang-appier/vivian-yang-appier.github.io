# Shopping Mall test site

A static shop for testing Appier tracking (loaded through GTM `GTM-W88S8VXT`) and iOS Universal Links.
Served by GitHub Pages at https://vivian-yang-appier.github.io/.

## Pages

| URL | Page |
| --- | --- |
| `/` | Home: user info form (sends `identify`) and featured products |
| `/products/` | All products; `?category=men`, `?category=women`, `?category=watch`; `?q=<keyword>` to search |
| `/product/?id=<1-12>` | Product detail |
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
| `product_added_to_cart` | Add to cart | `product_name`, `product_id`, `product_price`, `product_count` (total of that product now in the cart) |
| `removed_from_cart` | Product removed from cart | `product_name`, `product_id` |
| `checkout_initiated` | Checkout opened with items in the cart | `num_products`, `total_amount` |
| `product_purchased` | Order placed, once per product | `order_id`, `product_name`, `product_id`, `product_price`, `product_count` |
| `checkout_completed` | Order placed | `order_id`, `num_products`, `total_amount`, `payment_method` |

## Files

```
index.html, products/, product/, cart/, checkout/, order-complete/, 404.html   pages
assets/js/catalog.js        product list: add or change products here
assets/js/app.js            tracking, cart (localStorage), header and footer
assets/js/pages/*.js        one script per page
assets/css/style.css
img/                        product images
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
