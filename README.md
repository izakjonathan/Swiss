# Izak Hyllested — Swiss portfolio

Next.js portfolio using the Swiss Minimal visual system and motion, with content and original images migrated from [izakjonathan/webpage](https://github.com/izakjonathan/webpage).

Live: https://swiss-five-pi.vercel.app/

## Development

Node.js 24. Run `npm ci`, then `npm run dev`. Production checks: `npm run typecheck` and `npm run build`.

## Content and routes

- `/`: graphic designer and creative developer introduction; Works, About and Services panels.
- `/works`: five projects with their original descriptions and development statuses.
- `/works/bar-os`, `/works/rummy-500`, `/works/product-dashboard`, `/works/employee-app`, `/works/portfolio`: full challenge, approach, solution and outcome case studies.
- `/about`: bio, Copenhagen location, availability, original portrait and real contact/navigation links.
- `/services`: visual systems, digital interfaces and creative development.
- `/projects` and `/projects/:slug`: permanent redirects to the corresponding Works routes.

Edit text in `lib/content.json`; shared layout in `components/Site.tsx`; personal editorial styling in `components/Portfolio.module.css`; existing visual and motion tokens in `app/globals.css`. Media and fonts are local. Asset origins are listed in `ASSETS.json`; legacy demo media are retained but no longer rendered. No Framer runtime is used.

## Deployment

`izakjonathan/Swiss` main is connected to Vercel project `swiss`. Push to main for production. No database or environment variables are needed. The source `webpage` repository remains unchanged. Search indexing is enabled for the personal portfolio. The grey Ih Home Screen icon and black browser tint are preserved.

## Verification

After building, run `node scripts/check-portfolio.mjs`. It starts a temporary production server and checks all nine routes at 320, 390, 430 and 1440px widths, heading clipping, content completeness, images, navigation, redirects, card spring response, footer clearance and reduced motion. Set `CHROMIUM_PATH` if required. `scripts/verify.mjs`, `scripts/check-site-parity.mjs` and `scripts/check-motion.mjs` invoke the same content-aware suite.

Additional checks: `node scripts/test-scroll-response.mjs`, `node scripts/check-footer-navigation.mjs`, `node scripts/check-motion-continuity.mjs`, `node scripts/check-browser-edges.mjs` and `node scripts/check-story-rendering.mjs`. These start their own server; set `MOTION_TARGET` to test a remote deployment. Generated evidence is excluded from Git.

Historical reference capture scripts retain the original Framer demo routes and are for the archived comparison only. Native iOS browser chrome and perceived physical-device scroll smoothness require device verification.

## Responsive refinement

Hero titles fit the available height as well as width. Longer paragraphs use readable sentence case, with larger text and more line spacing. Headers and footers use the original compact reference proportions; short landscape screens use normal scrolling so every paragraph stays reachable. The Swiss spring responses, reveal curves, black browser edges and Ih icon are retained. Run `node scripts/check-refinement.mjs` for the five-size layout audit and landscape-to-portrait flow checks.

Every page uses the original compact Swiss header, with Works/About links and a slim Contact control. Footer columns and spacing match the reference, with a white Works footer and black footers elsewhere. Services remains accessible from its home panel and the shared footer.

Works now shares the landing page’s white rounded cards, black canvas and spring-driven stacking/shrinking motion. Run `node scripts/check-works-stack.mjs` to compare both pages side by side with synchronized scroll steps and reversals.

Run `node scripts/check-shared-chrome.mjs` for reference-measured header/footer geometry, contact destinations and route-specific footer colors across every content page at mobile and desktop sizes.
