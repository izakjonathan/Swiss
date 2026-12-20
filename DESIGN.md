# Personal portfolio adaptation

The established Swiss geometry, Switzer font, 36px rounded cards, 10px gutters, native anchors, reveal timing and spring-based scale/lift response are preserved. Browser edges remain black.

Home has four scenes. Works uses the same black canvas and white rounded cards as Home, with five typographic project panels instead of unrelated demo imagery. Each case study has a two-viewport introduction, fixed overview and four stacked editorial sections: Challenge, Approach, Solution and Outcome. About retains the portrait parallax and three genuine contact/navigation rows. Services has three stacked service descriptions after its introduction. Footer links point to the personal portfolio and email.

Source: https://github.com/izakjonathan/webpage. Its five case studies deliberately use text overviews pending genuine screenshots. The original portrait and red artwork are the only migrated media. Personal editorial body copy uses a responsive 14–16px sentence-case size, 1.5 line height and limited measure. Longer personal headings must fit down to 320px without clipping.

The spring responses and reveal curves are preserved. The motion controller additionally selects normal reading flow in landscape viewports below 500px high so pinned content stays reachable. Layout-based scene measurements adapt to the new section counts. Black theme metadata, safe-area tint elements, reduced-motion flow and the grey Ih Home Screen icon are retained.

## Refinement pass

Hero typography fits both the measured line width and the actual available container height, with 64px of breathing room. This prevents the four-line introduction from clipping at 1440 × 768 and similar laptop sizes. Shared heading labels include natural word spacing for assistive technology.

Inner-page navigation links have 24px minimum targets and a 124px header; narrow headers size their columns to the text. The contact control is 28px high. Footer height accounts for the taller navigation targets. Previous/next project labels use quieter 11px metadata above 14px project names.

Long editorial paragraphs use sentence case, 1.5 line height and limited measure. Short cards reduce padding instead of shrinking the copy to 11px. Landscape stages use a 640px natural reading height and motion resumes when returning to portrait.

## Landing header restoration

The landing page uses the original reference header: 95px height, 42px top padding, two stacked Works/About links, original 10px column gap and compact Contact pill. Personal branding and real destinations remain. Services is available through the home panel and footer. Only widths below 360px reduce the two header column minimums to prevent overlap. Inner-page headers and height-aware hero typography retain the refinement.

## Unified Works card stack

Works uses the same `data-stack="home"` mode as the landing page. Its intro and successive cards shrink and lift with the shared card spring, rather than fading the intro and delaying the project-card response. White panels retain 36px radii, 10px outer gutters and 20px between scenes. The final project card leaves the track naturally before the black footer. Project heading entrances use the same reveal as landing tiles.
