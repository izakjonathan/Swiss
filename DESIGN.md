# Swiss Minimal visual system

Source: https://swissminimal.framer.website/. The explicit goal is to preserve its composition in Next.js.

## Typography

Self-hosted Switzer Regular, sourced from the reference. Display headings use clamp(60px, 17.5vw, 240px) with -0.06em tracking and 0.8 line height across desktop and mobile. These unusually large values are deliberate reference measurements. Navigation and captions use 12px uppercase with 1.16 line height. Large story copy uses 19–36px.

## Layout

Black canvas, 10px desktop outer gutters and 36px corner radii. White viewport panels have 40px internal padding. Mobile follows the measured 10px gutters, 36px radii and 26px internal horizontal padding. Full-width one-pixel rules anchor navigation, captions and scroll affordances. White panels alternate with full-bleed photographic or video panels. No decorative shadows.

## Motion

Home uses a 100svh panel track with 20px gaps. Its first three scenes stick to the viewport while their panels scale from 1 to 0.65 and lift 0 to -100px as the following scene crosses one viewport. The scale/lift progress follows the reference’s published overdamped spring (stiffness 500, damping 60, mass 1), integrated analytically with poles -10 and -50. It continues settling between scroll events and retains state across browser resize events. The last scene leaves normally. The Works intro pins at full scale behind the list; About and project intros use normal scrolling.

Headlines reveal through line masks from translateY(300px), with the reference’s cubic-bezier(.11,.68,.17,.99), a two-second duration and 0.2-second line stagger starting at 0.2 seconds. The header enters from -200px over 2.5 seconds after 0.8 seconds. Home panel titles complete their entrance together with the page, so they are readable during handoff. Other offscreen headings reveal once when entering. Header and scroll affordance enter after the first headline begins. Rolling small text links retain hover feedback.

Contact occupies a full viewport, centered with 90px/20px vertical padding, allowing the last card to clear the screen. Contact typography moves in opposing horizontal directions from -1360px/+1550px according to document scroll progress, with its own overdamped spring (stiffness 708, damping 60, mass 0.9); it does not loop autonomously. The long contact phrase uses 14vw so its full text remains readable on mobile, an intentional improvement on the reference’s clipped phrase. The looped silent video pauses offscreen, when covered, in a hidden tab or when motion is paused. Reduced motion shows text immediately, removes pinning/scaling and holds the video poster. A manual resume can explicitly restore motion.

Geometry is cached on resize. One passive scroll listener schedules transform writes through requestAnimationFrame; observers and listeners disconnect on navigation. Animated panels keep a stable perspective transform and will-change without changing layers at scroll boundaries. A rounded inset clip preserves smooth media corners; panel focus outlines sit inside that clip. ResizeObserver refreshes scroll geometry after layout or font changes. The frame loop stops once the spring settles. Media state changes run outside that loop.

## Components

`Header`, `Roll`, `Title`, `Hero`, `Tile`, and `Footer` provide the shared system. Every page has one semantic h1; subsequent displays use h2. Native links preserve keyboard navigation and browser history. Images have source alt text. Skip navigation and visible focus are included.

## Assets

All font, photography and video assets are served locally. ASSETS.json records source URLs and provenance. Existing demo labels and contact destinations remain from the reference.
