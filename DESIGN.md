# VisitedPlaces design direction

The survey desk is a quiet, map-led workspace for recording places and seeing coverage. It uses familiar cartographic cues without pretending to be a paper artifact. The map is the primary surface; the directory, analytics, comparison, and settings screens share the same type, color, and rule system.

## Visual system

- **Light:** warm off-white ground, pale paper surfaces, fine grey-green rules, dark green text.
- **Dark:** deep blue-green ground, lighter ink panels, warm ivory text, brighter status accents. Dark mode is designed independently for contrast rather than inverting light values.
- **Type:** self-hosted Newsreader for headings and figures; self-hosted DM Sans for controls and body text. System fallbacks remain available offline.
- **Status colors:** green visited, violet wishlist, ochre revisit, coral avoid. Always pair color with a label or icon in controls.
- **Surfaces:** solid backgrounds, restrained borders, tight radii, and minimal shadows. Motion is limited to feedback and respects reduced-motion preferences.

## Interaction and layout

- Desktop map has a permanent status sidebar and a wide map canvas. Search and view controls are centered over the canvas; the smaller zoom reset sits at its lower right. World and Hex remain equal choices.
- Hex labels start enabled. Tiles keep fixed hit areas, with hover, focus, search and selection outlines drawn above the grid. The comparison hex map uses a tighter fit and a taller viewport. Exploring regions from Hex opens the regional map directly with a brief reveal after loading, respects reduced motion, and returns to Hex on Back.
- In a country drill-down, the back link and country name become the sidebar heading on desktop and a compact header above the map search on mobile.
- The map's place pop-up, territory list, tooltip, and region cards use solid survey surfaces, ruled borders, and semantic status accents. On mobile, place options open as a bottom sheet over a dimmed map.
- Territory lists start collapsed when the viewport is at most 1100 pixels wide or 700 pixels tall; users can expand them from the header, and a search match opens the list automatically.
- Checkboxes share an 18-pixel survey control with a clear checked mark, token-based colors, and visible keyboard focus. Compact map controls use the same shape at 16 pixels.
- Express marking uses the same map control surface and semantic status colors in both themes, with a compact selector below the search controls.
- Mobile map uses a fixed status sheet above a four-item bottom navigation. The sheet expands to reveal status visibility toggles. In country drill-downs, Reset Zoom sits beside the country header and the territory list sits below search; Express marking moves the list beneath its controls.
- Places search includes countries, regions, and cities by default using the map search indexes, with matching regions, cities/towns, and places in separate ruled rows beneath each country, retaining area context and type labels. Long match lists expand inline. Continent and status filters have separate labeled rows; an inline sort selector sits beside the result count above the directory and shows the available orders. Country rows and their keyboard-accessible names open details immediately, without a separate Regions button; directory regions use the bundled name/ID index without loading map geometry, with loading and retry states. Only the visible desktop panel or mobile drawer is mounted. Countries with a single country-wide region show country controls only, without a redundant regional tracker.
- The Places directory uses readable rows with direct status actions. Analytics favors clear figures and continent coverage. Compare keeps share-code setup prominent.
- Narrowed Places filters use filled continent or status colors and a persistent result summary with a clear action. Marked directory rows carry a faint status tint and a colored badge.
- A new user starts in light mode. Existing persisted theme preferences are respected. Theme can be changed in Settings.
- The comparison map uses one green scale for shared visit coverage, including Revisit as a past visit. Country selection opens an inline per-person breakdown, also reachable from destination lists. Country details appear only after selection; there is no persistent country dropdown. A country search and World/Hex controls sit above the comparison map. Both map views share visit counts, colour scale and country details. Country shapes use only the custom map tooltip, with accessible descriptions instead of native SVG titles. An expandable Comparison details section directly below the map contains six statistics and the full country breakdown, with a bordered summary and an explicit Show details / Hide details control. Country buttons use the shared FlagImage component. Trip ideas combine Wishlist and Revisit; Places to share matches visits with someone else’s wishlist. Either list excludes countries anyone marked Avoid. Regional comparisons remain available from country details.
- The app keeps bundled country data, local storage, and the existing offline model. Fonts are bundled with the app.

## Implementation

Design tokens and survey-specific components are in `src/survey.css`; the shared semantic tokens remain compatible with existing map and chart components. New UI should use those tokens, avoid inline visual values, and check desktop and mobile in both themes.
