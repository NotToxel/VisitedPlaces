# VisitedPlaces

**A personal atlas for where you have been and where you want to go.** Mark countries and sub-regions, see your travel coverage, and compare maps with friends using share codes. Your places stay in your browser; no account is required.

[![Version](https://img.shields.io/badge/version-2.7.1-476d50)](package.json) [![License: AGPL-3.0-only](https://img.shields.io/badge/license-AGPL--3.0--only-476d50)](LICENSE) [![CI](https://github.com/NotToxel/VisitedPlaces/actions/workflows/ci.yml/badge.svg)](https://github.com/NotToxel/VisitedPlaces/actions)

![A world map in VisitedPlaces showing visited, wishlist, revisit, and avoid destinations](docs/screenshots/01-world-map.png)

*The map with sample travel data. [See more screenshots](#see-it-in-action) · [Run locally](#run-it-locally) · [How your data works](#privacy-and-offline-use)*

## Explore your atlas

### Map

Explore the world with pan, zoom, country details, and regional drill-downs. Mark places as **Visited**, **Wishlist**, **Revisit**, or **Avoid**, or clear a status when your plans change. Use **express marking** to choose a status and apply it across the map with successive clicks. Switch to the hex map for an alternative view of your country statuses.

Search for countries, regions, or cities to find your way around. City results help you locate the surrounding country or region; tracking is at country and sub-region level. Marking a sub-region can also update its parent country's status.

### Places

Browse the directory with country, region, and city search. Matching places are grouped by country. Filter by continent or status, sort by name or status, and use quick controls to mark countries without leaving the list.

Open a country's detail panel to search and filter its supported sub-regions, change individual statuses, mark all regions visited, or clear them together. On mobile, details open in a sheet.

![Places directory with country status controls and coverage statistics](docs/screenshots/03-country-directory.png)

### Insights

See your overall coverage, travel totals, continent rankings, regional charts, and sub-region progress. Explorer levels and achievements give you milestones to work toward, with earned badges and hidden achievements to discover. Revisit counts toward explored coverage because it represents somewhere you have already been.

![Insights dashboard showing coverage, continent progress, and regional charts](docs/screenshots/04-analytics-dashboard.png)

### Compare

Copy your share code from Settings or Compare, then add friends' codes to a saved comparison group. Manage multiple groups, rename travelers, and explore everyone's statuses on a shared map, including supported sub-region comparisons.

Find shared visits, wishlists, return plans, differences, and a travel compatibility score. **Ideas for a trip together** highlights shared interests; **Places to share** matches someone's past visits with another person's wishlist. Places anyone marks Avoid are excluded from these suggestions. Friends' maps are snapshots of their imported codes; paste an updated code when their plans change.

![Compare page showing two travelers, a combined map, and shared travel statistics](docs/screenshots/05-compare-mode.png)

### Places you've called home

Enable **Settings → Track places you've lived** to record countries and regions as past or current homes alongside their travel statuses. Add multiple residency periods, dates, and notes, filter the directory by Lived, and view your residency timeline in Insights.

### About and settings

About explains the app, its privacy principles, and the open-source project. Settings holds light and dark themes, residency tracking, map export and import, and a confirmed data reset. The interface uses warm paper and cartographic greens in light mode, deep ink in dark mode, and layouts adapted for desktop and mobile.

## Start tracking

1. Find a country on the Map or in Places and choose its status.
2. Open supported countries to mark individual regions.
3. Visit Insights for your coverage or Compare to explore maps with friends.
4. Use **Settings → Export your map** to copy a backup or share code.

Your places save automatically in this browser. Importing a code in Settings **replaces your current places**. Adding a friend's code in Compare keeps your own map intact.

## See it in action

Screenshots use sample travel data.

<details>
<summary>Regional maps, hex view, and place details</summary>

![United States regional map with marked states and a territory list](docs/screenshots/06-regional-drilldown.png)

![Hexagonal map view](docs/screenshots/02-hexagon-map.png)

![United States detail panel with sub-region controls](docs/screenshots/07-subregions-drawer.png)

</details>

<details>
<summary>About, settings, residency timeline, and express marking</summary>

![About VisitedPlaces](docs/screenshots/15-about.png)

![Settings with theme, tracking, and data controls](docs/screenshots/16-settings.png)

![Residency timeline with sample past and current homes](docs/screenshots/17-residency-timeline.png)

![World map with express marking controls](docs/screenshots/18-express-marking.png)

</details>

<details>
<summary>Mobile views in the light theme</summary>

**Map and regional map**

<p><img src="docs/screenshots/08-light-mobile-map.png" alt="Light theme world map on mobile" width="300"> <img src="docs/screenshots/09-light-mobile-regions.png" alt="United States regional map on mobile" width="300"></p>

**Places and sub-region detail**

<p><img src="docs/screenshots/10-light-mobile-places.png" alt="Places directory on mobile" width="300"> <img src="docs/screenshots/11-light-mobile-place-detail.png" alt="United States sub-region detail sheet on mobile" width="300"></p>

**Insights and Compare**

<p><img src="docs/screenshots/12-light-mobile-insights.png" alt="Insights dashboard on mobile" width="300"> <img src="docs/screenshots/13-light-mobile-compare.png" alt="Compare maps page on mobile" width="300"></p>

**About**

<p><img src="docs/screenshots/14-light-mobile-about.png" alt="About VisitedPlaces on mobile" width="300"></p>

</details>

## Run it locally

Requires **Node.js 20+** and **npm 10+**.

```bash
git clone https://github.com/NotToxel/VisitedPlaces.git
cd VisitedPlaces
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). To build the static site:

```bash
npm run build
npm run preview
```

Deploy the generated `dist/` directory to a static host. Configure a fallback to `index.html` for page routes such as `/list` and `/compare`. The app does not need a backend or environment variables.

## Privacy and offline use

- **Your travel entries stay local.** Zustand persists them in `localStorage`. There are no accounts or application servers receiving your map. Share codes contain your places, including residency details you record, so share them with that in mind.
- **Country tracking uses bundled data.** Country metadata and world geometry ship with the app. Once the app assets are available, marking countries, viewing insights, and using share codes do not depend on a data API.
- **Some details need a connection.** Most sub-region maps load Natural Earth geometry on demand; the Singapore override and some flag images also use external sources. City and region-name search indexes load from this site's own files as needed. Search text is not sent to a geocoding service.
- **Browser storage belongs to this browser.** Clearing site data removes your saved map and comparison groups. Keep an exported code if you need a backup or want to move devices.

## For contributors

This is a React 19 and TypeScript app built with Vite 7. Zustand holds local state, React Router handles the pages, react-simple-maps and D3 render maps, and Recharts powers Insights. Styling combines CSS design tokens with Tailwind utilities. Read [AGENTS.MD](AGENTS.MD) for architecture, project conventions, and feature guides.

```bash
npm run lint        # ESLint
npm run test:run    # Vitest
npm run build       # TypeScript check and production build
npm run screenshots # Refresh README images while the dev server is running
```

The screenshot script seeds a **sample map** in a fresh browser context and writes images to [`docs/screenshots/`](docs/screenshots/). It does not use your personal browser data.

### Data and attribution

- World boundaries: [world-atlas](https://github.com/topojson/world-atlas), bundled as [`public/countries-110m.json`](public/countries-110m.json).
- Sub-region geometry: [Natural Earth admin-1](https://github.com/nvkelso/natural-earth-vector), fetched on demand for most countries; Singapore uses a [planning-area GeoJSON source](https://github.com/yinshanyang/singapore).
- Country metadata: bundled in [`src/data/countries.ts`](src/data/countries.ts), compiled from [REST Countries](https://restcountries.com/).
- Country flags: [FlagCDN](https://flagcdn.com/). Sub-national flags: [iso3166-flags](https://github.com/amckenna41/iso3166-flags).
- Place search: [GeoNames cities500](https://download.geonames.org/export/dump/) under CC BY 4.0. See [coverage and attribution notes](public/place-index/README.md).

## License

VisitedPlaces is licensed under [GNU AGPL v3.0 only](LICENSE).
