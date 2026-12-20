# Shared header and footer verification

Reference: https://swissminimal.framer.website/
Production: https://swiss-five-pi.vercel.app/
Repository: https://github.com/izakjonathan/Swiss

## Current change

All content routes use one reference-style header and footer component. Header height is 95px, with 42px top padding, two 14px navigation rows and an approximately 16px Contact pill. Footer links use three columns, two rows, 12px type and the original 103px desktop / 118px mobile height. Personal branding, working contact destinations and access to Services are preserved. Works has the reference route’s white footer; the requested white cards on black and landing-equivalent stack animation remain intact.

## Reference inspection

Playwright inspected live reference Home, Works, About and Spotify routes at 390 × 844 and 1440 × 960. The compact navigation and footer-link geometry are consistent across routes. At mobile size, header brand/navigation begin at x=36 and x=141, with y=52 and y=66 navigation rows; footer columns begin at x=36, x=140.9375 and x=245.875, with first-row text at y=751. Desktop footer columns begin at x=50, x=224.1875 and x=398.375, with first-row text at y=882. Reference and updated captures are stored under ignored `.impeccable/review/shared-chrome`.

## Checks

- Production build, including TypeScript: pass.
- Shared header/footer suite: 27 route/viewport checks pass across all nine content routes at 320 × 568, 390 × 844 and 1440 × 960. Geometry matches the reference; subpixel document-end rounding is allowed within 1px. No header overlap, page overflow or browser JavaScript errors. Footer colors match the reference route surfaces.
- Footer/navigation suite: pass at 320, 390, 430 and 1440px widths. Contact text fits, no home card remains at the bottom, Works opens at scroll zero and its in-page anchor works.
- Synchronized Home/Works stack comparison: eight forward/reversal comparisons pass on mobile and desktop. White panels retain 36px corners, the intro shrinks without fading, project links and anchors work, all cards clear the footer and reduced motion restores reading flow.
- Browser theme metadata remains black. The Ih icon, card spring implementation and reveal curves are unchanged.

Run `node scripts/check-shared-chrome.mjs`, `node scripts/check-footer-navigation.mjs` and `node scripts/check-works-stack.mjs` after building; set `CHROMIUM_PATH` if required or `MOTION_TARGET` to inspect a deployment.

Native Safari toolbar tint and physical-device scroll smoothness require device verification. Case studies retain their original text overviews pending genuine screenshots.

## Automatic scroll-prompt loop

Observed the live reference without pointer interaction for 13 seconds. Its two phrases alternate approximately every three seconds, rolling vertically for about 0.6 seconds with an eased finish, then holding still. The implementation uses a six-second CSS loop with the same cadence and direction changes; hover behavior for other links is preserved.

Production build passes. Playwright observed two complete cycles without hovering at 390 × 844 and 1440 × 960, confirming Please scroll → Discover more → Please scroll repeats indefinitely. Timed filmstrip captures cover both settled labels and both transitions. Reduced motion keeps the first label static, the accessible name remains stable, clicking reaches the original anchor, and no browser errors occur. Evidence is under ignored `.impeccable/review/scroll-label`.

## Global colour editor

The production build and TypeScript pass with server-rendered theme CSS and static/ISR content routes. A private Vercel Blob store is connected to the project; local development and browser tests use an ignored file adapter.

The editor suite passes 28 checks: real shared-storage API writes, live preview, a second browser receiving colours before JavaScript, section sharing, untouched black/image cards and footer surfaces, stale-write rejection, invalid/extra-section validation, same-origin writes, cancel/reset/Escape behaviour, 320px layout and desktop layout, with no browser errors. Original colours are restored after testing. Manual visual review covers the single long card at 320px, 390px and desktop sizes.

The 27 header/footer geometry checks pass with the Editor button retaining the compact footer layout. The Home/Works movement comparison remains available with palette-independent colour assertions, so custom palettes do not falsely fail motion checks.

## Home Screen prompt visibility

The reported screenshot was reproduced in WebKit with simulated installed-iPhone metrics: the old full-screen stage puts the prompt below the usable area, leaving only its divider visible. The installed-mode stage now fits the available viewport above the bottom safe area; the prompt and bottom rounded corners stay visible.

The production build passes. Chromium and WebKit 27.2 each verify three phone sizes and twelve painted label states, checking actual text pixels for both phrases over repeated cycles. The checks cover viewport correction, fixed stage height during scrolling, no stage collapse while the editor keyboard is open, correct anchor offsets and unchanged normal-browser height. Six browser/motion-continuity checks and eight synchronized Home/Works movement comparisons pass. Evidence is under ignored `.impeccable/review/installed-prompt`.

Run `node scripts/check-installed-prompt.mjs`, or set `BROWSER_ENGINE=webkit` to repeat in WebKit. The installed viewport and safe-area conditions are simulated; these checks do not replace testing the saved icon on a physical iPhone.
