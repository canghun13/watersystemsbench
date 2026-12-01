# Water Systems Bench

Water Systems Bench is an English-language, global workflow hub for sizing, checking, troubleshooting and planning real-world water systems from source to use.

- Domain: [watersystemsbench.com](https://watersystemsbench.com)
- Repository: [github.com/canghun13/watersystemsbench](https://github.com/canghun13/watersystemsbench)
- Contact: [canghun13@naver.com](mailto:canghun13@naver.com)
- GA4: `G-7FB08YPX7C`
- Stack: static HTML, CSS and vanilla JavaScript
- Deployment: GitHub Pages with Cloudflare

## Current implementation

December1 Storage Planner upgrade adds an explicit repeating refill-window mode on the existing URL. It separates cycle supply deficits from no-supply-gap balancing storage and recovery with simultaneous demand,while preserving the original outage model/default3200L. Current input records support Copy/Print;newtarget-only styles preserve sharedassets andtheRainwatertablefix. `verify:calculations` now runs1021assertions(912prior+109new). Contract:`docs/storage-refill-window-upgrade-2026-12-01.md`;current verification/deployment status:`docs/weekly-growth-review-2026-12-01.md`. No newURL/tool/cluster;inventory112/59 unchanged.

November24 selected correction:the Rainwater Tank Days-of-Supply Simulator's computed monthly table now has a focusable local scroll region and a target-only shrinkable result panel. Its numerical engine,all112HTML pages,sharedCSS/helpers andsitemapdates remain unchanged. That release retained912assertions;the current total is above. Dedicated computed-mobile regression:`tools-qa/rainwater-result-table-browser-qa.mjs`;scope/live guard:`tools-qa/rainwater-result-table-release-qa.mjs`. `docs/weekly-growth-review-2026-11-24.md` records completion/deployment status. At that release the provisional Storage refill-window design was deferred;December1status is above.

November19 correctness fix:editing a shared tool form now invalidates its previous report and disables Copy/Print until recalculated. Numerical formulas,HTML,CSS and sitemap remain unchanged. `verify:calculations` includes858 prior numeric/basis assertions plus54 result-lifecycle assertions(912 total). The full browser runner accepts `WSB_QA_DATE` only with a fresh `WSB_QA_REPORT`;do not overwrite historical evidence. Dedicated native-edit verification:`tools-qa/result-invalidation-browser-qa.mjs`. Exact scope and release evidence:`docs/weekly-growth-review-2026-11-19.md`.

The initial scope and validated expansions are implemented: 112 public HTML pages comprising 7 core pages, 10 connected system hubs, 59 working tools, 22 guides and 14 references.

The ten workflows are:

1. Pumps, Pressure & Pipe Flow
2. Wells, Storage & Rainwater
3. Irrigation & Sprinkler Systems
4. Water Treatment & Water Quality
5. Greywater Reuse Planning
6. Vehicle Wash Water Reclaim Planning
7. Metal Finishing Rinse Water Optimization
8. Monitoring Well Purging & Low-Flow Sampling
9. Water Laboratory Calculations & QA
10. Rainfall Records & Gauge Networks

The Water Treatment & Water Quality cluster starts at `/systems/water-treatment-quality/`. Its eight tools use tested or user-supplied values, show their methods and limitations, and do not claim potable-water safety, regulatory compliance or an approved design.

The Greywater Reuse Planning cluster starts at `/systems/greywater-reuse/`. Its five tools connect measured household supply, ET-based landscape demand, laundry event distribution, receiving-basin capacity and user-entered economics without approving a source, end use, potable connection or local compliance.

The Vehicle Wash Water Reclaim Planning cluster starts at `/systems/vehicle-wash-water-reclaim/`. Its five tools connect a matching meter/vehicle baseline, process-stream balance, delayed peak buffer, spot-free RO production and facility economics without selecting treatment or approving reclaimed-water quality or discharge.

The site uses the Hydraulic Field Bench design system, SI-first calculations with common US customary units, unique metadata and canonical URLs, JSON-LD, breadcrumbs, GA4, sitemap, robots and `llms.txt`.

The Matrix Spike Recovery Calculator also reviews local sample/analyte CSV records with per-row SOP limits, explicit uncomputed rows and full audit export/copy. Its original single-record engine/form is preserved. This existing-page upgrade adds no new public URL or acceptance policy.

The TSS & VSS Gravimetric Calculator supports TSS-only records without an ignition measurement. Unmeasured volatile/fixed fractions stay not determined; the original combined calculation remains the default. See `docs/solids-scope-upgrade-2026-11-11.md`. `verify:calculations` now includes59 additional independent scope assertions(858 total). Use `npm run qa:solids-scope` with the existing guarded server on4211, a new dated `WSB_QA_REPORT` and optional `WSB_QA_IMAGES`; its bounded15-page/five-width scope is not a full-site browser rerun.

## Local preview and QA

Node.js 20 or later is required.

```bash
npm run generate
npm run serve
```

In another terminal:

```bash
npm run qa
npm run verify:calculations
npm run qa:browser
```

`npm run generate` refreshes committed HTML and machine-readable site files. `npm run qa:browser` runs the current112-page Chrome matrix, all59 default results/resets, applicable unit switches and rainfall/protected interactions. Set `WSB_QA_FULL=0` for the explicitly scoped15-page release/protected matrix, or `WSB_QA_INTERACTIONS_ONLY=1` for a development supplement with no render-matrix claim. The runner defaults to port4207; start `server.mjs` with that `PORT` or override `WSB_QA_BASE`. Use the configured Node/Playwright runtime through `NODE_PATH` and installed Chrome; no installation/reset. `WSB_QA_REPORT` and `WSB_QA_IMAGES` select dated evidence locations. Historical reports/runners retain their own release counts; validating old JSON is not a fresh browser run.

The local QA server replaces requests to the six approved analytics hosts with a local no-op response and records intercepted/completed counts. This keeps automated QA out of GA4 while the committed production pages retain `G-7FB08YPX7C` unchanged.

For the November4 Matrix Spike upgrade, use `npm run qa:matrix-spike` with the guarded server on port4211 (or `WSB_QA_BASE`). It checks21 selected/related/protected pages at all five widths and detailed batch/file/export/print plus protected interactions. Choose fresh dated `WSB_QA_REPORT` and `WSB_QA_IMAGES` paths; never overwrite historical evidence. `verify:calculations` includes97 independent batch assertions in addition to702 existing assertions. The target-only generator hook is guarded by111 unchanged public HTML pages and43 preserved assets/configuration files. See `docs/matrix-spike-batch-upgrade-2026-11-04.md` and the weekly review for exact release evidence.

GitHub Pages uses `_config.yml` as the production publication boundary. Repository documentation, planning files, QA tooling and package metadata remain available in Git but are excluded from the deployed artifact; the112 public routes and their runtime assets remain published.

## Repository workflow

Before changing the site, confirm the checkout, `origin`, active branch, working-tree state and latest commit, then read [handover.md](handover.md). Preserve user-managed content and unrelated changes.

Before finishing, inspect the diff, run relevant calculation/static/navigation/browser checks, update the operational documentation, commit, push `main`, and confirm local `HEAD` equals `origin/main`.

## Key documents

- [Handover](handover.md)
- [Project plan](docs/project-plan.md)
- [Page inventory](docs/page-inventory.md)
- [Information architecture](docs/information-architecture.md)
- [Content and tool specification](docs/content-and-tool-spec.md)
- [QA and operations](docs/qa-and-operations.md)
- [Water treatment implementation specification](docs/water-treatment-quality-spec.md)
- [Greywater expansion research and specification](docs/greywater-reuse-expansion.md)
- [New cluster discovery](docs/new-cluster-discovery-2026-08-11.md)
- [Vehicle wash reclaim expansion specification](docs/vehicle-wash-water-reclaim-expansion.md)
