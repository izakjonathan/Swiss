# Portfolio content migration validation

Content source: https://github.com/izakjonathan/webpage
Target: https://swiss-five-pi.vercel.app/
Repository: https://github.com/izakjonathan/Swiss

## Scope

Migrates the source portfolio biography, five project descriptions/statuses and all challenge/approach/solution/outcome sections, three services and their tags, original artwork, portrait and contact email. The source repository remains unchanged. Demo projects, promotional links and invented contact/social destinations are removed from rendered pages.

The established motion controller and spring implementation are unchanged. Display sizing uses measured Switzer character advances to fit longer personal headings without clipping. Case-study editorial panels replace unrelated demonstration media. The black browser tint, Ih icon and system reduced-motion flow are retained.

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
