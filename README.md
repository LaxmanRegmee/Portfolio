<div align="center">

# lxmn

**Laxman Regmi — portfolio in an infinite card stack.**

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?style=flat-square)
![Playwright](https://img.shields.io/badge/Playwright-E2E-2eab66?style=flat-square)
![Vercel Analytics](https://img.shields.io/badge/Vercel_Analytics-enabled-black?style=flat-square)

[laxmanregmi.com.np](https://laxmanregmi.com.np)

</div>

---

A portfolio that behaves like a physical deck of cards. Scroll the stack,
flip a card for its details, or open it into a full case study sheet.
Everything is interruptible — tap, drag, or switch tabs mid-animation and
the interface follows you instantly.

## Features

- **Infinite card stack** — Projects, Info, and Chat tabs on one spring-driven deck
- **Interruptible motion** — taps, drags, wheel, keys, and tab switches take over at once
- **Case study sheet** — a card expands into a full scrolling study overlay
- **Mobile grabber** — drag the sheet handle down to dismiss, short drags snap back
- **Flip details** — tap a card to flip it and read its back face
- **Responsive sizing** — mobile cards fit the stable viewport height (`svh`)
- **Accessible sheet** — focus trap inside the sheet, background made inert while open
- **SEO ready** — Open Graph tags, `sitemap.xml`, and `robots.txt`
- **Measured** — Vercel Analytics page views plus a `case-study-open` event per study
- **Tested** — Playwright end-to-end tests on mobile and desktop sizes

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS 4 + custom stack CSS |
| Motion | Custom spring engine, CSS transitions |
| Tests | Playwright (Chromium, mobile + desktop) |
| Analytics | Vercel Analytics |
| Hosting | Vercel |

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run test:e2e` | Run Playwright tests (mobile + desktop) |

## Project structure

```text
app/
  page.tsx              Home route — renders the stack
  CardStack.tsx         Client wrapper, starts the engine
  CardStackMarkup.tsx   Stack shell: logo, stage, nav
  cardData.tsx          ALL card content — one entry per card
  card-stack-engine.ts  Stack engine: scroll, flip, sheet, grabber
  stack.css             Sheet, grabber, and nav styles
  card-stack.css        Card faces and artwork styles
  globals.css           Tailwind + stack stylesheet imports
  layout.tsx            Fonts, metadata, Open Graph, Analytics
  sitemap.ts            /sitemap.xml
  robots.ts             /robots.txt
e2e/
  stack.spec.ts         Scroll, tap, sheet, grabber, tab tests
public/
  figma/                Artwork, case study images, marks
playwright.config.ts    Mobile (390×844 touch) + desktop (1280×800)
```

## Editing content

All cards live in **`app/cardData.tsx`** — one entry per card.

To add a project:

1. Add one entry with `tab`, `title`, `year`, `desc`, and artwork.
2. Set `reveal: "flip"` for a flip card, or `reveal: "page"` for a case study.
3. Add the image file under `public/figma/`.

Nav tab counts update automatically from the same list.

## Tests

```bash
npm run test:e2e
```

The suite runs in real Chromium on two projects:

- **mobile** — 390 × 844, touch enabled
- **desktop** — 1280 × 800

Covered: wheel scroll and settle, card tap flip, sheet open/close with
background inert checks, mid-animation tab interruption, and the mobile
grabber drag. Failures save screenshots and traces.

## Analytics

Vercel Analytics tracks page views automatically. Opening a case study
sends a `case-study-open` event with the study slug and title.

After deployment, open the project in Vercel → **Analytics** to see
visits, devices, referrers, and case-study-open events.

## Branch workflow

```text
dev  ──PR──▶  main  ──merge by owner──▶  production
```

- Work lands on `dev` only.
- Each change ships as a pull request to `main`.
- `main` is merged manually after review.

---

<div align="center">

© Laxman Regmi — built in the open.

</div>
