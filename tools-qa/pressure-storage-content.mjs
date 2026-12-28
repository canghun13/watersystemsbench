// 28 December 2026 expansion: two pressure-vessel tools and two lookup references.
import { table, computePipeFriction } from "./page-tables.mjs";
import { pressureVessel } from "../assets/js/tools/booster-pressure-vessel.js";

export const controlToolLinks = [
  ["/tools/vfd-constant-pressure-tank-calculator/", "VFD Constant Pressure Tank Calculator", "Size the small tank and precharge for a variable-speed pump."],
  ["/tools/booster-pump-pressure-vessel-calculator/", "Booster Pump Pressure Vessel Calculator", "Size a vessel from pump flow, pressure band and starts per hour."]
];
export const storageReferenceLinks = [["/reference/water-storage-tank-size-chart/", "Water Storage Tank Size Chart", "Tank volume by people, daily use and days of supply."]];
export const pipeReferenceLinks = [["/reference/hdpe-pipe-friction-loss-chart/", "HDPE Pipe Friction Loss Chart", "Head loss and bore for metric PE100 SDR 11 and SDR 17 pipe."]];

const modified = "2026-12-28", reviewed = "December 28, 2026";
const GAL = 3.785411784;
const n = (v, d = 0) => v.toLocaleString("en-US", { maximumFractionDigits: d });
const a = (path, text) => `<a href="${path}">${text}</a>`;
const link = ([path, title]) => [path, title];

export function controlTools({ input, unitSelect, actions, wells, phaseGuide, precharge }) {
  const cluster = "Wells, storage & rainwater";
  const parent = ["/systems/wells-storage-rainwater/", "Parent wells and rainwater workflow"];
  const vesselRow = (q) => [`${q} m³/h (${n(q * 1000 / 60 / GAL)} GPM)`, ...[10, 20, 30, 60].map((s) => `${n(pressureVessel({ flowLpm: q * 1000 / 60, cutInKPa: 300, cutOutKPa: 450, startsPerHour: s, prechargeFactor: 0.9 }).volumeL)} L`)];
  return [
    {
      path: controlToolLinks[0][0], script: "/assets/js/tools/vfd-pressure-tank.js", type: "Calculator", cluster, h1: controlToolLinks[0][1],
      description: "Size the pressure tank for a VFD or constant pressure pump, set its precharge, and see how long a small leak lets the pump sleep.",
      purpose: "A variable-speed pump does not need a large tank for run time. It needs a small one to steady the pressure and let the drive sleep. This tool applies the published minimum rule and then checks what most sizing charts leave out: how soon a dripping tap wakes the pump again.",
      when: `Use it for a pump controlled by a drive and a pressure sensor. For a pump on a pressure switch, use the ${a(wells[2][0], wells[2][1])}.`,
      method: `<div class="formula">Minimum tank = larger of (rated pump flow per minute × rule %) and 2 US gal (7.6 L)</div><div class="formula">Precharge = set pressure × precharge %</div><div class="formula">Water available while asleep = tank × P<sub>precharge</sub> × (1/P<sub>wake</sub> − 1/P<sub>boost</sub>), absolute pressures</div><div class="formula">Time asleep = water available / small draw</div><h2>Published settings to compare</h2>${table("VFD tank rules in two product manuals", ["Setting", "Pentek Intellidrive", "Aquascience H2O Drive"], [["Minimum tank", "20% of rated GPM, at least 2 gal", "2 to 8 gal by model up to 5 hp; over 20% of rated flow for 5 hp and up"], ["Precharge", "70% of set pressure", "70% of set pressure"], ["Wake-up drop", "5 psi by default, 5 to 15 psi", "5 psi by default"], ["Boost before sleep", "3 psi by default", "Not stated"]])}<h2>Precharge at 70%</h2>${table("VFD tank precharge at 70 percent of set pressure", ["Set pressure", "Precharge", "In bar"], [30, 40, 50, 60, 70, 80].map((p) => [`${p} psi`, `${n(p * 0.7)} psi`, `${n(p * 0.7 * 0.06894757, 2)} bar`]))}`,
      example: "A 12 GPM (45 L/min) pump holds 60 psi, wakes 5 psi below and boosts 3 psi before sleep. The 20% rule gives 2.4 gal and the precharge is 42 psi. That tank holds only about 0.20 gal between boost and wake-up, so a toilet leaking 0.05 GPM wakes the pump about every 4 minutes. A 10 minute sleep would need a tank of about 6 gal.",
      assumptions: "One pump, steady small draw, constant temperature and a precharge below the wake-up pressure.",
      limitations: "Drive logic differs. Some drives have no boost step, some wake on flow instead of pressure, and some limit the largest tank. Multi-pump booster sets need the set manufacturer's table, based on the flow of one pump.",
      warning: "A drive can start the pump without warning. Lock out power before working on the pump, tank or sensor.",
      sources: [["Pentair Pentek Intellidrive — Owner's manual", "https://nationalwaterservice.com/wp-content/uploads/2019/05/Intellidrive.pdf"], ["Aquascience H2O Drive — Constant pressure panel manual", "https://aquascience.net/mwdownloads/download/link/id/608"], ["Flint & Walling Commander Pro — VS system instructions", "https://flintandwalling.com/wp-content/uploads/sites/2/2024/02/024983-VS-System-Instructions.pdf"]],
      related: [link(wells[2]), link(precharge), link(controlToolLinks[1]), link(phaseGuide), parent],
      form: `<form data-tool-form="vfd-tank">${unitSelect}<div class="field-grid">${input("ratedFlow", "Rated pump flow", "45", "flow")}${input("setPressure", "Set (constant) pressure", "414", "pressure", { hint: "1 bar = 100 kPa. 60 psi = 414 kPa." })}${input("wake", "Wake-up drop below set pressure", "34", "pressure", { hint: "Often 5 psi (34 kPa) by default." })}${input("boost", "Boost above set pressure before sleep", "21", "pressure", { hint: "Use 0 if the drive has no boost." })}${input("prechargePercent", "Precharge (% of set pressure)", "70")}${input("minimumPercent", "Tank rule (% of flow per minute)", "20")}${input("smallDraw", "Small draw or leak", "0.2", "flow", { hint: "A drip or a running toilet." })}${input("targetMinutes", "Wanted sleep time (minutes)", "10")}${input("tankVolume", "Optional tank to check", "", "volume", { optional: true, hint: "Leave empty to check the minimum." })}</div>${actions("Size VFD tank")}</form>`
    },
    {
      path: controlToolLinks[1][0], script: "/assets/js/tools/booster-pressure-vessel.js", type: "Calculator", cluster, h1: controlToolLinks[1][1],
      description: "Calculate booster pump pressure vessel size in litres or gallons from pump flow, cut-in and cut-out pressure and allowed starts per hour.",
      purpose: "Sizes a diaphragm vessel the way booster-set manufacturers do: from the number of motor starts allowed per hour. It also works in reverse and shows how many starts an existing vessel can cause.",
      when: `Use it for on/off booster pumps in buildings, irrigation and small networks. If your pump manual gives a minimum run time instead of a start limit, use the ${a(wells[2][0], wells[2][1])}.`,
      method: `<div class="formula">V = 1000 × Q × (1 + P<sub>in</sub> + ΔP) / (4 × n × ΔP × k)</div><p>V in litres, Q in m³/h, pressures in bar gauge, n in starts per hour and k as the precharge factor. Grundfos publishes this form for its Hydro 1000 sets with k = 0.9 and ΔP = 1.5 bar.</p><p>The 4 comes from the worst case. A pump starts most often when demand is exactly half its flow. Many handbooks write the same formula as V = 250 × Q × (P<sub>out</sub> + 1) / (n × ΔP), which leaves out the precharge factor and gives a vessel about 10% smaller.</p><h2>Vessel size at 3.0 / 4.5 bar</h2><p>Litres, with precharge factor 0.9. Q is the flow of the pump that cycles.</p>${table("Booster pressure vessel volume by flow and starts per hour", ["Pump flow", "10 starts/h", "20 starts/h", "30 starts/h", "60 starts/h"], [2, 4, 6, 10, 20].map(vesselRow))}<p>Grundfos lists 30 to 100 starts per hour for motors up to 3 kW and 10 to 30 above that. Other motors have lower limits, so take the number from your own motor or control panel.</p>`,
      example: `A 6 m³/h (100 L/min) pump cuts in at 3 bar and out at 4.5 bar, with 20 starts per hour allowed. The vessel must hold ${n(pressureVessel({ flowLpm: 100, cutInKPa: 300, cutOutKPa: 450, startsPerHour: 20, prechargeFactor: 0.9 }).volumeL)} L and delivers 75 L per cycle. If the band were only 0.2 bar, as in a 7.0/7.2 bar setting, the same pump would need about ${n(pressureVessel({ flowLpm: 100, cutInKPa: 700, cutOutKPa: 720, startsPerHour: 20, prechargeFactor: 0.9 }).volumeL)} L.`,
      assumptions: "One pump cycles at a time with constant flow, air temperature is constant and atmospheric pressure is 1 bar.",
      limitations: "Alternating pumps share the starts, so each motor starts less often than the set. Variable-speed sets follow a different rule. Water-hammer protection and expansion vessels are separate calculations.",
      warning: "A pressure vessel can fail violently if over-pressurized. Fit a relief valve and follow local pressure-equipment and inspection rules.",
      sources: [["Grundfos — Hydro 1000 data booklet, diaphragm tank selection", "https://api.grundfos.com/literature/Grundfosliterature-722.pdf"], ["Damwotech Aquapack 1000 — Diaphragm tank formula", "https://www.damwotechengineering.com/files/Aquapack%201000b.pdf"]],
      related: [link(wells[2]), link(controlToolLinks[0]), link(wells[3]), ["/tools/booster-pump-duty-point-estimator/", "Booster Pump Duty Point Estimator"], parent],
      form: `<form data-tool-form="booster-vessel">${unitSelect}<div class="field-grid">${input("pumpFlow", "Flow of the pump that cycles", "100", "flow", { hint: "1 m³/h = 16.7 L/min." })}${input("cutIn", "Cut-in pressure", "300", "pressure", { hint: "1 bar = 100 kPa." })}${input("cutOut", "Cut-out pressure", "450", "pressure")}${input("startsPerHour", "Allowed starts per hour", "20")}${input("prechargeFactor", "Precharge factor k", "0.9", "", { hint: "0.9 of cut-in is common for on/off sets." })}${input("vesselVolume", "Optional vessel to check", "", "volume", { optional: true })}</div>${actions("Size vessel")}</form>`
    }
  ];
}

const usable = 0.9;
const tank = (people, rate, days) => Math.ceil(people * rate * days / usable / 10) * 10;
const loss = (flowLpm, diameterMm) => computePipeFriction({ method: "hazen", flowLpm, diameterMm, lengthM: 100, c: 150 }).majorHeadM;
const speed = (flowLpm, d) => flowLpm / 60000 / (Math.PI * (d / 2000) ** 2);
const cell = (q, d) => { const v = speed(q, d), h = loss(q, d); return v > 3 ? "too fast" : h < 0.05 ? "&lt; 0.05" : `${h.toFixed(h < 1 ? 2 : 1)}`; };
export const sdr11 = [[25, 2.3], [32, 3.0], [40, 3.7], [50, 4.6], [63, 5.8], [75, 6.8], [90, 8.2], [110, 10.0]];
export const sdr17 = [[32, 2.0], [40, 2.4], [50, 3.0], [63, 3.8], [75, 4.5], [90, 5.4], [110, 6.6]];
const bore = ([od, wall]) => od - 2 * wall;
const flows = [10, 20, 30, 40, 60, 80, 100, 150, 200, 300, 500];

export function storageReferences({ wells, demandReference, storageGuide, friction, velocity, borehole, pipeIds, hazen }) {
  const lossTable = (label, pipes) => table(label, ["Flow", ...pipes.map(([od]) => `${od} mm`)], flows.map((q) => [`${q} L/min (${n(q * 0.06, 1)} m³/h)`, ...pipes.map((p) => cell(q, bore(p)))]));
  return [
    {
      path: storageReferenceLinks[0][0], h1: "Water Storage Tank Size Chart by People and Days", reviewed, modified,
      description: "Find the water storage tank size in litres and gallons for 1 to 100 people and 1 to 14 days, with refill times and tank dimensions.",
      intro: "Tank size is people × water per person per day × days, plus the part of the tank you cannot use. Pick the row for your household or site.",
      body: `<h2>Choose the daily amount first</h2>${table("Water use per person per day for storage planning", ["Situation", "Per person per day", "Basis"], [["Emergency survival", "15 L (4 gal)", "Sphere minimum for drinking, cooking and hygiene"], ["Basic home supply", "50 L (13 gal)", "WHO intermediate access level"], ["Good home supply", "100 L (26 gal)", "WHO higher access level"], ["Typical U.S. home", "310 L (82 gal)", "U.S. EPA average use at home"]])}<p>A water bill or meter reading is better than any of these. Garden watering, livestock, pools and fire storage must be added separately.</p>
<h2>Tank size in litres at 100 L per person per day</h2><p>Includes 10% for water below the outlet and air space above the float.</p>${table("Storage tank size in litres by people and days", ["People", "1 day", "2 days", "3 days", "7 days", "14 days"], [1, 2, 4, 6, 10, 20, 50, 100].map((p) => [`${p}`, ...[1, 2, 3, 7, 14].map((d) => `${n(tank(p, 100, d))} L`)]))}<p>For 50 L per person use half of each value. For 15 L use 15%.</p>
<h2>Tank size in gallons at 82 gallons per person per day</h2>${table("Storage tank size in gallons by people and days", ["People", "1 day", "2 days", "3 days", "7 days"], [1, 2, 4, 6, 10, 20, 50].map((p) => [`${p}`, ...[1, 2, 3, 7].map((d) => `${n(tank(p, 82, d))} gal`)]))}
<h2>How long will the refill take?</h2>${table("Tank refill time by inflow", ["Tank", "4 L/min (1 GPM)", "10 L/min", "20 L/min", "40 L/min"], [1000, 2000, 5000, 10000, 20000].map((v) => [`${n(v)} L`, ...[4, 10, 20, 40].map((q) => `${n(v / q / 60, 1)} h`)]))}<p>If water is used during the refill, subtract that use from the inflow first.</p>
<h2>Volume from tank dimensions</h2>${table("Round tank volume by diameter and water depth", ["Diameter", "1.0 m deep", "1.5 m deep", "2.0 m deep", "2.5 m deep"], [1, 1.5, 2, 2.5, 3].map((d) => [`${d.toFixed(1)} m`, ...[1, 1.5, 2, 2.5].map((h) => `${n(Math.PI * d * d / 4 * h * 1000)} L`)]))}<p>For a rectangular tank multiply length × width × water depth in metres, then by 1,000. A 4 × 4 × 1.5 m tank holds 24,000 L.</p>
<div class="worked-example"><h2>Worked example</h2><p>Is a 10 m³ tank enough for 1,000 people at 6 L a day each? Daily use is 6,000 L. With 90% usable, the tank holds 9,000 L, or 1.5 days. It works only if the tank refills every day.</p></div>
<h2>Bigger is not always better</h2><p>Water that sits for weeks loses its disinfectant and can warm up. Size for the outage you really expect, then check how many days the water stays in the tank in normal use. For refill during an outage, reserve and existing tanks, use the ${a(wells[4][0], "storage tank sizing planner")}.</p>`,
      sources: [["U.S. EPA WaterSense — Statistics and facts", "https://www.epa.gov/watersense/statistics-and-facts"], ["World Health Organization — Domestic water quantity infographic", "https://www.who.int/docs/default-source/wash-documents/wash/infographic-domestic-water-quantity.pdf"], ["Sphere Handbook — Water supply standards", "https://interactive.spherestandards.org/"]],
      related: [link(wells[4]), link(demandReference), link(wells[1]), link(wells[6]), link(storageGuide), ["/systems/wells-storage-rainwater/", "Wells, Storage & Rainwater"]]
    },
    {
      path: pipeReferenceLinks[0][0], h1: "HDPE Pipe Friction Loss Chart: PE100 SDR 11 and SDR 17", reviewed, modified,
      description: "Read friction loss in metres per 100 m for 25 to 110 mm HDPE pipe, SDR 11 and SDR 17, with true inside diameters and a borehole riser example.",
      intro: "Metric HDPE is named by its outside diameter, so the bore is much smaller than the name suggests. Use the real bore, or this chart, before choosing a riser or delivery pipe.",
      body: `<h2>Real inside diameter</h2>${table("HDPE pipe inside diameter", ["Pipe name (OD)", "SDR 11 wall", "SDR 11 bore", "SDR 17 wall", "SDR 17 bore"], sdr11.map((p) => { const thin = sdr17.find(([od]) => od === p[0]); return [`${p[0]} mm`, `${p[1].toFixed(1)} mm`, `${bore(p).toFixed(1)} mm`, thin ? `${thin[1].toFixed(1)} mm` : "—", thin ? `${bore(thin).toFixed(1)} mm` : "—"]; }))}<p>For PE100, SDR 11 is normally PN 16 and SDR 17 is PN 10. Bores use the minimum wall, so a real pipe can be slightly tighter.</p>
<h2>SDR 11 (PN 16): head loss per 100 m</h2><p>Metres of head per 100 m of straight pipe. “Too fast” means above 3 m/s.</p>${lossTable("SDR 11 HDPE friction loss", sdr11)}
<h2>SDR 17 (PN 10): head loss per 100 m</h2>${lossTable("SDR 17 HDPE friction loss", sdr17)}
<p>Calculated with Hazen–Williams and C = 150. Multiply metres of head by 0.098 for bar, or by 1.42 for psi. The loss in feet per 100 ft is the same number as metres per 100 m.</p>
<div class="worked-example"><h2>Worked example: borehole riser</h2><p>A pump delivers 4 m³/h (66.7 L/min) through 80 m of 40 mm SDR 11 riser. The bore is 32.6 mm, the speed is ${speed(66.6667, 32.6).toFixed(2)} m/s and the loss is ${loss(66.6667, 32.6).toFixed(1)} m per 100 m, or ${(loss(66.6667, 32.6) * 0.8).toFixed(1)} m in total. In 50 mm pipe the total falls to ${(loss(66.6667, 40.8) * 0.8).toFixed(1)} m. The pump must produce that head all its life, so the larger pipe often pays for itself.</p></div>
<h2>Using the chart</h2><ul><li><strong>Pick a speed.</strong> Many designs stay near 1 to 1.5 m/s in long pipes. Above 2 m/s, friction and pressure surge become expensive.</li><li><strong>Add fittings.</strong> Compression fittings and inserts are narrower than the pipe. Allow for them separately.</li><li><strong>Check pressure rating.</strong> In a borehole, the bottom of the riser carries the whole water column plus the delivery pressure. PN 10 pipe reaches its limit at about 100 m of head at 20 °C, and less in warm water.</li><li><strong>Long small pipes fail quietly.</strong> At 20 L/min, 500 m of 25 mm SDR 11 pipe loses about ${n(loss(20, 20.4) * 5)} m of head.</li></ul>
<p>For other bores, lengths or roughness, use the ${a(friction[0], friction[1])}.</p>`,
      sources: [["Uponor — PE100 pressure pipe wall thickness factsheet", "https://brandportal.uponor.com/m/20832399649c7390/original/PE100-2-page-factsheet_EN.pdf"], ["PE100+ Association — PE100 pipe diameters", "https://www.pe100plus.com/PE-Pipes/Technical-guidance/model/Materials/diameter/What-range-of-pipe-diameters-is-available-i258.html"], ["U.S. EPA — EPANET 2.2 User Manual, The Network Model", "https://usepa.github.io/EPANET2.2/3_network_model.html"]],
      related: [link(friction), link(velocity), link(borehole), link(pipeIds), link(hazen), ["/systems/pumps-pressure-pipe/", "Pumps, Pressure & Pipe Flow"]]
    }
  ];
}

// Extra in-content links: established pages → new pages and pages Google has crawled but not indexed.
export const extraRelated = {
  "/tools/pressure-tank-sizing-calculator/": ["/tools/vfd-constant-pressure-tank-calculator/", "/tools/booster-pump-pressure-vessel-calculator/"],
  "/tools/pump-short-cycling-analyzer/": ["/tools/booster-pump-pressure-vessel-calculator/"],
  "/tools/booster-pump-duty-point-estimator/": ["/tools/booster-pump-pressure-vessel-calculator/", "/tools/pump-curve-duty-point-comparator/"],
  "/guides/pressure-tank-drawdown-short-cycling/": ["/tools/pump-short-cycling-analyzer/", "/tools/vfd-constant-pressure-tank-calculator/"],
  "/reference/pressure-tank-drawdown-chart/": ["/tools/booster-pump-pressure-vessel-calculator/"],
  "/tools/pressure-tank-precharge-drawdown-calculator/": ["/tools/vfd-constant-pressure-tank-calculator/"],
  "/tools/water-storage-tank-sizing-planner/": ["/reference/water-storage-tank-size-chart/", "/tools/well-yield-demand-checker/", "/tools/rainwater-tank-days-of-supply-simulator/"],
  "/guides/water-storage-demand-outages-refill/": ["/reference/water-storage-tank-size-chart/", "/tools/well-yield-demand-checker/"],
  "/reference/water-demand-planning-factors/": ["/reference/water-storage-tank-size-chart/", "/guides/complete-well-water-system-planning/"],
  "/tools/rainwater-harvesting-yield-calculator/": ["/tools/rainwater-tank-days-of-supply-simulator/", "/reference/water-storage-tank-size-chart/"],
  "/tools/first-flush-diverter-sizing-calculator/": ["/tools/rainwater-tank-days-of-supply-simulator/"],
  "/tools/pipe-friction-loss-calculator/": ["/reference/hdpe-pipe-friction-loss-chart/", "/reference/hazen-williams-c-values/"],
  "/tools/water-pipe-size-velocity-checker/": ["/reference/hdpe-pipe-friction-loss-chart/", "/reference/hazen-williams-c-values/"],
  "/reference/water-pipe-internal-diameters/": ["/reference/hdpe-pipe-friction-loss-chart/", "/reference/hazen-williams-c-values/"],
  "/tools/borehole-pump-hp-to-flow-calculator/": ["/reference/hdpe-pipe-friction-loss-chart/"],
  "/tools/well-borehole-pump-sizing-planner/": ["/reference/hdpe-pipe-friction-loss-chart/", "/guides/complete-well-water-system-planning/"],
  "/guides/well-borehole-tube-well-terminology/": ["/tools/well-yield-demand-checker/", "/guides/complete-well-water-system-planning/"],
  "/guides/how-to-read-a-pump-curve/": ["/tools/pump-curve-duty-point-comparator/"],
  "/guides/how-to-size-a-water-pump/": ["/tools/pump-curve-duty-point-comparator/"],
  "/guides/troubleshoot-low-pressure-sprinkler-zone/": ["/tools/sprinkler-low-pressure-troubleshooter/", "/guides/measure-irrigation-flow-pressure/"],
  "/guides/how-to-diagnose-low-water-pressure/": ["/tools/sprinkler-low-pressure-troubleshooter/"],
  "/guides/split-sprinkler-zones/": ["/tools/irrigation-runtime-water-depth-planner/", "/tools/sprinkler-low-pressure-troubleshooter/"],
  "/tools/sprinkler-precipitation-rate-calculator/": ["/tools/irrigation-runtime-water-depth-planner/"],
  "/tools/greywater-irrigation-demand-planner/": ["/tools/greywater-supply-calculator/", "/tools/irrigation-runtime-water-depth-planner/"],
  "/tools/greywater-reuse-savings-calculator/": ["/tools/greywater-supply-calculator/"],
  "/guides/troubleshoot-greywater-irrigation/": ["/tools/greywater-supply-calculator/"],
  "/guides/filter-softener-ro-uv-comparison/": ["/tools/water-softener-sizing-calculator/", "/tools/ro-recovery-reject-water-calculator/", "/guides/read-water-test-report/"],
  "/guides/build-water-treatment-train/": ["/tools/water-softener-sizing-calculator/", "/tools/ro-production-demand-planner/", "/guides/read-water-test-report/"],
  "/reference/water-treatment-comparison-matrix/": ["/tools/water-softener-sizing-calculator/", "/tools/ro-recovery-reject-water-calculator/"],
  "/reference/water-quality-glossary/": ["/guides/read-water-test-report/", "/tools/water-softener-sizing-calculator/"],
  "/tools/spot-free-rinse-ro-production-planner/": ["/tools/ro-recovery-reject-water-calculator/", "/tools/ro-production-demand-planner/", "/tools/reclaim-buffer-tank-simulator/"],
  "/tools/wash-water-reclaim-balance-planner/": ["/tools/reclaim-buffer-tank-simulator/", "/tools/vehicle-wash-reclaim-savings-calculator/"],
  "/tools/vehicle-wash-water-use-audit-calculator/": ["/tools/vehicle-wash-reclaim-savings-calculator/", "/tools/reclaim-buffer-tank-simulator/"],
  "/guides/plan-vehicle-wash-water-reclaim-retrofit/": ["/tools/reclaim-buffer-tank-simulator/", "/tools/vehicle-wash-reclaim-savings-calculator/"]
};
