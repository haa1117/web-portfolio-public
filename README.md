# Hassan Ali Alvi — Portfolio

Futuristic, animation-heavy personal portfolio built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4** and **Framer Motion**.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Where things live

| What | Where |
| --- | --- |
| Name, role, bio, email, social links, CV path | `src/lib/site.ts` |
| Work experience, education, academic projects, leadership (from the CV) | `src/data/cv.ts` |
| Downloadable CV | `public/Hassan-Ali-Alvi-CV.pdf` |
| 67 entries in two groups, 35 products and 32 services (5 featured): copy, links, status, downloads | `src/data/projects.json` (types in `src/lib/data.ts`) |
| Project images (Play Store graphics, repo screenshots, optimised WebP) | `public/projects/<repo-slug>/` |
| Website screenshots | `public/sites/` |
| Capability areas (13, incl. ASO, localisation & campaigns; offers and which entries prove each) | `src/components/Services.tsx` |
| Skills groups | `src/components/Skills.tsx` |
| Experience / Education sections | `src/components/Experience.tsx`, `Education.tsx` |

## Highlights

Boot-sequence preloader · neural-network particle backdrop · custom magnetic cursor · scramble/typed hero ·
Featured case-study blocks · separate filterable, searchable Products and Services lists with detail modal · 3D-tilt spotlight cards · ⌘K command palette ·
scroll progress bar · reduced-motion support.

## Updating projects

- Add or edit an entry in `src/data/projects.json`: `group` is one of `apps | games | ai | biz | web`, `kind` is `product` (our own apps: `status` `store` or `soon`) or `service` (work for others: `status` `null`, never labelled), and `flagship: true` moves it to the Featured section.
- `downloads` (e.g. `"10K+"`) is the Google Play count as the Future Watch website shows it, set only for apps with 5K+ downloads.
- Product names, taglines and store links follow the store listings. Coming-soon products have no store or web links.
- `links.demo` points to the hosted build served by the Future Watch website's build; its files are not copied into this repo. The current address is a preview deployment and needs updating when the website is deployed.
- Every GitHub link points to `https://github.com/haa1117/<repo>-public`; create new showcase repos before deploying.
- Images are WebP in `public/projects/<slug>/`: `cover.webp` (2400 x 1500, 16:10, `media.hero`; the frame is always 16:10 so a cover is never cropped), `app-icon.webp` (512 or 1024 square, `media.icon`; drawn at 40-64 px and served at the right size by `next/image`), then gallery shots (`p1…` phone, `s1…` screenshots). Record each file's real `w`/`h` in `projects.json` so frames reserve their space.
- A project without a cover shows its phone shots or, failing that, an accent gradient with its icon. Replaced images get a **new file name**: `next/image` caches optimised variants per URL, so overwriting a file in place would keep serving the old picture. `images.deviceSizes` / `imageSizes` / `qualities` in `next.config.ts` and the `sizes` helpers in `src/lib/media.ts` are tuned for 1x to 3x displays; add a quality to `qualities` before using it on an `<Image>`.
- Touch targets use the `tap` / `tap-h` utilities (44 px minimum, in px so very narrow screens and big monitors keep them).

## Contact form

The contact form uses EmailJS. Copy `.env.example` to `.env.local` and fill the three `NEXT_PUBLIC_EMAILJS_*` values (also set them on the hosting platform). Without them the form opens the visitor's mail app instead.

## Deploy

Zero-config on Vercel / Netlify / Cloudflare Pages (`next build`).
