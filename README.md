# Quraishi Perfumes

Perfume catalogue with WhatsApp ordering. Customers choose perfumes and send the order as a WhatsApp message; there are no customer accounts and no online payment. The owner manages everything from a phone at `/admin`.

**Next.js** (website and admin) + **Supabase** (database, photos, owner login). Hosted on Vercel.

- [docs/SETUP.md](docs/SETUP.md): connect Supabase, run it, put it online
- [docs/OWNER-GUIDE.md](docs/OWNER-GUIDE.md): for the shop owner

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Run on this computer at http://localhost:3200 |
| `npm run phone` | The same, also reachable from a phone on the same Wi-Fi |
| `npm run build` | Build for production |
| `npm run typecheck` | Check the code for type errors |
| `npm run demo` / `npm run demo:remove` | Add or remove 12 placeholder perfumes |

## Where things are

| Path | Contents |
| --- | --- |
| `landing/` | The landing page at `/`, kept apart from the store ([its own notes](landing/README.md)) |
| `app/(shop)/` | The store. Its front page is `/store` |
| `app/admin/` | Owner's admin; `actions.ts` holds every save |
| `components/` | Shared interface parts |
| `lib/` | Prices, WhatsApp messages, filters, cart, settings, Supabase access |
| `supabase/setup.sql` | The whole database: tables, security rules, storage, starter text |
| `public/brand/`, `brand/` | Logo and bottle images, and their originals |

## How it works

- **Reading:** the shop is loaded with one database function, `shop_data()`, and cached by Next.js. Saving in the admin clears the cache, so changes show at once. Edits made directly in the Supabase dashboard can take up to an hour.
- **Security:** the browser key is public. Row Level Security decides what it may do: visitors read published perfumes, and only people in the `admins` table can write.
- **Photos:** resized in the owner's browser to 600px and 1400px JPEGs before upload.
- **Cart:** kept in the customer's browser as ids and quantities. Prices are always looked up fresh.
- **Settings:** `lib/settings.ts` is the single list behind the admin form and the starter values.

The earlier WordPress version is in the Git history (commit `5d9c3de`).
