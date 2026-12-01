# Storage Planner repeating refill window

December 1, 2026. **EXISTING-UPGRADE GO — Storage Tank Planner repeating refill window.** This contract precedes public edits. Start clean main `0f77fdd926e99b297907d39228f5ccb2c4811948`, equal fetched/actual remote, 0/0. Existing inventory112/59 tools. The November24 design was deferred, not deployed; this is its explicit existing-page reassessment, not a renamed new-cluster candidate.

## Evidence and selection

Current GSC Storage1click/4impressions/8.75 and guide0/9/15 remain weak. Do not claim that as sufficient alone. Bing Storage9clicks/173impressions/4.3410 versus prior committed7/138/4.6232 and7/130/4.6923, with unknown dates. These are repeated export signals, not matched weekly lift or joined query/page attribution. Separate keywords include weekly intermittent municipal supply4impressions,1GPM/8hours/3000gallons2impressions,and1GPM/8hours/30GPM-for6hours1click/1impression. New refill-time/requirement variants are tiny additional observations. No volume/KD estimates. GA4 Storage9titleviews/8activeusers is unjoined secondary evidence.

At most3 editorial candidates (search30/ranking20/value20/gap15/ROI15): Storage83(23/17/19/12/12), PipeID74(26/19/12/5/12), PumpCurve73(22/16/16/6/13). Existing ID/schedule lookup and curve-reading workflows already address their observed intents. Recent Matrix/Pressure/TSS changes remain preserved. Storage gates A–G pass: repeated real Bing signal with GSC limitation; matching refill/storage intent; verified missing repeat-cycle timing; useful source-deficit/recovery decision; demonstrated long tails; existing URL; bounded isolated implementation. No stronger concrete PriorityA defect found:112static/publication/navigation/Analytics and912existing checks pass; native production Storage/Rainwater at390/1280 gives expected3200L/100%,overflow0 andnativeedit-clears,Analytics4blocked/0completed. Earlier excluded-URL503 does not reproduce in two full32-request samples today,all expected200/404. Not claimed permanently cured or fixed by this feature.

Priority B selected before Priority C. No40-family discovery/full exclusion reconstruction/expansion NO-GO claim. Latest new cluster remains October30 Rainfall;future C must reconcile the named157previous+40screened boundary and all dispositions. Low organic traffic is not a HOLD reason.

## Fresh sources and competitor check

- [NC State Extension, Required Pond Capacity](https://content.ces.ncsu.edu/water-needs-assessment-tool-a-guide-for-technical-specialists), read December1: cumulative supply/demand and persistent deficit cannot be solved by storage. Agricultural monthly pond method is not a municipal design rule. Our exact two-phase constant-demand derivation below is separate from its pond algorithm.
- [EPA816-R-17-001, section10.4.4/Tables10-1–2](https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=P100XHB2.TXT), checked December1: pumping availability and demand variations must be distinguished from average volume. No legal/day-of-storage target borrowed.
- [EngiMetric fill time](https://www.engimetric.com/water/water-resources/tank-fill-time-calculator/) and [storage](https://www.engimetric.com/water/water-resources/tank-storage-calculator/), public rendered forms/methods revisited December1: volume/flow/fill-time and shape/demand×residence-days/pump-duty workflows. Their displayed methods do not couple one repeat interval/refill window with simultaneous constant demand and no-supply-gap working storage. Text/form inspection, not execution of competitor calculators; not a claim that no competitor exists. Formula authority is not competitor output.

## Target and preservation

Keep `/tools/water-storage-tank-sizing-planner/`, title/H1/description/canonical and original `computeStorageTank` byte-identical. Default remains original outage-total balance:2000L/day,3days,5L/min4h/day,20%reserve,90%usable =>3200L;edited3000L/day=>7200L. New explicit repeating-window mode, not reinterpretation of old results. No new URL/tool/cluster, guide rewrite, shared helpers/conversions/styles/navigation/Finder/backend/API/dependency. Only target HTML/date/registry body plus target JS/dedicated CSS and target sitemap lastmod may change.111otherHTML/allother38oldJS/CSS assets including the November24 Rainwater fix and exact homepage/five badges protected. Generator unchanged outside target tool object. Package changes only verification entry.

## User job and exact model

Owners/operators with scheduled mains, well or transfer availability compare repeat schedules and existing storage. Inputs D daily demand(L/day orUSgal/day),Ccycle days,Honecontiguous refill-window hours per cycle,Qreliable sourceflow(L/min orUSGPM),Rreserve%,Fusablefraction,Eexistingnominalcapacity. Internal L,L/h,h. Constant demand throughout both phases; no start-time input because only the repeating working swing is sized, not a specified initial level.

T=24C,d=D/24,V=DC,S=60QH,G=T−H,W=dG,netfill=60Q−d. First compare supply S against cycle demand V. If S<V, continuing shortfall V−S: no finite sustainable tank size, capacity/recovery outputs null,not0. Minimum sourceflow V/(60H) if H>0;with H=0 it is unavailable. Zero source/window with positive demand is deficit,not invalid arbitraryzero. Do not silently accept a real deficit with a tolerance. Tiny deficits must display less-than precision,not misleading0L; warn that converted/rounded values can change the sign near exact balance.

If S≥V: recovery=W/netfill (W=0 gives0), requiredusable=W(1+R/100),nominal=requiredusable/F,additional=max(0,nominal−E). Check positive netfill when W>0 to avoid a finite-input floating boundary producing Infinity. Report supply/demand/margin,no-supply hours,working swing,simultaneous-demand netrefill,recovery/window slack,usable/nominal/additional. Exact source balance has no margin. Continuous adequate source gives zero *balancing* swing,not approval of zero installed tank. Reserve is allowance on swing,not guaranteed extra outage duration. Excess available inflow needs proper level control. Existing nominal storage assumes the same usable fraction.

Bounds after SI conversion in new mode:finite D>0≤1e8,C>0≤365,0≤H≤T,0≤Q≤1e5,R0–200%,0<F≤1,E0–1e8L. Inactive fields hidden/disabled/ignored but retained and converted on unit changes. Reset restores outage/SI/defaultfields; second conversion must work. New mode option disabled script-off. All native edits/mode/unit changes clear report/copy/print until explicit rerun. Copy/print current input record excludes inactive controls,includes units/mode/title/result/canonicalURL/notes. Target CSS hides forms/nav/actions/articles/uncomputed/error packet. No nativeOSprint/PDFpagination claim.

The observed30GPM-for6hours keyword is adjacent peak-pattern evidence,not an intent fully solved by this constant-demand model. No burst-demand/overlap/multiple-window sizing is claimed. Extremely small input magnitudes or nonfinite derived values return numericalprecision errors ratherthan invented zero orInfinity.

## Independent hand fixtures

- D2400,C1,H8,Q10:V2400,S4800,G16,W1600,net500L/h,recovery3.2h;R20/F.8 =>nominal2400L. Existing1000=>additional1400;existing3000=>0.
- Q5:exact cycle balance,recovery8h,same2400nominal;Q4:480L/cycledeficit,nullsustainablecapacity. Any actual negative supplymargin remains deficit.
- C7,H8,Q40:V16800,S19200,G160,W16000,net2300,recovery160/23h,nominal24000L. FractionalC.5/H4/Q10:W800,recovery1.6h,nominal1200L.
- H24,Q5,D2400:zero balancing swing/recovery with adequate continuous source. H24,Q100/60 exactcontinuousbalance must stay finite.
- 2400USgal/day and10USGPM yield2400USgal nominal atsamegeometry/R/F,using exact3.785411784L/USgal. Test independent physical-equivalent units,low/high,zeros,negative/nonfinite/too-long window/limits/reserve/usable/existing,near balance anddefault3200/7200 unchanged.

## QA and release

Keep912old assertions; add literal new numeric/decision fixtures without computing expected values from production. Dedicated5widths390/768/1024/1280/1440:target default/repeat/weekly/deficit/zero/continuous/existing/units/mode/reset/invalid/recovery/stale/copy/print/script-off/currentrecord;relevant Storageguide,Rainwatercomputed12×5table,pressure,TDH,TSS,stabilization,Finder59/home controls. Native rightmost/keyboard scroll retains November24fix. Actualscreenshots inspected,not geometry-onlyvisualPASS. Sourcehashes stable,console/networkerrors0,exact-six-host Analytics installed before firstnavigation,completed0. Static112,source scope,protectedbadges,one sitemapdate andgeneratorreproducibility. Pushmain/exact-SHA Pages,actualdomain code/source/canonical/bot/redirect/private404 andproduction5widths;handover/finalGitrefs0/0clean. Preserve all503 failures if they recur,do not retry until a luckypass.

## Completed implementation

Implementation`86869ca81c6958cadadcb5cf8e6d5da5c9262541`,exact-SHA Pages46576658398success.109newliteralassertions,1021total;static112/sourcepreservation/generatorreproductionpass. Final-source localandproductioneach90renders/95geometry/5Rainwater12×5tablecases/14screenshots/9stablehashes across5widths,errorlists0,Analyticscompleted0(localserver90blocked,production90blocked). Originaloutage3200/7200preserved;newcycle/deficit/precision/mode/unit/reset/copy/print/script-off/controlscenarios pass. Actualfive-widthrepresentatives and390/1280printinspected,notnativeOS/PDFpagination/full560orfull59browserclaim. Actual-domain37source/index/bot/redirect/boundarychecks pass,including11excluded404. No newtool/URL/cluster. Fullcurrentrelease/Gitrecord:`weekly-growth-review-2026-12-01.md`.
