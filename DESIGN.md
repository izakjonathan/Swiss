# Personal portfolio adaptation

The established Swiss geometry, Switzer font, 36px rounded cards, 10px gutters, native anchors, reveal timing and spring-based scale/lift response are preserved. Browser edges remain black.

Home has four scenes. Works uses a white canvas and five typographic project panels instead of unrelated demo imagery. Each case study has a two-viewport introduction, fixed overview and four stacked editorial sections: Challenge, Approach, Solution and Outcome. About retains the portrait parallax and three genuine contact/navigation rows. Services has three stacked service descriptions after its introduction. Footer links point to the personal portfolio and email.

Source: https://github.com/izakjonathan/webpage. Its five case studies deliberately use text overviews pending genuine screenshots. The original portrait and red artwork are the only migrated media. Personal editorial body copy uses a responsive 12–15px size, 1.45 line height and limited measure. Longer personal headings must fit down to 320px without clipping.

The motion implementation in `components/ScrollMotion.tsx` and its spring response functions are unchanged by this migration. Layout-based scene measurements adapt to the new section counts. Black theme metadata, safe-area tint elements, reduced-motion flow and the grey Ih Home Screen icon are retained.
