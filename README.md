# Find & Locate (หาของ) — web

Prototype from March 2026: search for a product and see which shops near you have it. The page is in Thai, with an admin area for shops, products, categories and claims. React, TypeScript, Vite, Tailwind. The API is in [find-and-locate](https://github.com/kasidit-wansudon/find-and-locate).

**State: a demonstration, online at [find.kasidit-wans.com](https://find.kasidit-wans.com), and the search works.** All shops, prices and ratings are invented; the page says so at the top and on every shop. The admin area is online but closed, because there is no admin account.

## Run

Needs Node.js 20.19 or newer (22 for the API). Start the API first (see its README), then:

```sh
npm ci
npm run dev      # http://localhost:3000, sends /api to http://localhost:8787
npm run build    # type check and dist/
```

`VITE_API_URL=https://... npm run build` makes a build for another API address.

## Test

With the API and `npm run dev` running, and Google Chrome installed (or `CHROME_PATH` set to another Chrome or Chromium):

```sh
npm test                                     # http://localhost:3000
npm test -- https://find.kasidit-wans.com    # the page online
```

It goes the way of a visitor at 390 and 1440 pixels: start page, suggestion, results by distance and by price, shop, category, an empty result, no permission for the location, and a question for the location that nobody answers. It expects the untouched sample data. The admin area has no automatic test here; its rules are tested in the API.

## Publish

Every push to `main` builds the page and publishes it to Cloudflare Pages (`.github/workflows/deploy.yml`). Publish the API first when both changed. To go back, revert the commit and push, or choose "Rollback" at an older deployment in the Cloudflare dashboard.

## Good to know

- The search needs the location of the visitor and shows nothing without it; until the visitor answers the browser's question, the page says what it waits for. That is on purpose: the page is about shops nearby. The API uses the location for the distance and does not keep it.
- "Claim my shop" is closed, and there is no form for it. The page says so on every shop.
- With real shops the notice in `src/components/Layout.tsx` and `SampleBadge` have to go.
