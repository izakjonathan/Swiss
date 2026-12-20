# Swiss Minimal visual system

Reference: https://swissminimal.framer.website/. Native Next.js App Router, CSS and a small shared scroll controller; no Framer runtime or animation dependency.

## Shared geometry

Cards use 10px outer gutters, 36px radii (46px on project video intros), and 40px internal horizontal padding, reduced to 26px below 1200px. Viewport stages use the reference's `100vh`, with 20px between stacked stages. The shared header is 95px high with 42px top padding. Hero content has 15px bottom compensation; its bottom control is 38px high, followed by 38px of panel padding. Display text is Switzer Regular, `clamp(60px,17.5vw,240px)`, 0.8 line height and -0.06em tracking. Masks have no added padding or collapsing negative margins.

The Home template card uses 16.4vw on mobile. Project/list captions use centered 12px text with 12px inset below the rule. Body copy is 12px / 1.16, including mobile. Mobile footer links occupy 118px (25px top, 28px text, 65px bottom). Desktop footer links use the reference's compact 13% columns and 103px total height.

## Route families

- Home: four viewport scenes in a sticky stack. The first three cards shrink/lift behind the next; the final card leaves with the track. Black contact section occupies one viewport.
- Works: white canvas; pinned intro fades away. Six full-height cards pin and shrink. Spotify, O'Neill and Breitling use videos, with static imagery on the other list cards. Its ending repeats Work with us in black on white.
- About: two-viewport intro track reveals a fixed black story stage. A full-height studio image covers it with half-speed background parallax. Five large horizontal contact rows follow. The studio photograph is the actual UC93 reference asset.
- Projects: all six have local inline video heroes, fixed black story stages, three full-height gallery scenes with the first two pinning/shrinking, and two large horizontal closing lines. There is no replacement white closing card.

At 390×844, document heights match the reference: Home 4398px, Works 6990px, About 3338px, every project 5222px.

## Motion

Only the intended load headings use masked entrance motion: 300px travel, two seconds, cubic-bezier(.11,.68,.17,.99), with 0.2-second stagger. Header enters from -200px over 2.5 seconds after 0.8 seconds. The bottom scroll control enters from 200px with an opacity fade over 2.5 seconds after 0.8 seconds. Inner-page headings are already settled when their stages enter, avoiding the earlier late masks.

Scroll effects use exact integration of the reference's spring responses, retaining position and velocity across events, stops, reversals and resize. Home cards use k500/c60/m1; gallery cards k590/c60/m1.3; horizontal text k708/c60/m0.9. Works intro and both fixed story types have their separate source fade responses. Native document scrolling is unchanged. The controller measures natural scene geometry, uses the CSS scene viewport for scroll thresholds, and writes transforms/opacity through one scheduled animation frame loop. The loop stops when settled. Media visibility and covered-card playback are managed outside it.

Horizontal rows travel from -1360px/+1550px according to whole-document scroll progress. Home's first contact phrase is fitted to stay readable, preserving the user's explicit preference over the clipped reference. Contact line heights remain measured from the source typography so this does not shift the footer.

## Retained accessibility and navigation

The user removed the pause/resume control. Reduced motion removes pinning, scaling and entrance masks, lays the story stages into normal reading flow and shows video posters. Native links, keyboard focus, a skip link and the Next.js smooth-scroll integration remain. Works route navigation resets to the top without reverse scrolling; its in-page anchor lands on the same first-card boundary as the reference.

All fonts, photography and videos are local. ASSETS.json records source provenance. The native implementation preserves the demonstration content and contact destinations; they are not production business details.

Scale and lift settle independently: scale uses the reference motion-value rest thresholds (0.001 value / 0.01 per second), while lift keeps its more precise pixel tail. Visible elapsed time is not capped to 50ms per frame; the exact spring solver catches up after a long frame. Background visibility changes cancel the pending animation frame and restart its clock on return.

Cards use native rounded overflow clipping without a second clip-path mask. Video playback is warmed within one viewport of entry, with covered-card and reduced-motion pauses retained. Scene progress uses the measured CSS stage height, avoiding changes from a transient browser viewport-height API update.
