# White Line 白い線 — website

Japan-inspired car-culture streetwear from Accra. An immersive scroll site: a 3D ghost-mannequin tee, a night touge run down a mountain pass, and a drafting-sheet custom builder.

Built with **React + Vite**, **three.js**, **GSAP ScrollTrigger** and **Lenis**.

## Run it

```bash
npm install
npm run dev       # local dev server
npm run build     # production build in dist/
npm run preview   # serve the build
```

The build uses relative paths, so `dist/` can be hosted anywhere (Vercel, Netlify, a sub-folder).

## How it's organised

| Path | What it is |
| --- | --- |
| `src/App.jsx` | The page: six scroll beats plus nav, menu, footer and the 3D viewer |
| `src/components/` | One component per section (Hero, Turn, Collection, Touge, Drops, Custom, Footer, Viewer…) |
| `src/engine/app.js` | Site engine: scroll story, shirt staging, collection, viewer, custom builder. Design data (`DROPS`) lives at the top |
| `src/engine/wl-shirt.js` | `WLShirt`: the VirtualThreads tee with runtime back-print compositing and code-driven walk/wind |
| `src/engine/touge.js` | The touge run: procedural pass, chase camera, drift smoke, and the three car models |
| `src/engine/extras.js` | Mobile menu, cherry-blossom wind physics, brush-drawn glitching footer logo |
| `src/styles/site.css` | All styles |
| `public/assets/` | Shirt artwork, card images, brand marks, the tee model and car models |

React renders the markup once; `initSite()` (called from `App`) then drives the WebGL scenes and scroll behaviour.

### Adding a design
1. Put the back-print art in `public/assets/art/<slug>.webp` and the card image in `public/assets/shirts/<slug>.webp`.
2. Add an entry to `DROPS` in `src/engine/app.js`.
3. If it comes in white, add its slug to `WHITE` once the white artwork is mapped.

## Credits

Touge car models from Sketchfab, recoloured and optimised:
- “2020 Toyota GR Yaris” by DisneyCars — CC BY 4.0
- “BMW M3 (G80)” by Cherk — CC BY 4.0
- “2016 BMW M3 (F80)” by ActsOfDoge — Sketchfab Free Standard

The tee model is a VirtualThreads export. White Line is not affiliated with Toyota or BMW.
