# Find & Locate (หาของ) — web

Prototype from March 2026: search for a product and see which shops near you have it. The page is in Thai, with an admin area for shops, products, categories and claims. React, TypeScript, Vite, Tailwind. The API is in [find-and-locate](https://github.com/kasidit-wansudon/find-and-locate).

**State: the page is online at [find.kasidit-wans.com](https://find.kasidit-wans.com), the search behind it is not.** The database of the API was deleted, so the page says that the service is closed. With the API on your computer everything works. All shops, prices and ratings are invented.

## Run

Needs Node.js 20.19 or newer. Start the API first (see its README), then:

```sh
npm ci
npm run dev      # http://localhost:3000, sends /api to http://localhost:8787
npm run build    # type check and dist/
```

`VITE_API_URL=https://... npm run build` makes a build for another API address. There are no automatic tests here; the rules are tested in the API.

## Publish

Every push to `main` builds the page and publishes it to Cloudflare Pages (`.github/workflows/deploy.yml`).

## Good to know

- The search needs the location of the visitor and shows nothing without it. That is on purpose: the page is about shops nearby.
- "Claim my shop" exists only in the API. There is no form for shop owners yet, only the admin page that decides.
