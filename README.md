# Swiss Minimal — Next.js

Responsive Next.js reconstruction of https://swissminimal.framer.website/.

## Run locally

Requires Node.js 24 LTS (Node 20.9 or later also supported).

```sh
npm ci
npm run dev
```

Open http://localhost:3000.

## Production

```sh
npm run build
npm start
```

The GitHub repository is `izakjonathan/Swiss`, connected to the Vercel project `swiss`. Push to `main` for automatic production deployments; other branches receive previews. The project root is the repository root. Node.js 24, `npm ci`, and `npm run build` are configured. No environment variables, database or Framer subscription are needed for the implementation.

## Pages

- `/` — landing page, video work panel, studio panel, template panel, scroll-driven footer
- `/works` — six projects
- `/works/spotify`, `/works/patagonia`, `/works/oneill`, `/works/air-jordan`, `/works/breitling`, `/works/tokyo` — project pages
- `/about` — studio page and contact links

## Editing

- `lib/content.json`: project names, descriptions, gallery images, font and video paths
- `components/Site.tsx`: shared navigation, panels, headings and footer
- `app/globals.css`: typography, spacing, responsive layout and motion
- `app/page.tsx`: home page composition and headings
- `public/media` and `public/fonts`: local assets

All assets load from this project, with no Framer runtime or remote asset dependency. Native Next.js navigation, muted inline video, stacked scroll panels, animated text links, masked entrance reveals, a pinned Works intro, scroll-driven contact typography, mobile layouts, keyboard focus and reduced-motion behavior are included.

This is a demo reconstruction, retaining the reference branding and contact addresses. Replace these before using it as your own portfolio. Search indexing is disabled in `app/layout.tsx` for this demo. Asset origins are listed in `ASSETS.json`; the reference template and its media remain subject to their respective owners' licenses.

## Validation

```sh
npm run typecheck
npm run build
```

With the site running on port 3000 and Playwright's Chromium installed, run `node scripts/verify.mjs` for route, local-asset, keyboard, navigation, reduced motion and responsive overflow checks. Captures are saved under `.impeccable/review`.

To start a temporary production server and run all checks, use `node scripts/check-local.mjs` after building. Set `CHROMIUM_PATH` to an existing Chromium executable if needed.

## Motion inspection

Run `CHROMIUM_PATH=/path/to/chromium node scripts/check-motion.mjs` after building for the 96-assertion parity suite covering all nine mobile routes, reference geometry, responsive layouts, anchors, system reduced-motion preference, video state and reduced motion. The same suite is available directly as `scripts/check-site-parity.mjs`. `scripts/inspect-motion.mjs` captures timed entrance, scroll and hover filmstrips at desktop and mobile sizes; supply `MOTION_TARGET` to inspect another deployment. Captures are development evidence and are excluded from Git.

For continuous motion comparison, run `CHROMIUM_PATH=/path/to/chromium node scripts/audit-scroll-continuous.mjs`. It replays the same native wheel gestures with stops and reversal against the reference and production, records compositor frames and per-frame scale, and encodes timestamped playback. `MOTION_TARGET`, `MOTION_NAME`, `MOTION_DEVICE` and `MOTION_AUDIT_DIR` select a candidate URL and separate evidence folders. Phone is viewport emulation. Capture overhead means these recordings are a movement comparison, not a physical-device FPS benchmark. Run `node scripts/test-scroll-response.mjs` on Node.js 24 to check response continuity and refresh-rate independence.

For rendered-story verification, run `BROWSER_ENGINE=webkit node scripts/check-story-rendering.mjs` after installing Playwright WebKit, or use `CHROMIUM_PATH` with the default Chromium engine. This checks rendered text pixels across all seven story pages through scrolling/reversal; correct DOM values alone do not count as a pass.

Run `CHROMIUM_PATH=/path/to/chromium node scripts/check-motion-continuity.mjs` for video warmup, reference entrance timing, viewport stability, rounded video clipping and reduced-motion checks. Set `BROWSER_ENGINE=webkit` to repeat them in WebKit.
