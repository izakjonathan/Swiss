# Personal portfolio visual system

The site uses the Swiss Minimal reference’s Switzer typography, 36px rounded cards, 10px outer gutters, 20px between scroll stages and black browser edges. Personal content and original media come from `izakjonathan/webpage`.

## Shared header and footer

Every page uses the same reference header: 95px height, 42px top padding, two stacked Works/About links, a 10px column gap and the slim Contact pill. Header links have a 14px line height. Brand/navigation column minimums reduce from 95px to 74px below 360px to keep them separate from Contact. Personal branding and real email destinations remain.

The shared footer has the reference’s compact three-column arrangement: brand, two links, and a two-line contact action. It is 103px high on desktop and 118px below 1200px, plus the safe-area inset. Text is 12px on a 14px line height, with 25px top padding. Columns use 13% widths capped at 175px on desktop and 33% on mobile. Horizontal insets are 50px on desktop and 36px on mobile. Works uses a white footer with black text, as in its reference route; other page footers are black with white text. Services remains reachable through the shared footer and home panel.

The large footer lines keep the scroll-driven movement and personal contact copy. Longer personal phrases fit the viewport rather than clipping. About retains its contact list followed by the same compact footer links.

## Page composition

Home has four scenes. Works keeps the requested black canvas and white rounded cards and uses the same landing stack mode: intro and successive cards shrink/lift with the shared spring, with matching heading reveals. The final project card leaves before the reference-style white footer.

Each case study has a two-viewport introduction, fixed overview and four stacked editorial sections: Challenge, Approach, Solution and Outcome. About retains the portrait parallax and three genuine contact/navigation rows. Services has three stacked service descriptions after its introduction. Case studies remain editorial text overviews pending genuine screenshots; none are fabricated.

## Readability and motion

Hero typography fits both measured line width and available container height, with 64px of breathing room. Shared heading labels include natural word spacing for assistive technology. Editorial paragraphs use 14–16px sentence-case text, 1.5 line height and limited measure. Short cards reduce padding instead of shrinking the copy.

Spring responses and reveal curves are preserved. Short landscape viewports below 500px use normal reading flow with 640px stages so every paragraph stays reachable; motion resumes in portrait. System reduced motion, black safe-area tint elements and the grey Ih Home Screen icon are retained.

The hero scroll prompt automatically alternates its two labels on a six-second cycle: a 0.6-second eased roll every three seconds, following an initial three-second hold. It rolls upward into the alternate phrase and downward into the first phrase, matching the reference’s repeating motion. Hover does not interrupt the loop; other rolling links retain their hover behavior. Reduced-motion and landscape reading flow leave the first label static, and the anchor’s accessible name stays stable.

## Testing editor

A compact Editor button replaces the duplicated Works footer link, keeping the reference’s two-row, three-column footer geometry. The editor opens as one white 36px rounded, vertically scrolling dialog with section dividers, native colour pickers, hex fields, flat preview strips and a sticky save row. It has no tabs or nested cards. Closing or Escape restores the saved colours.

Only original white panels receive `data-color-section`. Home controls its introduction; About and Services share their palettes with their landing tiles. Works controls its introduction and all project tiles. Each case study controls its white hero and four editorial panels. Explicit section selectors override only those panels; black stories, portrait/artwork panels, page backgrounds and footer themes do not reference the editable variables.

## Home Screen viewport and prompt

Normal browser stages retain the reference’s stable `100vh`. In installed mode (display-mode standalone or iOS navigator.standalone), a shared scene-height variable uses the smaller of the small viewport and measured usable viewport, with bottom safe-area space reserved. Heroes, stacked cards, story tracks/anchors and contact stages share this value so the scroll geometry stays consistent. The footer progress calculation uses the visible viewport rather than the shorter safe stage.

Installed viewport measurements ignore the editor/keyboard and pinch zoom. The scroll prompt has an explicit 14px clipping line and isolated animated glyphs to keep both phrases painted in WebKit. Its cadence and easing remain unchanged. Black page and browser-edge surfaces remain fixed.
