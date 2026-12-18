# Quraishi Perfumes — WordPress + WooCommerce site

A luxury perfume catalogue where customers order through WhatsApp. There is no online payment, no customer account and no checkout page. The owner runs everything from WordPress / WooCommerce on a phone.

## What is in this folder

| Path | What it is |
| --- | --- |
| `theme/quraishi-perfumes/` | The custom WordPress theme. This is the product. |
| `dist/quraishi-perfumes.zip` | The same theme, zipped, ready to upload in WordPress. |
| `docs/INSTALL.md` | How to put the site live on hosting. |
| `docs/OWNER-GUIDE.md` | Plain-language guide for the shop owner (phone). |
| `tools/` | Scripts for a local test site. Never upload these. |
| `local/` | The local test WordPress (throwaway). Never upload this. |

## Architecture

- **WordPress** is the CMS. **WooCommerce** holds products, prices, stock, categories, variations and the cart.
- **One lightweight custom theme** does the design and the WhatsApp ordering. No page-builder is required and no extra plugin is needed for WhatsApp.
- **No separate admin panel.** Shop settings live in the WordPress Customizer under **Shop Settings** (WhatsApp number, contact details, homepage text and images).
- **WhatsApp ordering, payments ready for later.** Shop Settings → Ordering has an "Ordering mode". In the default "WhatsApp only" mode, payment gateways are switched off, the checkout page redirects to the cart, and the checkout API is blocked. "WhatsApp and online payment" turns the WooCommerce checkout back on, but only once at least one payment method is enabled (`qp_online_checkout()` in `inc/whatsapp.php`).

### Theme layout

```
theme/quraishi-perfumes/
  functions.php            loads the modules below
  inc/helpers.php          settings access, wa.me link builder, icons
  inc/setup.php            theme supports, menus, CSS/JS loading
  inc/customizer.php       every owner-editable setting
  inc/woocommerce.php      catalogue filters, product fields, layout hooks
  inc/whatsapp.php         order messages, buttons, no-checkout rules
  inc/seo.php              meta description, Open Graph, Store schema, robots
  inc/newsletter.php       email sign-up stored in WordPress
  inc/activation.php       one-time setup: categories, attributes, pages, menus
  front-page.php           homepage
  woocommerce/             product card, shop listing, product page
  page-templates/          Contact, Collections
  assets/css/main.css      design system and all styles
  assets/js/site.js        menus, filters, WhatsApp messages, cart behaviour
```

### Brand images

The gold logo is in `brand/quraishi-logo-original.webp`. `php tools/make-brand-images.php brand/quraishi-logo-original.webp` cuts it out and writes `theme/quraishi-perfumes/assets/img/brand/` (transparent logo, "Q" icons in 32, 180 and 512 px, a 1200x630 link preview) plus the theme's `screenshot.png`. Run it again if the client sends a sharper logo file. A logo or Site Icon uploaded in WordPress takes priority over these.

The homepage hero shows `assets/img/brand/hero-bottle-440.webp` / `-760.webp`, cropped from `brand/hero-bottle-original.webp` (a transparent bottle render; the crop leaves out the generator's corner mark). A Main Banner image set in Shop Settings replaces it.

### How product data maps to WooCommerce

| Shown on site | Where the owner enters it |
| --- | --- |
| Name, description, photos, gallery | Standard product fields |
| Price, sale price, stock | Standard product fields |
| Sizes (50ml, 100ml…) with their own prices | Variations using the **Size** attribute |
| Brand | **Brands** (built into WooCommerce) |
| Gender, Fragrance Family, Concentration | Product **Attributes** (created automatically) |
| Top / Middle / Base notes | Three text fields on the product (General tab) |
| Collections (Men's, Women's, Unisex, Attars) | Product **Categories** |
| "Signature selection" on homepage | The **Featured** star on a product |
| "Recommended fragrances" | **Upsells** on the product, or same fragrance family automatically |

### WhatsApp ordering

- **Product page:** sizes are tap buttons showing each size's price, and the price at the top follows the chosen size. "Order via WhatsApp" builds a message with product, chosen size, price, quantity and link, then opens `wa.me/<number>?text=…`. On phones an order bar is visible from the start and steps aside while the main button is on screen. A "Share this perfume" link opens the phone's share sheet (WhatsApp share as fallback).
- **Cart:** customers add several perfumes, change quantities, then "Order all via WhatsApp" sends one message with every line and the total. On phones a bottom bar shows item count, total and the order button. The cart stays saved until the customer clears it.
- **Product cards:** tap anywhere on a card to open the perfume; one small bag icon adds simple products to the cart. A WhatsApp button per card is optional (Shop Settings → Ordering).
- **Everywhere:** floating WhatsApp button (hidden on phones while an order bar is showing).
- The site never says an order was sent or confirmed. The customer presses send in WhatsApp.

## Tested locally

Run on a local WordPress 6.x + WooCommerce test site with placeholder demo products:

- Homepage, shop, category, product, cart, contact, collections, policy pages and 404 all load; 35 internal links crawled with no broken links.
- Filters (category, brand, gender, fragrance type, concentration, price, on sale, featured), search and all sort orders return the right products.
- Product WhatsApp message carries product, size, price, quantity and link; changing size or quantity changes the message.
- Cart WhatsApp message lists every item and the total; changing a quantity or removing an item updates it.
- Checkout redirects to the cart; no payment gateways are available; checkout API returns 403. With "WhatsApp and online payment" chosen but no payment method enabled, this stays the same; with Cash on delivery enabled, checkout opens and the cart shows a checkout button.
- Size buttons, price update, order bar, cart bar (including after quantity changes), filter bottom sheet and sort chips checked at phone size.
- No horizontal scrolling, no JavaScript errors and no visible text under 12 px on home, shop, two product pages, cart and contact at 320, 375, 768, 1024, 1280 and 1366 px.
- Product and Store structured data, Open Graph tags and meta descriptions are present.

Not tested here (needs the real hosting and a real phone): the WooCommerce mobile app, LiteSpeed Cache, an SEO plugin, and opening real WhatsApp chats with the owner's number.

## Run the local test site

This is a WordPress (PHP) site, so it needs PHP, not Node. `npm run dev` is only a shortcut that starts PHP's built-in server; there is nothing to `npm install`.

```bash
npm run dev
```

Leave that terminal open while you work, and press Ctrl+C to stop. Edits to `theme/quraishi-perfumes/` show on refresh.

After changing the theme, rebuild the upload zip with `npm run zip`.

Then open http://localhost:8765 — the admin login is in `local/LOCAL-LOGIN.txt`.

**On a phone:** start with `npm run phone` instead of `npm run dev`, connect the phone to the same Wi-Fi as the Mac, and open `http://<Mac's Wi-Fi address>:8765` (find the address with `ipconfig getifaddr en0`). Anyone on that Wi-Fi can open it while it runs, so use `npm run dev` on shared or public Wi-Fi. WhatsApp buttons open real WhatsApp on the phone, so do not press send in tests unless the number is your own.

The demo perfumes are placeholders for testing only. Remove them with `php tools/local-demo.php remove`. They are not part of the theme and are never installed on the live site.

### First time after cloning this repo

The `local/` test site is not stored in git (it holds a local password and secret keys). To rebuild it:

```bash
mkdir -p local && cd local
curl -sLO https://wordpress.org/latest.zip && unzip -q latest.zip && rm latest.zip
curl -sLO https://downloads.wordpress.org/plugin/woocommerce.latest-stable.zip && unzip -q woocommerce.latest-stable.zip -d wordpress/wp-content/plugins && rm woocommerce.latest-stable.zip
curl -sLO https://downloads.wordpress.org/plugin/sqlite-database-integration.latest-stable.zip && unzip -q sqlite-database-integration.latest-stable.zip -d wordpress/wp-content/plugins && rm sqlite-database-integration.latest-stable.zip
cd ..
php tools/local-install.php
php tools/local-demo.php
npm run dev
```

A new admin password is written to `local/LOCAL-LOGIN.txt`.
