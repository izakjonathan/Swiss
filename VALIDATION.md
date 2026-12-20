# Validation

- Production build: PASS (Next.js App Router, statically generated pages)
- TypeScript: PASS
- Browser routes: 18/18 PASS across 1440 × 960 and 390 × 844
- All nine page routes return HTTP 200
- Unknown project returns HTTP 404
- All local images decode correctly; no missing font, image or video requests
- No page overflow at either viewport
- Header, project, home and about navigation: PASS
- Home section anchor: PASS
- Keyboard skip link: PASS
- Motion pause control: PASS
- Browser JavaScript errors: none
- Independent rendered visual review: APPROVED after poster and motion control fixes

The implementation recreates the supplied reference in native Next.js with local assets. It is not a Framer export. Production: https://swiss-five-pi.vercel.app. GitHub: https://github.com/izakjonathan/Swiss. Pushes to main deploy automatically.

## Motion reference inspection

Playwright captured the live source and production site at 1440 × 960 and 390 × 844, sampling load, hover and 15 scroll positions. This revealed missing home panel pinning, shrink/lift progression, Works intro pinning, slower masked headline timing and scroll-linked footer typography. The restoration was compared through normal and reduced-motion filmstrips. Source reload timing was captured separately without waiting for fonts so the initial reveal was observable. Automated motion checks: 34 assertions passed. Desktop Chromium and a mobile viewport emulate the layout and browser preference; these checks do not establish native iOS Safari frame pacing.

Independent motion review: SHIP after correcting secondary heading timing. No remaining required fixes in the reviewed desktop/mobile normal and reduced-motion sequences.

## Continuous-scroll correction

Settled screenshots did not validate movement. Continuous native-wheel replay now captures scroll, stop, reversal and further scroll at both sizes, with original frame timestamps, per-rAF scroll/scale, and reference/before/updated comparison videos. The reference eases its scale behind raw scroll input; the earlier implementation did not. The revised response uses an exact overdamped spring fitted to the reference, stable 3D compositing, state preserved on resize, and media state changes outside the animation frame loop. Behavioral checks: 34 pass. Response continuity and refresh-rate checks: 6 pass. Frame pacing under recording is not used as a claim of native iPhone performance.
