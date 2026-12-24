# The landing page

The page visitors see first, at `/`. Its **Enter the store** button opens the store at `/store`.

It is kept apart from the store on purpose: its own html document, fonts, styles and 3D code. Changing something here cannot break the store, and the store never downloads the 3D code.

| File | What it is |
| --- | --- |
| `content.ts` | Every word on the page. Change text here. |
| `store.ts` | The only file that knows the store: links, featured perfumes, their notes, contact details, WhatsApp. |
| `page.tsx`, `layout.tsx`, `landing.css` | The page, its html document and its styles. |
| `stage.tsx` | Starts the 3D scene, or the photo version when 3D is not possible. |
| `motion.ts` | Everything that moves: ties scrolling, the pointer and the clock to the scene and the page (GSAP, ScrollTrigger, Lenis). |
| `scene/shots.ts` | The shot list: where the bottle, camera and light stand in each moment. Start here to change the 3D. |
| `scene/bottle.ts` | The shape of the bottle, measured from the brand's own picture. |
| `scene/shaders.ts` | Stone, light, glass, gold, water and mist. |
| `scene/scene.ts`, `scene/gl.ts` | Draws one frame of a view from the shot list. |

Outside this folder there are only two small files, `app/(landing)/page.tsx` and `layout.tsx`, which point here, and the pictures in `public/landing/`.

## Good to know

- **Which perfumes are shown:** up to four that have a photo and are in stock, the ones ticked **Feature on the homepage** first. With no perfumes, the section still shows its heading and the link to the shop.
- **The notes section** follows the first shown perfume that has top, heart and base notes filled in. Without one, the section is left out.
- **Photos of perfumes** are never blown up past what they can carry. Upload pictures at least 1400 pixels high on a white background.
- **Contact links** (WhatsApp, Instagram, phone, email) appear once they are filled in under **Settings**.
- **No 3D library.** The scene is plain WebGL2, so there is little to download. The glass follows real light rays through the bottle's flat sides. The two names in the wall come from `mark-map.webp` and `name-map.webp`, which store the distance to the edge of each letter.
- **Slow phones** get fewer pixels automatically. Visitors who asked their phone for less motion, and devices without WebGL2, get still pictures of the same scene (`public/landing/still-*.webp`). If you change the bottle or the shots, take those pictures again.
- **The names** in `data-caption` (`page.tsx`) must match the `id`s in `scene/shots.ts`. The height of the opening film follows from the shot list by itself.

## Moving it to a project of its own

1. Copy `landing/`, `public/landing/`, `public/brand/` and `app/(landing)/` into a new Next.js project.
2. Replace `landing/store.ts`: give the links full addresses (`https://shop...`) and load the perfumes from the store's Supabase project.
3. In this project, delete those two folders and change `STORE_HOME` in `lib/site.ts` to `/`, then move `app/(shop)/store/page.tsx` to `app/(shop)/page.tsx`.
