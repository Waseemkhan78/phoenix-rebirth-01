# PHOENIX — Rebirth of Fire
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build -> dist/
npm run preview
```
Deploy: Vercel (`vercel`, framework Vite, output `dist`) or Netlify (build `npm run build`, publish `dist`).
Frames: `public/frames` (240 desktop, deduped from 300) and `public/frames-m` (120, 854px, mobile).
All paths/counts/chapter timings: `src/config.ts`.
