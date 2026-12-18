# Quraishi Perfumes — owner's guide

Everything here can be done from your phone. You never need to touch code.

You have two ways in:

- **WooCommerce app** — best for products, prices, stock and photos.
- **Phone browser** at `your-website/wp-admin` — the full dashboard. Use it for Shop Settings, pages, and anything the app does not show.

---

## How customers order

1. A customer opens a perfume and taps **Order via WhatsApp**, or adds several perfumes to the cart and taps **Order all via WhatsApp**.
2. WhatsApp opens on their phone with the order already typed: product names, sizes, prices, quantities and the total.
3. They press send. You receive it as a normal WhatsApp message.
4. You reply to confirm availability, payment and delivery.

The website does not take payment and does not record orders. Your WhatsApp chat is the order record.

---

## Add a new perfume (WooCommerce app)

1. Open the app → **Products** → **+**.
2. Choose **Simple physical product** (one size) or **Variable product** (several sizes with different prices).
3. Tap the photo area → **Take a photo** or **Choose from device**. The first photo is the main one. Add more for the gallery.
4. **Title**: the perfume name.
5. **Description**: tell the story of the fragrance.
6. **Price**: the regular price. To run an offer, add a **Sale price**; the site shows the old price crossed out and a discount badge.
7. **Inventory**: turn on stock tracking and enter the quantity. When it reaches 0 the site shows "Sold out".
8. **Categories**: tick Men's, Women's or Unisex Perfumes, and Attars for attars. A perfume can be in more than one.
9. **Short description**: one or two lines shown near the price.
10. Tap **Publish**.

### Sizes with different prices

1. Create the product as a **Variable product**.
2. **Add variation** → choose the attribute **Size** → pick the sizes (50ml, 100ml…). Type a new size if yours is not listed.
3. Open each variation and set its price and stock.
4. Publish.

Customers then choose a size on the product page, and the WhatsApp message carries the size they picked.

### Perfume details (brand, gender, notes)

These are easiest in the phone browser: **Products → tap the product → Edit**.

| Detail | Where |
| --- | --- |
| Brand | **Brands** box |
| Gender, Fragrance Family, Concentration | **Product data → Attributes** → add the attribute, pick the value, keep "Visible on the product page" ticked |
| Size of a single-size perfume | **Attributes → Size** |
| Top notes, Middle notes, Base notes | **Product data → General**, three boxes at the bottom. Separate notes with commas. |

Anything left empty simply does not appear on the page. In newer versions of the WooCommerce app the notes also appear under the product's **Custom fields** (`top_notes`, `middle_notes`, `base_notes`).

### Edit, hide or delete a perfume

- **Edit**: Products → tap the perfume → change anything → **Save**.
- **Change price or stock quickly**: tap the perfume → Price or Inventory.
- **Hide without deleting**: tap ⋮ → **Product settings** → Status → **Draft**. Set it back to Published to show it again.
- **Delete**: tap ⋮ → **Trash**.

---

## What controls the homepage

| Homepage part | How to change it |
| --- | --- |
| Signature selection | Mark a product as **Featured** (the star) |
| New arrivals | Automatic: the four newest perfumes |
| Men's / Women's / Unisex rows | Put products in those categories |
| Collection tiles | Shop Settings → Homepage: Featured Collections. The tile photo is the category's image. |

A row with no products hides itself.

---

## Categories

Phone browser: **Products → Categories**.

- **Add**: type a name, optionally upload a thumbnail, **Add new category**.
- **Rename / change photo**: tap the category → Edit.
- **Delete**: products are kept; they just leave that category.

The shop starts with four categories: **Men's Perfumes, Women's Perfumes, Unisex Perfumes, Attars**. Keep it that small while the range is small; a category with one or two perfumes looks empty. Add one (for example Gift Sets) only when it will hold at least four or five perfumes.

New categories appear in the shop filter and on the Collections page automatically. To add one to the top menu: **Appearance → Menus**. "Uncategorized" is WooCommerce's built-in fallback and is hidden from customers.

---

## Shop Settings (phone browser)

Dashboard → **Shop Settings**. Change something, then press **Publish**.

- **Ordering**
  - **How customers order:** keep **WhatsApp only** for now. Choose "WhatsApp and online payment" only after a payment plugin such as Razorpay is installed and tested. Until a payment method is switched on, the site stays WhatsApp-only, even if this option is chosen.
  - **Short facts beside the order button:** one per line, for example "Cash on delivery available". Use only things that are true. Leave empty to hide.
  - **Show a WhatsApp button on every product card:** off by default. Lists look cleaner on phones when customers tap a perfume first, then order from its page.
- **WhatsApp & Contact** — WhatsApp number (with country code, like `919876543210`), the greeting on order messages, email, address, business hours, a short shipping note.
- **Social Media Links** — Instagram, Facebook, YouTube.
- **Announcement Bar** — the thin black line at the very top. Leave empty to hide it.
- **Homepage: Main Banner** — the big photo, heading, text and button.
- **Homepage: Promo Banner 1 and 2** — photo, text and where the button goes. Banner 1 promotes Attars. Banner 2 is hidden until you give it a heading (use it later, for example for gift sets or a festival offer). Clear a heading to hide a banner.
- **Homepage: About Section** — photo and text.
- **Homepage: Why Choose Us** — four short points.
- **Homepage: Customer Reviews** — add up to three real reviews. Hidden until you add one.
- **Homepage: Instagram Showcase** — upload up to six photos from your Instagram.
- **Site Identity** (in the main list) — the gold Quraishi logo and "Q" tab icon are already built in. Upload a logo here only to replace them, and a **Site Icon** to replace the small "Q" shown in browser tabs and on phone home screens.

Changing the WhatsApp number here changes it everywhere: every order button, the floating button, the footer and the contact page.

---

## Pages

Phone browser: **Pages** → tap a page → edit the text → **Update**.

About Us, FAQ, Shipping Information, Return Policy, Terms and Conditions, Privacy Policy. Please read the policy pages once and adjust them to match how you actually deliver and handle returns.

The Contact page fills itself from Shop Settings.

---

## Newsletter emails

Dashboard → **WooCommerce → Newsletter** shows the email addresses customers have left. Tap the box to select all and copy.

---

## Quick answers

**A customer says the WhatsApp button opened the wrong number.** Check Shop Settings → WhatsApp & Contact. The number must include the country code and nothing else.

**A product shows "Sold out" but I have stock.** Open the product → Inventory → raise the quantity.

**The discount badge is missing.** The badge appears only when a Sale price lower than the Regular price is set.

**I changed something and the site still shows the old version.** The site keeps a fast copy of each page. Wait a few minutes, or in the dashboard top bar tap **LiteSpeed Cache → Purge All**.

**Can customers pay on the website?** No, by design. You arrange payment in WhatsApp.
