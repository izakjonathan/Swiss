# Swiss Minimal visual system

Source: https://swissminimal.framer.website/. The explicit goal is to preserve its composition in Next.js.

## Typography

Self-hosted Switzer Regular, sourced from the reference. Desktop display headings use 17.695vw with -0.06em tracking and 0.8 line height; mobile uses 17.4vw. These unusually large values are deliberate reference measurements. Navigation and captions use 12px uppercase with 1.16 line height. Large story copy uses 19–36px.

## Layout

Black canvas, 10px desktop outer gutters and 40px corner radii. White viewport panels have 40px internal padding. Mobile: 6px gutters, 24px radii, 20px internal padding. Full-width one-pixel rules anchor navigation, captions and scroll affordances. White panels alternate with full-bleed photographic or video panels. No decorative shadows.

## Motion

Staggered line reveals on initial render, vertical sliding duplicate text on link hover, very small image zoom on work hover and two counter-moving footer marquees. Reduced-motion mode disables animation, smooth scrolling, and background video rendering while preserving the poster. A keyboard and touch operable footer control pauses video and marquees; focus also pauses marquees.

## Components

`Header`, `Roll`, `Title`, `Hero`, `Tile`, and `Footer` provide the shared system. Every page has one semantic h1; subsequent displays use h2. Native links preserve keyboard navigation and browser history. Images have source alt text. Skip navigation and visible focus are included.

## Assets

All font, photography and video assets are served locally. ASSETS.json records source URLs and provenance. Existing demo labels and contact destinations remain from the reference.
