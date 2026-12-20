# Portfolio content migration validation

Content source: https://github.com/izakjonathan/webpage
Target: https://swiss-five-pi.vercel.app/
Repository: https://github.com/izakjonathan/Swiss

## Scope

Migrates the source portfolio biography, five project descriptions/statuses and all challenge/approach/solution/outcome sections, three services and their tags, original artwork, portrait and contact email. The source repository remains unchanged. Demo projects, promotional links and invented contact/social destinations are removed from rendered pages.

The established spring implementation and reveal curves are unchanged; the controller also selects normal reading flow for short landscape viewports. Display sizing uses measured Switzer character advances to fit longer personal headings without clipping. Case-study editorial panels replace unrelated demonstration media. The black browser tint, Ih icon and system reduced-motion flow are retained.

## Local verification

- Production build and TypeScript: pass. Nine public content routes, including five statically generated projects.
- Portfolio browser suite: 296 assertions pass; all nine routes at 320, 390, 430 and 1440px widths. No horizontal overflow, clipped display headings, failed images or browser JavaScript errors. Original case-study copy is present.
- Home and case-study settled scale responses match the existing reference-calibrated engine at sampled scroll positions.
- Works opens at scroll zero; its native anchor reaches the first project. Footer/nav suite passes at four widths; panels clear the bottom and footer text fits.
- Motion continuity suite: six checks pass, covering the reference entrance duration/fade, viewport API stability, rounded artwork clipping and reduced motion.
- Rendered story verification: 18 screenshot/pixel checks pass across About and all five projects through scrolling and reversal.
- Scroll response suite: 20 continuity, scale-rest, long-frame and refresh-rate checks pass.
- `/projects` and `/projects/bar-os` return permanent redirects; unknown projects return 404.
- Mobile visual inspection covers hero, project list, biography, portrait, service and case-study layouts; full-page desktop/mobile captures saved under ignored `.impeccable/review/portfolio`.

Native Safari toolbar tint and perceived physical-device scroll smoothness require verification on the device. Source case studies intentionally have text overviews pending genuine project screenshots; none were fabricated.

## Responsive refinement verification

The live baseline revealed clipped hero lines on shorter desktops and landscape phones, copy spilling outside landscape cards, and crowded 320px headers. The refined build passes 25 route/viewport layout captures across 320 × 568, 390 × 844, 844 × 390, 1440 × 768 and 1440 × 960 with no heading-height, copy-overlap, header-collision or page-overflow failures. Manual visual review covers desktop hero fit, narrow headers, service copy and case-study hierarchy.

The 296-assertion portfolio suite, six continuity checks, 20 spring response checks and 18 rendered-story checks pass again. An additional normal-motion flow verifies that all four case-study paragraphs are reachable in landscape, fixed overviews use normal flow, portrait restores motion, navigation targets are at least 24px and Works opens at scroll zero.

Run `CHROMIUM_PATH=/path/to/chromium node scripts/check-refinement.mjs` after building. Set `REFINEMENT_PHASE=before` and `MOTION_TARGET` to capture a comparison baseline. Use `REFINEMENT_FLOWS_ONLY=1` to exercise orientation and navigation without recapturing the layout matrix.

## Landing header restoration

Compared the live Framer reference at 390 × 844: brand and navigation start at x=36 and x=141; Contact starts at y=52 with approximately 16px height; the divider sits at y=105. The restored landing header matches those positions and keeps the original two links and 95px header height. Production build passes. Targeted layout checks cover 320 × 568, 390 × 844, 430 × 932, 1440 × 768 and 1440 × 960; hero content fits, header columns do not overlap and inner-page headers remain 124px. Orientation/navigation flow checks pass with the restored compact header.

## Works matches the landing stack

Works now has white rounded cards on black, including its footer canvas, and reuses the landing stack mode. The production build passes. A synchronized two-iframe Playwright comparison checks Home and Works at 390 × 844 and 1440 × 960, recording every animation frame for forward movement and reversal on both the intro and first content cards. Eight comparisons pass; the maximum observed scale difference is 0.000225 and vertical difference is below 0.065px. Settled scales match, intro opacity stays at one, all six Works panels have white backgrounds and 36px corners, cards clear the footer, the native anchor and project links work, and reduced motion restores reading flow. Side-by-side captures and recorded frame measurements are saved under ignored `.impeccable/review/works-stack`.

Run `CHROMIUM_PATH=/path/to/chromium node scripts/check-works-stack.mjs` after building, or set `MOTION_TARGET` to verify a deployment.
