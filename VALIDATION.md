# Validation — mobile reference restoration

Reference: https://swissminimal.framer.website/  
Production: https://swiss-five-pi.vercel.app/  
Repository: https://github.com/izakjonathan/Swiss

## Scope and evidence

The mobile audit found substantial differences outside the home page. This revision restores the white Works canvas, viewport-height pinned/shrinking project cards, the fading Works intro, all six project hero videos, three Works video tiles, fixed black studio/project stories, 12px story text, full-height stacked galleries, route-specific moving endings and the mobile studio image. Shared hero geometry, insets, line spacing, footer columns and 36px panel clipping now follow the reference; project heroes use its 46px radius.

Playwright captured the live reference and the production build at 390 × 844 with identical native scroll gestures. Seven paired videos cover load reveals, gentle/fast scroll, stops/reversal, a step response, Works transitions, About parallax, the shared project gallery and actual touch navigation. Videos preserve original frame timestamps, with both halves on one playback clock. Responsive screenshots cover 320 × 740 and 430 × 932. A separate device-pixel-ratio-3 capture checks rounded clipping. Internal evidence lives outside the repository in `mobile-fix`; generated browser check output is ignored under `.impeccable/review`.

## Results

- Production build and TypeScript: pass.
- Expanded parity suite: 95/95 assertions pass across all nine routes and representative 320, 390, 430 and 1440px widths.
- General browser suite: 18/18 route/viewport checks pass, no JavaScript errors or horizontal overflow, local assets load, unknown projects return 404.
- Footer/navigation suite: pass at four widths; no home panel remains at document bottom, both contact lines fit, Works opens at scroll zero and its in-page anchor reaches the first project.
- Scroll response suite: 10/10 continuity, refresh-rate and easing checks pass.
- Reduced-motion reading flow, pause/resume and video visibility are covered by the parity suite.

At 390 × 844, document heights match the reference exactly:

| Route family | Reference | Updated |
| --- | ---: | ---: |
| Home | 4398px | 4398px |
| Works | 6990px | 6990px |
| About | 3338px | 3338px |
| Each of six project pages | 5222px | 5222px |

Initial headline positions match to browser layout precision. The settled home scale after a 500px scroll is 0.800533 in both implementations. The controller uses separate damped springs for cards, galleries, story fades and horizontal contact lines, preserving state across resize; motion continues to settle after input stops.

## Deliberate differences and limits

The home “Work with us” line is fitted to stay fully readable, as requested, although the reference crops it. A fixed pause/resume control occupies the reference badge area. Framer's badge/runtime are omitted. All media and fonts are served locally. This is native Next.js/React and CSS, not an embedded Framer page.

Chromium phone emulation establishes visual geometry and movement comparisons. It does not establish physical iPhone Safari frame pacing or browser-toolbar behavior. Video playback phases can differ between independently loaded pages. Recorded input and frame timestamps can differ by one rendered frame.

## Reproduce

```sh
npm ci
npm run typecheck
npm run build
CHROMIUM_PATH=/path/to/chromium node scripts/check-local.mjs
CHROMIUM_PATH=/path/to/chromium node scripts/check-site-parity.mjs
CHROMIUM_PATH=/path/to/chromium node scripts/check-footer-navigation.mjs
node scripts/test-scroll-response.mjs
```

Set `MOTION_TARGET` to a deployment URL for parity/footer checks against that deployment. `scripts/check-motion.mjs` delegates to the expanded parity suite. Capture-only scripts in `scripts/` can inspect a reference and candidate; capture output is excluded from Git.

## WebKit follow-up verification

WebKit 27.2 passes the same 95 functional/parity assertions against production, plus five viewport/orientation transitions. Direct image-pixel inspection confirmed that story text was already painted in the original production captures; an apparent omission in the image preview was not a site defect. No public UI change was required by this follow-up.

The added `scripts/check-story-rendering.mjs` captures full-viewport screenshots and decodes the rendered JPEG pixels inside the unobstructed story-copy bounds. It checks all six projects and About at 950px, 500px and 950px again to include scrolling and reversal. It inspects full viewport captures rather than element-only screenshots. Run with `BROWSER_ENGINE=webkit` or the default Chromium; the existing Playwright tooling supplies the image decoder. Browser binaries/system dependencies must be available.

```sh
BROWSER_ENGINE=webkit node scripts/check-story-rendering.mjs
CHROMIUM_PATH=/path/to/chromium node scripts/check-story-rendering.mjs
```

The unchanged public styles pass 21/21 full-viewport story-pixel checks in WebKit and 21/21 in Chromium across all seven story pages.

The WebKit pass uses iPhone viewport/touch emulation, scripted scroll positions and actual touch taps. It is not a physical iOS Safari test and does not measure native swipe momentum or address-bar animation.

## Safari bottom-toolbar tint follow-up

The user reported that the browser area still became white at document bottom after the root/body and theme-color change. Safari can derive its toolbar extension from fixed/sticky edge elements rather than the theme-color hint (WebKit issue 301756: https://bugs.webkit.org/show_bug.cgi?id=301756). The follow-up adds real opaque black elements at both viewport edges, enables `viewport-fit=cover`, makes the floating motion control black with white text, and accounts for the bottom safe-area inset in footer spacing and control positioning.

`CHROMIUM_PATH=/path/to/chromium node scripts/check-browser-edges.mjs` checks full-viewport edge pixels at the top, 500px down, document bottom and back at the top on all nine routes. Run with `BROWSER_ENGINE=webkit` for WebKit. It also checks the black theme metadata and viewport-fit setting. Captures are saved under the ignored `.impeccable/review/browser-edges-*` directories. These are rendered-content checks; they do not capture the native Safari toolbar or prove physical-device tint behavior.

## Motion toggle removal

Removed the shared Pause/Resume motion control, its client component and unused styles at the user's request. Motion continues to follow the operating-system reduced-motion preference through the existing scroll controller. Browser suites now check that the toggle is absent and that changing the system preference disables animation and video. The black Safari viewport-edge layers remain in place.

## Motion-quality refinement from the iPhone reference recording

The supplied 12.23-second recording shows the Framer reference launched from the Home Screen, with its load reveal followed by card transitions around 6–9 seconds. It does not show the candidate on the same physical phone, so it cannot establish a direct device-FPS comparison. The reference and baseline were additionally replayed with identical native scroll input at 390 × 797, device pixel ratio 3, with 4× CPU throttling in Chromium.

The measured scale-stability time after the first scroll stopped was 400ms for the reference, approximately 967ms for the baseline, and 400ms after this refinement. The previous shared normalized spring kept scale changing until the more precise lift finished. Scale and lift now have independent rest behavior. The bottom entrance control also now uses the reference's actual 200px travel, opacity fade, 2.5s duration and 0.8s delay instead of 300px / 2s / 0.6s.

Other changes: native rounded overflow replaces the redundant clip-path; upcoming video is warmed before entry; animation progress uses the CSS scene viewport; elapsed time is preserved across long frames, with the clock reset when returning from a background tab. Controlled trace paint/raster work fell in the updated replay, but this is not a physical-device frame-rate benchmark.

Validation: build/TypeScript pass; all 96 geometry/functional assertions pass; 20 spring response checks pass; all six new continuity checks pass in both Chromium and WebKit. The continuity test includes a visual viewport API change without a CSS scene resize and rendered video-corner pixels.

Reference, baseline and updated continuous recordings and trace evidence are kept outside the repository in `motion-refinement`. The final comparison video presents reference and updated output on one playback clock. Device-level smoothness still needs confirmation against the updated build on an iPhone.
