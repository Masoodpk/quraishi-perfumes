# Installation and deployment

For the person setting up the live website. Takes about an hour.

## 1. What you need

- Hosting with **PHP 8.1 or newer**, MySQL/MariaDB and a free **SSL certificate (https)**. LiteSpeed hosting (for example Hostinger) is a good fit.
- A domain name pointed at the hosting.
- WordPress installed (most hosts have a one-click installer). Use a strong admin password.

## 2. Install plugins

In **Plugins → Add New**, install and activate:

| Plugin | Required? | Why |
| --- | --- | --- |
| **WooCommerce** | Yes | Products, stock, categories, cart |
| **Rank Math SEO** *or* **Yoast SEO** (one only) | Recommended | Titles, sitemap, search previews |
| **LiteSpeed Cache** | If the host runs LiteSpeed | Page cache and image optimisation |
| **UpdraftPlus** (or the host's backups) | Recommended | Scheduled backups |

Skip the WooCommerce setup wizard's payment and shipping steps. Do not install any payment plugin. Do not install a separate WhatsApp plugin; the theme handles it.

Elementor is **not required**. If you want it for extra pages (About, landing pages), the free version works with this theme. The homepage, shop and product pages are built into the theme and edited from Shop Settings.

## 3. Install the theme

1. **Appearance → Themes → Add New → Upload Theme**.
2. Choose `dist/quraishi-perfumes.zip`, then **Install** and **Activate**.
3. Open any dashboard page once. The theme then sets the shop up automatically:
   - currency INR (₹) with no decimals
   - product categories (Men's Perfumes, Women's Perfumes, Unisex Perfumes, Attars). Kept small on purpose for a new shop; add more later in Products → Categories.
   - product attributes: Size, Gender, Fragrance Family, Concentration
   - pages: Home, Collections, About Us, Contact Us, FAQ, Shipping Information, Return Policy, Terms and Conditions, Privacy Policy
   - the main menu and two footer menus
   - the cart page set up for WhatsApp ordering

   Nothing existing is overwritten.

## 4. Enter the shop details

Go to **Shop Settings** in the dashboard menu (it opens the Customizer).

1. **WhatsApp & Contact** → WhatsApp number with country code, digits only, for example `919876543210`. A dashboard warning stays visible until this is saved.
2. Email, phone, address, business hours, short shipping note.
3. **Social Media Links**.
4. **Homepage: Main Banner** → upload the hero photo, set heading and text.
5. Promo banners, About section, Why Choose Us, reviews, Instagram photos.
6. **Site Identity** (in the main Customizer list) → upload the logo and site icon.

Press **Publish**.

## 5. Check these settings

- **Settings → Permalinks** → "Post name" (the theme sets this if it was empty). Press Save once.
- **Settings → Reading** → make sure "Discourage search engines" is **unticked** when you go live.
- **WooCommerce → Settings → General** → store address, currency Indian rupee.
- **WooCommerce → Settings → Products → Inventory** → stock management on.
- Review the text of the Privacy Policy, Terms, Shipping and Return pages. They are sensible starting text, not legal advice; edit them to match how the shop really works.

## 6. Add products

See `OWNER-GUIDE.md`. Add at least a few products before launch, and set a category image for each main collection (**Products → Categories → edit → Thumbnail**) so the collection tiles on the homepage show photos.

## 7. SEO

With Rank Math or Yoast active:

- Run its setup wizard, choose "Online shop / Local business", enter the business name and logo.
- Submit the sitemap (`/sitemap_index.xml`) in Google Search Console.
- The theme stops printing its own meta tags automatically when one of these plugins is active, so there are no duplicates.

Already handled by the theme and WooCommerce: clean URLs, product structured data, store structured data, Open Graph tags, noindex on filtered pages and the cart, robots.txt rules for cart and checkout.

## 8. Performance (LiteSpeed Cache)

- Enable page cache. WooCommerce cart pages are excluded automatically.
- **Page Optimization** → turn on CSS and JS minify. Leave "JS combine" off at first; turn it on only if the site still works afterwards.
- **Image Optimization** → request a key and enable WebP.
- **Cache → ESI** → enable if the hosting supports it, so the newsletter form's security token stays fresh on cached pages. If ESI is unavailable, set the public cache TTL to 12 hours or less.
- The theme already lazy-loads images, serves responsive image sizes, loads its script deferred and ships one small CSS file.

Photo advice: upload product photos around 1200 px wide, JPG, under 300 KB each. Portrait (4:5) photos fit the product cards best.

## 9. Security checklist

- https everywhere (**Settings → General**: both addresses start with `https://`).
- Strong, unique admin password; do not use the username "admin".
- Keep WordPress, WooCommerce and plugins updated (enable auto-updates).
- Scheduled backups to off-site storage (UpdraftPlus to Google Drive works well).
- Remove plugins and themes that are not in use.
- Only install plugins from wordpress.org or the original vendor.

The theme itself: escapes all output, sanitises all input, uses nonces on the newsletter form and the clear-cart link, checks user capabilities on admin screens, uses no custom SQL and stores no credentials.

## 10. Owner's phone access

- **WooCommerce app** (Android / iOS): log in with the site address and the admin username and password. Needs https. Used for adding and editing products, prices, stock and photos.
- **Phone browser**: `https://your-domain/wp-admin` gives the full dashboard, including Shop Settings.

## 11. Pre-launch test (on a real phone)

1. Open a product, pick a size, set quantity 2, tap **Order via WhatsApp**. WhatsApp opens a chat with the shop's number and the message shows product, size, price, quantity and link.
2. Add two different perfumes to the cart, change a quantity, tap **Order all via WhatsApp**. The message lists both with the total.
3. Tap the floating WhatsApp button.
4. Try the menu, search and filters.
5. Add a test product from the WooCommerce app with a photo, then delete it.

## Updating the theme later

Upload the new zip the same way; WordPress offers to replace the current version. Shop settings, products and pages are stored in the database and are not affected.
