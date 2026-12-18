# Launch roadmap

The full plan, with the architecture diagram, phase checklists, test matrix and risks, lives in the Claude Doc
"Quraishi Perfumes — launch architecture and build phases". This file is the short version kept with the code.

**Final stage** = live on its own domain, real products and photos, tested on real phones, ready for the first
social campaign, taking orders on WhatsApp. Online payment follows as Phase 9.

## Decide first (client)

Who photographs the products, delivery
areas and charges, how customers pay on WhatsApp, return policy, domain, WhatsApp Business number, language(s),
launch product list, business details for legal pages.

## Phases

| Phase | Goal | Done when |
| --- | --- | --- |
| 0 Brand and content | Real photos, the owner's own words, shop rules (logo done: gold Quraishi wordmark) | Products photographed, words approved |
| 1 Domain and hosting | LiteSpeed host in India, SSL, private staging, WhatsApp Business app | A test order from staging reaches the shop's WhatsApp |
| 2 Design with the real brand | Colours and fonts from the logo, real hero, homepage cut to ~7 parts, no template copy | Client approves phone screenshots of home, shop, product, cart |
| 3 Mobile UX polish | Order bar visible from the start, size buttons, one action per card, swipe gallery, share button, 12 px+ labels, **Ordering mode** setting | Phase 7 script passes on three phones |
| 4 Catalogue and training | CSV import, real descriptions, category photos; owner adds products alone | All launch products on staging; owner adds one unaided |
| 5 Social launch readiness | Share previews, UTM links, GA4 + Meta Pixel with consent, order-tap events, Google Business Profile | Product link previews correctly; a test tap shows in Analytics |
| 6 SEO, speed, security, legal | Rank Math, Search Console, LiteSpeed Cache, 2FA, backups, Indian e-commerce and DPDP requirements | Mobile LCP < 2.5 s, CLS < 0.1, INP < 200 ms; backup restored once; legal pages approved |
| 7 Real-device testing | Low-cost Android, Samsung, small and recent iPhone, tablet, laptop; Instagram/Facebook/WhatsApp in-app browsers | Every script step passes on every device |
| 8 Launch | Staging to live, soft launch 3–5 days, then public | Two weeks without a broken order flow |
| 9 Online payments (later) | Razorpay (or similar) behind Ordering mode, mobile checkout, shipping zones, refunds | Test payments pass; one live payment and refund succeed |
| 10 After launch | Weekly orders review, monthly updates on staging, quarterly refresh | Ongoing |

## What makes it feel real, not AI-made

Real photos only (no stock, no AI images), the owner's own words, specific facts instead of claims, real reviews
only, a local voice, fewer and more varied homepage sections, and type chosen from the real logo.
