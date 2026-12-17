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
| 67 entries in two groups, 35 products and 32 services (5 featured): copy, links, status, downloads, for-sale flag | `src/data/projects.json` (types in `src/lib/data.ts`) |
| Project images (Play Store graphics, repo screenshots, optimised WebP) | `public/projects/<repo-slug>/` |
| Website screenshots | `public/sites/` |
| Capability areas (13, incl. ASO, localisation & campaigns; offers and which entries prove each) | `src/components/Services.tsx` |
| Products for sale section | `src/components/ForSale.tsx` |
| Skills groups | `src/components/Skills.tsx` |
| Experience / Education sections | `src/components/Experience.tsx`, `Education.tsx` |

## Highlights

Boot-sequence preloader · neural-network particle backdrop · custom magnetic cursor · scramble/typed hero ·
Featured case-study blocks · separate filterable, searchable Products and Services lists with detail modal · 3D-tilt spotlight cards · ⌘K command palette ·
scroll progress bar · reduced-motion support.

## Updating projects

- Add or edit an entry in `src/data/projects.json`: `group` is one of `apps | games | ai | biz | web`, `kind` is `product` (our own apps: `status` `store` or `soon`) or `service` (work for others: `status` `null`, never labelled), and `flagship: true` moves it to the Featured section.
- `downloads` (e.g. `"10K+"`) is the Google Play count as the Future Watch website shows it, set only for apps with 5K+ downloads. `forSale: true` marks a Future Watch product that is available to buy or license (it appears in the *For sale* section, on its card and in its detail view).
- Product names, taglines and store links follow the store listings. Coming-soon products have no store or web links.
- `links.demo` points to the hosted build served by the Future Watch website's build; its files are not copied into this repo. The current address is a preview deployment and needs updating when the website is deployed.
- Every GitHub link points to `https://github.com/haa1117/<repo>-public`; create new showcase repos before deploying.
- Images are optimised WebP in `public/projects/<slug>/` (`icon`, `hero`, phone shots `p1…`, screenshots `s1…`).

## Contact form

The contact form uses EmailJS. Copy `.env.example` to `.env.local` and fill the three `NEXT_PUBLIC_EMAILJS_*` values (also set them on the hosting platform). Without them the form opens the visitor's mail app instead.

## Deploy

Zero-config on Vercel / Netlify / Cloudflare Pages (`next build`).
