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

`izakjonathan/Swiss` main is connected to Vercel project `swiss`. Push to main for production. The colour editor uses a private Vercel Blob store connected to this project through the server-only `BLOB_READ_WRITE_TOKEN` environment variable. No database is required. The source `webpage` repository remains unchanged. Search indexing is enabled for the personal portfolio. The grey Ih Home Screen icon and black browser tint are preserved.

## Verification

After building, run `node scripts/check-portfolio.mjs`. It starts a temporary production server and checks all nine routes at 320, 390, 430 and 1440px widths, heading clipping, content completeness, images, navigation, redirects, card spring response, footer clearance and reduced motion. Set `CHROMIUM_PATH` if required. `scripts/verify.mjs`, `scripts/check-site-parity.mjs` and `scripts/check-motion.mjs` invoke the same content-aware suite.

Additional checks: `node scripts/test-scroll-response.mjs`, `node scripts/check-footer-navigation.mjs`, `node scripts/check-motion-continuity.mjs`, `node scripts/check-browser-edges.mjs` and `node scripts/check-story-rendering.mjs`. These start their own server; set `MOTION_TARGET` to test a remote deployment. Generated evidence is excluded from Git.

Historical reference capture scripts retain the original Framer demo routes and are for the archived comparison only. Native iOS browser chrome and perceived physical-device scroll smoothness require device verification.

## Responsive refinement

Hero titles fit the available height as well as width. Longer paragraphs keep larger text and more line spacing, following the globally selected case. Headers and footers use the original compact reference proportions; short landscape screens use normal scrolling so every paragraph stays reachable. The Swiss spring responses, reveal curves, black browser edges and Ih icon are retained. Run `node scripts/check-refinement.mjs` for the five-size layout audit and landscape-to-portrait flow checks.

Every page uses the original compact Swiss header, with Works/About links and a slim Contact control. Footer columns and spacing match the reference, with a white Works footer and black footers elsewhere. Services remains accessible from its home panel and the shared footer.

Works now shares the landing page’s white rounded cards, black canvas and spring-driven stacking/shrinking motion. Run `node scripts/check-works-stack.mjs` to compare both pages side by side with synchronized scroll steps and reversals.

Run `node scripts/check-shared-chrome.mjs` for reference-measured header/footer geometry, contact destinations and route-specific footer colors across every content page at mobile and desktop sizes.

## Testing colour editor

Open **Editor** in any footer. One long scrollable card contains a background/content colour pair for Home, Works, About, Services and each of the five case studies. About and Services cards on Home use their corresponding section palette. Black stories, black/image cards, the page canvas, browser edges and footers stay fixed.

Changes preview immediately. **Save globally** persists them for every visitor; **Close** or Escape cancels unsaved changes. **Reset colours** restores the original palette as a draft until saved. The testing editor is publicly accessible from the footer.

Settings are stored at `swiss/section-colours.json` in the private `swiss-colour-editor` Blob store. The SDK reads origin data for fresh settings and uses ETags for conditional writes. Server-rendered colours use a tagged cache; saves invalidate it and the root layout so new visits receive the saved palette before JavaScript. Existing tabs refresh colours when focused again. The storage token never reaches the browser.

`npm run dev` uses ignored `.swiss-theme.local.json` locally. For a local production server, use `SWISS_THEME_LOCAL=1 npm start`; deployments use Blob. The editor reports a save error if shared storage is unavailable.

After building, run `CHROMIUM_PATH=/path/to/chromium node scripts/check-colour-editor.mjs`. It tests two-browser persistence, server-rendered colours, black-panel restrictions, validation, conflicting saves, cancel/reset, keyboard dismissal and narrow/desktop layouts, then restores the original palette. Use `MOTION_TARGET` to verify the deployed store.

Installed Home Screen layouts use the measured usable viewport and bottom safe area to keep the hero scroll prompt visible. Standard browser sizing and motion calibration are unchanged. `node scripts/check-installed-prompt.mjs` verifies the two phrases as rendered pixels in simulated installed-iPhone viewports; set `BROWSER_ENGINE=webkit` to use WebKit.

## Global typography

The same footer editor contains exactly two font families: **Bricolage Grotesque** (the new default) and **Switzer** (the original). Choose **All caps** or **Title caps** for the whole site. Choices preview immediately and use the same global save, revision conflict protection, server rendering and focus refresh as colours. Reset colours leaves typography unchanged. Older colour-only documents migrate without changing any saved palette.

Bricolage Grotesque is loaded at weight 400 through `next/font/google` and served from this site. Display tracking and the compact Swiss proportions are retained. Titles fit using measured advances for both families and cases; title-case masks leave room for descenders without changing the stack geometry or spring settings.

`node scripts/check-typography.mjs` verifies the two-choice controls, shared persistence before JavaScript, palette preservation, invalid-font rejection and title fit across all nine routes at four widths in all four typography combinations. `node scripts/check-installed-prompt.mjs` checks 48 painted prompt states across three simulated installed-iPhone sizes. `BROWSER_ENGINE=webkit` selects WebKit. These are engine/viewport simulations, not a physical installed-iPhone test.

`node scripts/compare-installed-reference.mjs` records the live reference and updated installed viewport side by side, including two full prompt cycles, scroll gestures and a reversal. The loop retains three-second swaps and 0.6-second travel; its easing is fitted to the reference's measured spring-like start and settling. Card spring and shrink calculations are unchanged. Generated captures stay outside source control.

## Landing composition and footer bleed

The landing title reads Graphic / Design & / Creative / Development. Graphic and Design align left; the ampersand, Creative and Development align right. Only Home uses this composition. Each line retains the existing reveal mask, responsive font fitting, global font family and casing controls.

Footer contact phrases share one type size. Work with me intentionally extends beyond both screen edges, clipped inside its row; Let’s talk uses the same size. A font-aware width target keeps the first phrase only slightly wider than the screen with either saved case setting, including wide desktops, without creating document overflow. About's separate contact list retains its existing sizing. Card geometry, scroll springs and prompt timing are unchanged.

After building, run `CHROMIUM_PATH=/path/to/chromium node scripts/check-landing-footer.mjs`. It checks alignment, title fit, equal footer sizes and two-sided bleed across six viewport sizes and all four font/case combinations, plus the eight other content routes. Set `BROWSER_ENGINE=webkit` to repeat in WebKit. Existing portfolio and installed-prompt checks cover navigation, motion continuity and simulated Home Screen visibility.
