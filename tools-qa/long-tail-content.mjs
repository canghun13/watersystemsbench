// December 2026 long-tail expansion: two tools and four references added to existing clusters.
// Numeric tables are generated from the same functions the tools use.
import { tankDrawdown, TWO_PSI_KPA } from "../assets/js/tools/pressure-tank-precharge.js";
import { flowFromShaftPower, HP_KW } from "../assets/js/tools/borehole-hp-flow.js";

export const wellToolLinks = [
  ["/tools/pressure-tank-precharge-drawdown-calculator/", "Pressure Tank Precharge & Drawdown Calculator", "Check an installed tank's air charge and the water it really delivers."],
  ["/tools/borehole-pump-hp-to-flow-calculator/", "Borehole Pump HP to Flow Calculator", "Estimate the flow a motor size can lift from a given depth."]
];
export const wellReferenceLinks = [["/reference/pressure-tank-drawdown-chart/", "Pressure Tank Drawdown Chart", "Usable gallons and litres by tank size and switch setting."]];
export const samplingReferenceLinks = [["/reference/well-casing-volume-chart/", "Well Casing Volume Chart", "Litres per metre and gallons per foot for common well diameters."]];
export const qualityReferenceLinks = [
  ["/reference/water-test-report-abbreviations/", "Water Test Report Abbreviations", "Decode parameter symbols, units, limits and lab qualifiers."],
  ["/reference/baffling-factors-contact-time/", "Baffling Factors for Contact Time", "Compare published T10/T factors for tanks, clearwells and pipes."]
];

const modified = "2026-12-23", reviewed = "December 23, 2026";
const PSI = 6.894757293, GAL = 3.785411784;
const table = (label, head, rows, min = 160 * head.length) => `<div class="table-scroll" role="region" aria-label="${label}" tabindex="0" style="--table-min-width: ${min}px;"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const a = (path, text) => `<a href="${path}">${text}</a>`;

const usBands = [[20, 40], [30, 50], [40, 60], [50, 70], [60, 80]];
const fraction = (cutIn, cutOut) => tankDrawdown({ tankL: 1, prechargeKPa: cutIn * PSI - TWO_PSI_KPA, cutInKPa: cutIn * PSI, cutOutKPa: cutOut * PSI }).fraction;
const barBands = [[1.4, 2.8], [1.5, 3], [2, 3.5], [2, 4], [3, 5]];
const barFraction = (cutIn, cutOut) => tankDrawdown({ tankL: 1, prechargeKPa: cutIn * 100 - TWO_PSI_KPA, cutInKPa: cutIn * 100, cutOutKPa: cutOut * 100 }).fraction;
const bandHead = usBands.map(([i, o]) => `${i}/${o} psi`);

const hpSizes = [1, 2, 3, 5, 7.5, 10, 15, 20];
const heads = [30, 60, 100, 150, 200];
const hpTable = table("Estimated flow by motor size and total head", ["Motor", ...heads.map((h) => `${h} m (${Math.round(h * 3.28084)} ft)`)], hpSizes.map((hp) => [`${hp} hp (${(hp * HP_KW).toFixed(1)} kW)`, ...heads.map((headM) => {
  const lpm = flowFromShaftPower({ shaftKW: hp * HP_KW, headM, pumpEfficiency: 0.55 });
  return `${lpm < 20 ? lpm.toFixed(1) : Math.round(lpm)} L/min`;
})]), 760);

export function longTailTools({ input, unitSelect, actions, sources, wells, phaseGuide }) {
  const cluster = "Wells, storage & rainwater";
  const parent = ["/systems/wells-storage-rainwater/", "Parent wells and rainwater workflow"];
  const link = ([path, title]) => [path, title];
  return [
    {
      path: wellToolLinks[0][0], script: "/assets/js/tools/pressure-tank-precharge.js", type: "Calculator", cluster, h1: wellToolLinks[0][1],
      description: "Find the precharge for any cut-in and cut-out pressure, then see how much usable water an existing pressure tank gives at its measured air charge.",
      purpose: "Checks a tank that is already installed. It gives the usual precharge for your switch setting in psi, bar and kPa, and compares the drawdown you have with the drawdown you should have.",
      when: `Use it after changing a pressure switch, when a pump starts too often, or when tap pressure drops suddenly before the pump starts. To choose the size of a new tank, use the ${a(wells[2][0], wells[2][1])} instead.`,
      method: `<div class="formula">Usual precharge = cut-in − 2 psi (13.8 kPa)</div><div class="formula">Water in tank at pressure P = tank volume × (1 − P<sub>precharge</sub> / P), absolute pressures, never below zero</div><div class="formula">Drawdown = water at cut-out − water at cut-in</div><p>Most tank calculators assume the precharge is already correct. This one accepts any measured value, including an overcharged tank where the air cell fills the whole shell before cut-in.</p><h2>Precharge for common switch settings</h2>${table("Precharge by pressure switch setting", ["Cut-in / cut-out", "Usual precharge", "In bar"], [[20, 40], [25, 45], [30, 50], [40, 60], [50, 70], [60, 80]].map(([i, o]) => [`${i} / ${o} psi`, `${i - 2} psi`, `${((i - 2) * PSI / 100).toFixed(2)} bar`]), 460)}<h2>How to measure precharge</h2><ol><li>Switch off power to the pump.</li><li>Open a tap and drain the system until the gauge reads zero. A reading taken with water pressure on the tank shows system pressure, not precharge.</li><li>Read the air valve with an accurate tire gauge.</li><li>Add or release air to the value on the tank label, close the tap and restore power.</li></ol>`,
      example: "A 44 US gal tank runs on a 40/60 psi switch, but its air charge has dropped to 25 psi. The usual setting is 38 psi. Usable drawdown is about 8.6 US gal instead of 11.4 US gal, or 75% of what the tank should give.",
      assumptions: "Constant temperature, sea-level atmospheric pressure and a captive-air tank whose full shell volume can hold air. Switch pressures are measured at the tank.",
      limitations: "The bladder's own volume, acceptance limits, altitude and temperature are not modelled, so a manufacturer's drawdown table can differ by several percent. Variable-speed and constant-pressure systems use other precharge rules, often a percentage of the set pressure.",
      warning: "A pressure tank stores energy. Never exceed the pressure on its label, and do not open or repair a pressurized tank.",
      sources: [["Amtrol — Well tank support: precharge settings and checks", "https://www.amtrol.com/welltanksupport/"], sources.pentairTank, ["The Driller — How to calculate and control pressure-tank drawdown", "https://www.thedriller.com/articles/88403-tech-topics-how-to-calculate-and-control-pressure-tank-drawdown"]],
      related: [link(wells[2]), link(wellReferenceLinks[0]), link(wells[3]), link(phaseGuide), parent],
      form: `<form data-tool-form="tank-precharge">${unitSelect}<div class="field-grid">${input("tankVolume", "Tank total volume", "166", "volume", { hint: "The nominal volume on the label, not the drawdown." })}${input("precharge", "Measured air precharge", "172", "pressure", { hint: "Read with the pump off and the water side drained to zero." })}${input("cutIn", "Pump cut-in pressure", "276", "pressure", { hint: "1 bar = 100 kPa." })}${input("cutOut", "Pump cut-out pressure", "414", "pressure")}${input("pumpFlow", "Optional pump flow", "", "flow", { optional: true, hint: "Adds the refill run time." })}</div>${actions("Check precharge")}</form>`
    },
    {
      path: wellToolLinks[1][0], script: "/assets/js/tools/borehole-hp-flow.js", type: "Calculator", cluster, h1: wellToolLinks[1][1],
      description: "Estimate how many litres or gallons per minute a borehole pump of a given HP or kW can deliver from your water depth, and whether the borehole is the limit.",
      purpose: "Works backwards from a motor size to a realistic flow range, for people who already have a pump, a quote or a motor rating and want to know what it can lift.",
      when: `Use it to sanity-check a pump offer or an existing motor. If you know the flow you need and want the pump duty, use the ${a(wells[0][0], wells[0][1])}.`,
      method: `<div class="formula">Total head = (pumping water level + rise to delivery point) × (1 + pipe loss %) + delivery pressure head</div><div class="formula">Flow = motor shaft power × pump efficiency / (ρ × g × total head)</div><p>Two efficiencies give a range instead of one falsely exact answer. The pumping water level is the depth to water while the pump runs. Borehole depth and pump setting depth do not add lift.</p><h2>Flow by motor size and total head</h2><p>Each value assumes 55% pump efficiency and a motor loaded to its full rating.</p>${hpTable}<p>Doubling the head halves the flow for the same motor. That is why a seller's maximum flow and maximum head never happen together.</p>`,
      example: "A 7.5 hp (5.5 kW) motor lifts water from a 60 m pumping level to a tank 5 m above ground, with 10% pipe loss and no delivery pressure. Total head is 71.5 m. At 45–60% pump efficiency the motor supports about 212–283 L/min. If the borehole yields only 100 L/min, the borehole is the limit.",
      assumptions: "Clean water near 20 °C, the motor delivers its rated shaft power, and pipe loss is a simple percentage of lift.",
      limitations: "Power alone cannot select a pump. Two pumps with the same motor can have completely different curves. Pipe loss really rises with flow, so check a long or narrow rising main separately. Solar and variable-speed drives often run below rated power.",
      warning: "Do not run a pump against a closed valve or below its minimum water cover. Electrical and lifting work in a borehole needs a qualified installer.",
      sources: [["Oklahoma State University Extension — Irrigation pump system testing", "https://extension.okstate.edu/fact-sheets/irrigation-pump-system-testing.html"], sources.doeManual, sources.hiCurve],
      related: [link(wells[0]), link(wells[1]), ["/tools/pump-power-efficiency-calculator/", "Pump Power & Efficiency Calculator"], ["/tools/pipe-friction-loss-calculator/", "Pipe Friction Loss Calculator"], parent],
      form: `<form data-tool-form="borehole-hp-flow">${unitSelect}<div class="field-grid">${input("motorPower", "Motor rated power", "5.5", "power", { hint: "1 hp = 0.746 kW. Use the nameplate output rating." })}${input("pumpingLevel", "Pumping water level below ground", "60", "head", { hint: "Depth to water while pumping, not borehole depth." })}${input("deliveryRise", "Rise from ground to delivery point", "5", "head")}${input("deliveryPressure", "Delivery pressure at that point", "0", "pressure", { hint: "Use 0 for an open tank." })}${input("lossPercent", "Pipe loss as % of lift", "10")}${input("hours", "Pumping hours per day", "8")}${input("lowEfficiency", "Low pump efficiency (%)", "45")}${input("highEfficiency", "High pump efficiency (%)", "60")}${input("wellYield", "Optional tested borehole yield", "", "flow", { optional: true })}</div>${actions("Estimate flow")}</form>`
    }
  ];
}

const casing = (mm) => Math.PI * (mm / 2000) ** 2 * 1000;
const inchSizes = [0.75, 1, 1.25, 1.5, 2, 3, 4, 5, 6, 8, 10, 12];
const mmSizes = [25, 32, 50, 63, 75, 100, 110, 125, 150, 200];

export function longTailReferences({ sources, wells, monitoring, treatment, phaseGuide, samplingGuide, reportGuide, glossary, labReference }) {
  const link = ([path, title]) => [path, title];
  return [
    {
      path: wellReferenceLinks[0][0], h1: "Pressure Tank Drawdown Chart by Size and Switch Setting", reviewed, modified,
      description: "Look up usable pressure tank drawdown in gallons and litres for 20/40, 30/50, 40/60 and metric bar settings, plus the tank size for each pump flow.",
      intro: "Only part of a pressure tank is usable water. Find your tank size and switch setting to see how much it delivers between pump stop and pump start.",
      body: `<h2>Drawdown in US gallons</h2><p>Ideal values with precharge 2 psi below cut-in.</p>${table("Pressure tank drawdown in US gallons", ["Tank volume", ...bandHead], [2, 5, 14, 20, 26, 32, 44, 62, 81, 86, 119].map((v) => [`${v} gal`, ...usBands.map(([i, o]) => (v * fraction(i, o)).toFixed(1))]), 640)}
<h2>Drawdown in litres for metric settings</h2>${table("Pressure tank drawdown in litres", ["Tank volume", ...barBands.map(([i, o]) => `${i} / ${o} bar`)], [24, 50, 60, 80, 100, 150, 200, 300, 500].map((v) => [`${v} L`, ...barBands.map(([i, o]) => (v * barFraction(i, o)).toFixed(1))]), 640)}
<h2>Tank size by pump flow</h2><p>Minimum tank volume when the pump must run at least one minute per start. Double it for a two-minute run time.</p>${table("Minimum pressure tank volume by pump flow", ["Pump flow", ...bandHead.slice(0, 4)], [5, 7, 10, 12, 15, 20, 25, 30].map((gpm) => [`${gpm} GPM (${Math.round(gpm * GAL)} L/min)`, ...usBands.slice(0, 4).map(([i, o]) => `${Math.ceil(gpm / fraction(i, o))} gal`)]), 640)}
<p>The run time comes from the pump or motor manual. Amtrol's sizing guide, for example, uses one minute for pumps up to ¾ hp and two minutes above that.</p>
<h2>How close is the chart to a real tank?</h2><p>Amtrol lists 6.2 gal for its 20 gal tank at 30/50 psi and 5.4 gal at 40/60 psi. This chart gives ${(20 * fraction(30, 50)).toFixed(1)} and ${(20 * fraction(40, 60)).toFixed(1)} gal, about 5% lower. Small tanks can also be limited by how far the bladder stretches. When you buy, use the manufacturer's figure for the exact model.</p>
<h2>What changes drawdown</h2><ul><li><strong>Higher pressure, same 20 psi gap:</strong> less drawdown, because the air is already compressed.</li><li><strong>Wider gap between cut-in and cut-out:</strong> more drawdown, but bigger pressure swings at the tap.</li><li><strong>Low air charge:</strong> less drawdown. Check it with the ${a(wellToolLinks[0][0], "precharge and drawdown calculator")}.</li><li><strong>Two tanks side by side:</strong> add their drawdowns, if both have the same precharge.</li></ul>`,
      sources: [["Amtrol — Well-X-Trol sizing guide", "https://cdn.shopify.com/s/files/1/1402/0867/files/Amtrol_Sizing_Guide.pdf"], ["Amtrol — Well-X-Trol brochure with rated drawdown", "https://cdn.shopify.com/s/files/1/1402/0867/files/Amtrol_Brochure.pdf"], ["Pentair — WellMate drawdown multiplier chart", "https://www.pentair.com/content/dam/extranet/web/nam/wellmate/datasheets/wm01-inlinepressuretank-mr14-ds.pdf"]],
      related: [link(wellToolLinks[0]), link(wells[2]), link(wells[3]), link(phaseGuide), ["/systems/wells-storage-rainwater/", "Wells, Storage & Rainwater"]]
    },
    {
      path: samplingReferenceLinks[0][0], h1: "Well Casing Volume Chart: Litres per Metre and Gallons per Foot", reviewed, modified,
      description: "Look up the water volume in a well casing per metre and per foot for 25 to 200 mm and 3/4 to 12 inch diameters, with 3 and 5 well volume purge figures.",
      intro: "Multiply the value for your casing's inside diameter by the height of the water column to get one well volume.",
      body: `<h2>Metric diameters</h2>${table("Well volume per metre by diameter", ["Inside diameter", "1 volume", "3 volumes", "5 volumes"], mmSizes.map((mm) => [`${mm} mm`, ...[1, 3, 5].map((n) => `${(casing(mm) * n).toFixed(2)} L/m`)]), 460)}
<h2>Inch diameters</h2>${table("Well volume per foot by diameter", ["Inside diameter", "1 volume", "3 volumes", "5 volumes", "1 volume, metric"], inchSizes.map((inch) => [`${inch} in`, ...[1, 3, 5].map((n) => `${(casing(inch * 25.4) * n * 0.3048 / GAL).toFixed(inch < 3 ? 3 : 2)} gal/ft`), `${casing(inch * 25.4).toFixed(2)} L/m`]), 640)}
<div class="formula">US: gallons = 0.0408 × diameter² (in) × water column (ft)<br>Metric: litres = 0.000785 × diameter² (mm) × water column (m)</div>
<div class="worked-example"><h2>Worked example</h2><p>A 50 mm well is 50 m deep and the water level is 10 m below the top. The water column is 40 m, so one well volume is 40 × 1.96 = 78.5 L. Three volumes are 236 L. Using the full 50 m depth instead would overstate the purge by 25%.</p></div>
<h2>Common mistakes</h2><ul><li><strong>Nominal size is not inside diameter.</strong> A 2 inch Schedule 40 PVC casing has a 2.067 inch bore, which holds 7% more than the 2 inch row. Schedule 80 holds less.</li><li><strong>Well depth is not the water column.</strong> Subtract the measured depth to water, using the same reference point for both.</li><li><strong>Filter pack water is separate.</strong> Some plans add the water held in the sand pack around the screen. These tables cover the casing only.</li></ul>
<h2>How many volumes?</h2><p>The sampling plan decides. EPA Region 4's procedure describes an adequate purge as normally reached after three to five well volumes, judged together with stable field readings. Low-flow sampling works differently and does not use well volumes as its end point. Enter your own multiplier and pump rate in the ${a(monitoring[0][0], "purge volume and time calculator")}.</p>`,
      sources: [["U.S. EPA Region 4 — Groundwater Sampling Operating Procedure (casing volume table)", "https://epa.gov/sites/default/files/2017-07/documents/groundwater_sampling301_af.r4.pdf"], sources.epaLowFlow],
      related: [link(monitoring[0]), link(monitoring[1]), link(samplingGuide), ["/reference/water-pipe-internal-diameters/", "Water Pipe Internal Diameters"], ["/systems/monitoring-well-sampling/", "Monitoring well sampling workflow"]]
    },
    {
      path: qualityReferenceLinks[0][0], h1: "Water Test Report Abbreviations and Lab Qualifiers", reviewed, modified,
      description: "Decode water test abbreviations: ND, MDL, RL, J, U and B qualifiers, chemical symbols such as Sb and Hg, and terms like TDS, HPC, BOD5, EC and PV4.",
      intro: "Find the letters on your report, then check the report's own key. Labs do not all use the same codes.",
      body: `<h2>Letters next to a result</h2>${table("Laboratory result qualifiers", ["Code", "Usual meaning", "What to do"], [
        ["ND", "Not detected above the stated limit", "Read the limit. ND does not mean zero."],
        ["&lt; 0.5", "Below the number shown", "Treat 0.5 as the limit, not as the result."],
        ["U", "Not detected above the detection limit", "Same reading as ND. Do not confuse it with U for uranium in the parameter column."],
        ["J", "Estimated value, often between the detection and reporting limits", "Probably present, but the number is approximate."],
        ["UJ", "Not detected, and the limit itself is estimated", "Ask whether a repeat test is needed."],
        ["B", "Also found in the laboratory blank", "The result may be too high because of contamination in the lab or during sampling."],
        ["E", "Above the instrument's calibration range", "Look for a second, diluted result."],
        ["D", "Result from a diluted sample", "Usually the value to use when an E result is also listed."],
        ["R", "Rejected, data not usable", "Do not use the number. Resample."],
        ["DNQ", "Detected, not quantified", "Used in California reporting for values between MDL and RL."]
      ], 620)}<p>Letters such as H, Q or an asterisk differ from lab to lab. Read the footnotes.</p>
<h2>Limits and quality-control terms</h2>${table("Limits and quality control abbreviations", ["Abbreviation", "Meaning"], [
        ["MDL, LOD, DL", "Method detection limit, limit of detection, detection limit"], ["RL, MRL, LOQ", "Reporting limit, minimum reporting level, limit of quantitation"], ["MCL", "Maximum contaminant level, the U.S. legal limit for public water systems"], ["DF", "Dilution factor"], ["MS / MSD", `Matrix spike and its duplicate. See the ${a("/tools/matrix-spike-recovery-calculator/", "spike recovery calculator")}`], ["LCS", "Laboratory control sample"], ["RPD", `Relative percent difference between duplicates. See the ${a("/tools/water-duplicate-rpd-batch-checker/", "RPD checker")}`], ["COC", "Chain of custody"], ["SM", "Standard Methods for the Examination of Water and Wastewater"]
      ], 460)}
<h2>Parameter abbreviations</h2>${table("Water quality parameter abbreviations", ["Abbreviation", "Parameter", "Usual unit"], [
        ["Alk, M-Alk, T-Alk", "Total alkalinity (methyl-orange end point)", "mg/L as CaCO₃"], ["P-Alk", "Phenolphthalein alkalinity", "mg/L as CaCO₃"], ["BOD5", "Five-day biochemical oxygen demand", "mg/L"], ["COD", "Chemical oxygen demand", "mg/L"], ["DO", "Dissolved oxygen", "mg/L or % saturation"], ["DOC / TOC", "Dissolved / total organic carbon", "mg/L"], ["EC, SC", "Electrical conductivity, specific conductance", "µS/cm"], ["Eh, ORP", "Redox potential. Eh is corrected to the hydrogen electrode; ORP is often the raw probe reading", "mV"], ["E. coli, TC, FC", "Escherichia coli, total coliforms, fecal coliforms", "CFU or MPN per 100 mL"], ["HPC, TVC", "Heterotrophic plate count, total viable count", "CFU/mL"], ["NH₃-N, NO₃-N, NO₂-N", "Ammonia, nitrate, nitrite, each reported as nitrogen", "mg/L as N"], ["PV4", "Permanganate value, four-hour test", "mg/L"], ["TDS", "Total dissolved solids", "mg/L"], ["TH", "Total hardness", "mg/L as CaCO₃"], ["TKN", "Total Kjeldahl nitrogen (organic nitrogen plus ammonia)", "mg/L as N"], ["TN / TP", "Total nitrogen / total phosphorus", "mg/L"], ["TSS / VSS", "Total / volatile suspended solids", "mg/L"], ["THM, HAA5", "Trihalomethanes, five haloacetic acids", "µg/L"], ["PFAS, PFOA, PFOS", "Per- and polyfluoroalkyl substances and two common members", "ng/L"]
      ], 620)}
<h2>Chemical symbols that are easy to misread</h2>${table("Chemical element symbols in water reports", ["Symbol", "Element", "Symbol", "Element"], [["Ag", "Silver", "Hg", "Mercury"], ["As", "Arsenic", "K", "Potassium"], ["Ba", "Barium", "Mn", "Manganese"], ["Cd", "Cadmium", "Na", "Sodium"], ["Cr", "Chromium", "Pb", "Lead"], ["Cu", "Copper", "Sb", "Antimony"], ["F", "Fluoride (fluorine as an ion)", "Se", "Selenium"], ["Fe", "Iron", "Tl", "Thallium"], ["CN", "Cyanide (a compound, not an element)", "Zn", "Zinc"]], 460)}
<h2>Units that change the number</h2><p>1 mg/L is 1,000 µg/L and 1,000,000 ng/L. In fresh water, mg/L is close to ppm, µg/L to ppb and ng/L to ppt.</p><div class="worked-example"><h2>Worked example: nitrate</h2><p>One lab reports nitrate as 10 mg/L NO₃-N. Another reports 44.3 mg/L NO₃. They describe the same water, because nitrate is 4.43 times heavier than the nitrogen in it. Check the basis before comparing a result with a limit.</p></div>
<p>For what each parameter tells you, use the ${a(glossary[0], "parameter glossary")}. For the order in which to read a report, use the ${a(reportGuide[0], "test report guide")}.</p>`,
      sources: [["Alaska DEC — Understanding laboratory data", "https://dec.alaska.gov/spar/csp/faq/lab-data"], ["Maine Public Health Laboratory — Report acronym and units list", "https://www.maine.gov/dhhs/mecdc/services/maine-public-health-laboratory/environmental-chemistry/acronym-list"], ["New York State Department of Health — Understanding your lab report", "https://healthweb-back.health.ny.gov/environmental/water/drinking/privatewellspilot/docs/understanding_your_lab_report.pdf"], ["California Water Boards — ND and DNQ reporting guidance", "https://www.waterboards.ca.gov/ciwqs/docs/chc_npdes/nd_dnq_guidance.pdf"]],
      related: [link(reportGuide), link(glossary), link(labReference), link(treatment[7]), ["/systems/water-treatment-quality/", "Water Treatment & Water Quality workflow"]]
    },
    {
      path: qualityReferenceLinks[1][0], h1: "Baffling Factors for Disinfection Contact Time", reviewed, modified,
      description: "Compare EPA, Texas and Pennsylvania baffling factors (T10/T) for clearwells, storage tanks, bladder tanks and pipes, with effective contact time examples.",
      intro: "A baffling factor turns the theoretical time water spends in a tank into the time 90% of the water really stays. It is usually the largest unknown in a CT calculation.",
      body: `<h2>EPA general table</h2>${table("EPA baffling factors", ["Condition", "Factor", "What it looks like"], [["Unbaffled, mixed flow", "0.1", "No baffles, low length-to-width ratio, fast inlet and outlet flow"], ["Poor", "0.3", "Unbaffled inlet and outlet, no baffles inside"], ["Average", "0.5", "Baffled inlet or outlet with some baffles inside"], ["Superior", "0.7", "Perforated inlet baffle, serpentine or perforated baffles inside, outlet weir"], ["Perfect, plug flow", "1.0", "Very long and narrow, like a pipeline"]], 560)}
<h2>Where states differ</h2><p>Your regulator's own table decides. These two examples show why one description can lead to different factors.</p>${table("State baffling factor comparison", ["Vessel", "Texas (TCEQ RG-559)", "Pennsylvania (DEP)"], [["Bladder tank, or one shared inlet and outlet", "Not listed", "0.0"], ["Typical unbaffled clearwell or tank", "0.1", "0.1"], ["Unbaffled with diffuser walls or plates", "Not listed", "0.2"], ["Two unbaffled tanks in series", "0.2", "Not listed"], ["One or two internal baffles", "0.3", "0.3"], ["Three or four internal baffles", "0.5", "0.5"], ["Five or more baffles, rectangular", "Not listed", "0.7"], ["Filters", "0.7", "0.7"], ["Pipe", "1.0", "0.9 from 5:1 length to diameter, 1.0 from 40:1"]], 620)}
<h2>What the factor does to contact time</h2><div class="formula">Theoretical time = volume / peak flow<br>Effective time T10 = theoretical time × baffling factor<br>CT = residual (mg/L) × T10 (min)</div>${table("Effective contact time by baffling factor", ["Theoretical time", "0.1", "0.3", "0.5", "0.7", "1.0"], [30, 60, 120, 240].map((t) => [`${t} min`, ...[0.1, 0.3, 0.5, 0.7, 1].map((f) => `${Math.round(t * f)} min`)]), 560)}
<div class="worked-example"><h2>Worked example</h2><p>A 480 m³ basin at 240 m³/h has a theoretical time of 120 minutes. With a factor of 0.7, T10 is 84 minutes. At an outlet residual of 1.4 mg/L, CT is 117.6 mg·min/L. If the basin were unbaffled, with a factor of 0.1, the same water would get only 16.8 mg·min/L.</p></div>
<h2>Common mistakes</h2><ul><li><strong>Counting a bladder tank.</strong> Water enters and leaves by the same pipe, so Pennsylvania gives it no contact time at all.</li><li><strong>Using the full tank volume.</strong> Use the lowest operating level. Texas allows only 30% or 50% of nominal volume for most clearwells.</li><li><strong>Using average flow.</strong> Use the peak flow through that vessel.</li><li><strong>Trusting a table over a test.</strong> A tracer study measures T10 directly and replaces the estimated factor.</li></ul><p>Enter your own factor, flow and residual in the ${a(treatment[6][0], "contact time calculator")}.</p>`,
      sources: [["U.S. EPA — Disinfection Profiling and Benchmarking Technical Guidance (2020)", "https://epa.gov/system/files/documents/2022-02/disprof_bench_3rules_final_508.pdf"], ["Texas TCEQ RG-559 — Baffling factors and T10 calculations", "https://www.tceq.texas.gov/downloads/drinking-water/plan-technical-review/guidance/rg-559.pdf"], ["Pennsylvania DEP — Tracer studies and contact time", "https://www.pa.gov/agencies/dep/programs-and-services/water/bureau-of-safe-drinking-water/public-water-systems-permits/tracer-studies-and-contact-time.html"]],
      related: [link(treatment[6]), link(treatment[5]), ["/guides/build-water-treatment-train/", "How to Build a Water Treatment Train"], ["/systems/water-treatment-quality/", "Water Treatment & Water Quality workflow"]]
    }
  ];
}
