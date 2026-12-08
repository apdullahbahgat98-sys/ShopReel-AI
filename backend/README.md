# ShopReel AI — Backend (deployable)

SaaS for small shops: the owner types an offer (voice note → text coming
in the app) in Egyptian Arabic, and the backend generates **5 viral 9:16
Reels** — hook + scenes + caption + hashtags — with the discount computed
from the prices. Pricing: **$19 / $49 per month**.

This is the real, deployable codebase behind the ShopReel AI mobile web app
(Home, Studio, Library, My Shops, Pricing/Waitlist). The landing page lives
at the repo root (`index.html`); this backend lives in `backend/`.

## What works without any API keys

- `POST /api/generate` returns 5 reels in Egyptian Arabic using
  high-quality built-in templates. The response includes
  `"source": "template"` so the app never claims AI generation it didn't do.
- `POST /api/offers`, `GET /api/reels` (with `?style=` / `?q=` filters),
  `GET/POST /api/shops`, `POST /api/waitlist` all work out of the box.

## Real AI generation (optional)

Set `OPENAI_API_KEY` (and optionally `OPENAI_MODEL`, default `gpt-4o-mini`).
When set, `/api/generate` calls OpenAI and returns `"source": "openai"`;
if the call fails for any reason it falls back to templates automatically.

## Persistence — read this honestly

- **Default (no env vars): in-memory store.** Works everywhere, zero setup.
  But on Vercel's serverless runtime a function instance can be recycled,
  so offers/reels/shops/waitlist **may reset**. Do not treat this as durable.
- **Durable option:** set `UPSTASH_REDIS_REST_URL` and
  `UPSTASH_REDIS_REST_TOKEN` (Upstash Redis / Vercel KV REST API). When both
  are set, lists are persisted to Redis; memory is only a fallback.

## Run locally

```bash
cd backend
npm install
npm run dev      # http://localhost:3000
npm run build    # production build check
npm start        # serve the production build
```

Copy `.env.example` to `.env.local` and fill in keys as needed.

## Deploy on Vercel

1. Import the repo `apdullahbahgat98-sys/ShopReel-AI` in Vercel.
2. **Root Directory: `backend`** (important — the Next.js app is not at
   the repo root; the landing page is).
3. Framework Preset: Next.js (auto-detected). No build command override
   needed (`npm run build`).
4. Environment variables (optional): `OPENAI_API_KEY`,
   `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`.
5. Deploy. The app is served at the `*.vercel.app` URL.

## API reference

| Route | Method | Body / Query | Returns |
|---|---|---|---|
| `/api/offers` | GET | — | `{ offers }` |
| `/api/offers` | POST | `{ shopName, product, oldPrice, newPrice, durationDays?, tone? }` | `{ offer }` (201) |
| `/api/generate` | POST | `{ shopName, product, oldPrice, newPrice, durationDays?, tone?, offerId? }` | `{ offerId, discountPct, source, reels[5] }` (201) |
| `/api/reels` | GET | `?style=price-shock&q=حذاء` | `{ reels, count }` |
| `/api/shops` | GET / POST | `{ name, category?, city? }` | `{ shops }` / `{ shop }` |
| `/api/waitlist` | GET / POST | `{ name, phone, shopName }` | `{ waitlist, count }` / `{ entry }` |

Reel styles: `price-shock` (صدمة السعر), `before-after` (قبل/بعد),
`shop-secret` (سر المحل), `challenge` (التحدي), `last-chance` (آخر فرصة).

## Smoke test

```bash
curl -s -X POST http://localhost:3000/api/generate \
  -H 'Content-Type: application/json' \
  -d '{"shopName":"محل النور","product":"حذاء رياضي أبيض","oldPrice":900,"newPrice":549,"durationDays":7,"tone":"حماسية"}'
# Expect: 5 reels, discountPct 39, source "template" (or "openai" with a key)
```

## Notes / limits

- Video rendering (MP4 files) is **not** in this codebase: it generates
  scripts/captions/previews. Real MP4 rendering (Remotion/ffmpeg) is a
  later phase — see the cost analysis: template-only is the only route
  that fits the $19/$49 plans.
- The app UI is a mobile web app (add to home screen). Native Play/App
  Store publishing needs the Capacitor wrap in the Store Launch Pack.
