# CodeByAngelo

Portfolio of Michael Angelo Getuaban. Vite + React 19 + Tailwind CSS v4.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # outputs to build/
```

## Content

- Projects, the SyvanteQ system layers and the disciplines list live in `src/data/projects.js`.
- Sections are in `src/sections/`; the hero's spring-physics name is `src/components/SpringName.jsx`.

## Images

Original screenshots live in `assets-src/` and are not served. After adding or replacing one, run:

```bash
npm run images
```

This writes `public/projects/<name>.webp` (1600px), `public/projects/thumbs/<name>.webp` (640px, used in lists and hover previews) and `src/assets/portrait.webp`. Reference images in `projects.js` as `/projects/<name>.webp`.
