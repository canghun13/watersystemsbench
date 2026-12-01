import { numberValue, renderResult, setupForm, setupUnitSystem } from "../form-utils.js";
import { formatNumber, fromSI, toSI } from "../unit-conversions.js";

export function computeStorageTank({ dailyDemandL, outageDays, refillLpm = 0, refillHoursPerDay = 0, reservePercent = 0, usableFraction = 1, existingVolumeL = 0 }) {
  if (!(usableFraction > 0 && usableFraction <= 1)) throw new Error("Usable fraction must be greater than 0 and no more than 100%.");
  const grossDemandL = dailyDemandL * outageDays;
  const refillContributionL = refillLpm * 60 * refillHoursPerDay * outageDays;
  const netDemandL = Math.max(0, grossDemandL - refillContributionL);
  const reserveL = netDemandL * reservePercent / 100;
  const requiredUsableL = netDemandL + reserveL;
  const requiredNominalL = requiredUsableL / usableFraction;
  const additionalNominalL = Math.max(0, requiredNominalL - existingVolumeL);
  return { grossDemandL, refillContributionL, netDemandL, reserveL, requiredUsableL, requiredNominalL, additionalNominalL };
}

// Exact two-phase balance: constant demand and one contiguous refill window per cycle.
export function computeRefillWindow({ dailyDemandL, cycleDays, refillWindowHours, refillLpm, reservePercent = 0, usableFraction = 1, existingVolumeL = 0 }) {
  for (const [name, value, max] of [["Daily demand", dailyDemandL, 1e8], ["Cycle days", cycleDays, 365], ["Refill window", refillWindowHours, 8760], ["Refill flow", refillLpm, 1e5], ["Reserve", reservePercent, 200], ["Usable fraction", usableFraction, 1], ["Existing volume", existingVolumeL, 1e8]]) {
    if (!Number.isFinite(value) || value < 0 || value > max) throw new Error(`${name} is outside the supported range.`);
  }
  if (dailyDemandL === 0 || cycleDays === 0 || usableFraction === 0) throw new Error("Demand, cycle days and usable fraction must be greater than zero.");
  const cycleHours = cycleDays * 24;
  if (refillWindowHours > cycleHours) throw new Error("Refill window cannot exceed the cycle duration.");
  const demandLph = dailyDemandL / 24;
  const cycleDemandL = dailyDemandL * cycleDays;
  if (!(cycleHours > 0 && cycleDemandL > 0)) throw new Error("Demand and cycle are too small for reliable numerical calculation.");
  const cycleSupplyL = refillLpm * 60 * refillWindowHours;
  const supplyMarginL = cycleSupplyL - cycleDemandL;
  const gapHours = cycleHours - refillWindowHours;
  const workingSwingL = demandLph * gapHours;
  const netRefillLph = refillLpm * 60 - demandLph;
  const minimumRefillLpm = refillWindowHours > 0 ? cycleDemandL / (60 * refillWindowHours) : null;
  if (minimumRefillLpm !== null && !Number.isFinite(minimumRefillLpm)) throw new Error("Refill window is too small for reliable numerical calculation.");
  const common = { cycleHours, cycleDemandL, cycleSupplyL, supplyMarginL, gapHours, workingSwingL, netRefillLph, minimumRefillLpm };
  if (supplyMarginL < 0) return { ...common, sustainable: false, shortfallL: -supplyMarginL, recoveryHours: null, windowSlackHours: null, requiredUsableL: null, requiredNominalL: null, additionalNominalL: null };
  if (workingSwingL > 0 && netRefillLph <= 0) throw new Error("Refill flow must exceed simultaneous demand to recover storage during a partial-cycle window.");
  const recoveryHours = workingSwingL === 0 ? 0 : workingSwingL / netRefillLph;
  const requiredUsableL = workingSwingL * (1 + reservePercent / 100);
  const requiredNominalL = requiredUsableL / usableFraction;
  if (![recoveryHours, requiredUsableL, requiredNominalL].every(Number.isFinite)) throw new Error("The entered values exceed reliable numerical precision. Review the usable fraction and refill window.");
  return { ...common, sustainable: true, shortfallL: 0, recoveryHours, windowSlackHours: Math.max(0, refillWindowHours - recoveryHours), requiredUsableL, requiredNominalL, additionalNominalL: Math.max(0, requiredNominalL - existingVolumeL) };
}

const form = typeof document === "undefined" ? null : document.querySelector("[data-tool-form='storage-tank']");
if (form) {
  setupUnitSystem(form);
  const mode = form.elements.storageMode;
  const syncMode = () => {
    const repeat = mode.value === "repeat";
    for (const [name, active] of [["outageDays", !repeat], ["refillHours", !repeat], ["cycleDays", repeat], ["windowHours", repeat]]) {
      const field = form.elements[name];
      field.disabled = !active;
      field.closest(".field").hidden = !active;
    }
    form.querySelector("[data-storage-mode-note]").textContent = repeat
      ? "One contiguous supply window per cycle, with constant demand during both refill and no-supply hours. This is not a peak-demand schedule."
      : "Total volume over the entered outage period. Refill is averaged across each day; this mode does not resolve its timing.";
  };
  mode.querySelector('[value="repeat"]').disabled = false;
  mode.addEventListener("change", syncMode);
  syncMode();
  const record = (current) => {
    const report = current.closest(".tool-layout").querySelector(".result-report");
    let block = report.querySelector("[data-storage-record]");
    if (!block) { block = document.createElement("div"); block.className = "result-block storage-record"; block.dataset.storageRecord = ""; report.insertBefore(block, report.querySelector(".result-actions")); }
    block.replaceChildren();
    const heading = document.createElement("h3"); heading.textContent = "Input record"; block.append(heading);
    const list = document.createElement("dl");
    for (const field of current.querySelectorAll("input,select")) {
      if (field.disabled) continue;
      const label = current.querySelector(`label[for="${field.id}"]`);
      const dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = label?.textContent || field.name;
      dd.textContent = field.tagName === "SELECT" ? field.selectedOptions[0].textContent : field.value;
      list.append(dt, dd);
    }
    block.append(list);
    const url = document.createElement("p"); url.textContent = document.querySelector('link[rel="canonical"]').href; block.append(url);
    current.dataset.lastResult = [document.querySelector("h1").textContent, report.querySelector(".primary-reading").innerText, ...[...report.querySelectorAll(".result-block")].map(part => part.innerText), report.querySelector("[data-warning]").innerText].join("\n\n");
  };
  setupForm(form, (current) => {
    const system = current.elements.unitSystem.value;
    const vu = system === "US" ? "US gal" : "L";
    if (mode.value === "repeat") {
      const result = computeRefillWindow({
        dailyDemandL: toSI(numberValue(current, "dailyDemand", { allowZero: false }), "volume", system),
        cycleDays: numberValue(current, "cycleDays", { allowZero: false, max: 365 }),
        refillWindowHours: numberValue(current, "windowHours", { max: 8760 }),
        refillLpm: toSI(numberValue(current, "refillFlow"), "flow", system),
        reservePercent: numberValue(current, "reserve", { max: 200 }),
        usableFraction: numberValue(current, "usablePercent", { allowZero: false, max: 100 }) / 100,
        existingVolumeL: toSI(numberValue(current, "existingVolume"), "volume", system)
      });
      const measure = (v, digits) => v > 0 && v < 10 ** -digits ? `&lt;${formatNumber(10 ** -digits, digits)}` : formatNumber(v, digits);
      const volume = v => `${measure(fromSI(v, "volume", system), 2)} ${vu}`;
      const flow = v => `${measure(fromSI(v, "flow", system), 3)} ${system === "US" ? "US GPM" : "L/min"}`;
      const hours = v => `${measure(v, 3)} h`;
      const supporting = [`Demand per cycle: ${volume(result.cycleDemandL)}`, `Available supply per cycle: ${volume(result.cycleSupplyL)}`, `No-supply interval: ${hours(result.gapHours)}`];
      if (result.sustainable) supporting.push(`Working storage swing: ${volume(result.workingSwingL)}`, `Required usable volume with reserve: ${volume(result.requiredUsableL)}`, `Additional nominal capacity after existing volume: ${volume(result.additionalNominalL)}`, `Net refill after simultaneous demand: ${flow(result.netRefillLph / 60)}`, `Working-swing recovery time: ${hours(result.recoveryHours)}`, `Time remaining in refill window: ${hours(result.windowSlackHours)}`, `Supply margin per cycle: ${volume(result.supplyMarginL)}`);
      else supporting.push(`Continuing shortfall per cycle: ${volume(result.shortfallL)}`, `Minimum source flow for cycle balance: ${result.minimumRefillLpm === null ? "Not available without a refill window" : flow(result.minimumRefillLpm)}`, "Sustainable nominal storage and recovery time: not determined");
      renderResult(current, {
        label: result.sustainable ? "Nominal balancing storage" : "Repeating supply deficit",
        primary: result.sustainable ? `${measure(fromSI(result.requiredNominalL, "volume", system), 1)} <span class="reading-unit">${vu}</span>` : "Supply shortfall",
        supporting,
        interpretation: !result.sustainable ? "No finite tank size makes this repeating cycle sustainable. Increase reliable supply or its available hours, or reduce demand. Storage can only postpone depletion."
          : result.workingSwingL === 0 ? "Continuous supply covers constant demand: zero balancing swing in this model is not approval of zero installed storage."
          : "The working volume bridges the no-supply interval. Recovery allows for demand continuing during refill. Reserve is an allowance on working swing, not a guaranteed extra outage duration.",
        warning: "Preliminary constant-demand balance only: no peak flow, multiple windows, missed deliveries, water age, pressure, fire or water-quality approval. Excess inflow needs level control. Exact balance has no source margin; converted or rounded inputs can change its sign."
      });
      record(current);
      return;
    }
    const result = computeStorageTank({
      dailyDemandL: toSI(numberValue(current, "dailyDemand", { allowZero: false, max: 100000000 }), "volume", system),
      outageDays: numberValue(current, "outageDays", { allowZero: false, max: 365 }),
      refillLpm: toSI(numberValue(current, "refillFlow", { max: 100000 }), "flow", system),
      refillHoursPerDay: numberValue(current, "refillHours", { max: 24 }),
      reservePercent: numberValue(current, "reserve", { max: 200 }),
      usableFraction: numberValue(current, "usablePercent", { allowZero: false, max: 100 }) / 100,
      existingVolumeL: toSI(numberValue(current, "existingVolume", { max: 100000000 }), "volume", system)
    });
    renderResult(current, {
      label: "Required nominal storage",
      primary: `${formatNumber(fromSI(result.requiredNominalL, "volume", system), 1)} <span class="reading-unit">${vu}</span>`,
      supporting: [`No-refill demand: ${formatNumber(fromSI(result.grossDemandL, "volume", system), 1)} ${vu}`, `Refill contribution: ${formatNumber(fromSI(result.refillContributionL, "volume", system), 1)} ${vu}`, `Required usable volume with reserve: ${formatNumber(fromSI(result.requiredUsableL, "volume", system), 1)} ${vu}`, `Additional nominal capacity after existing volume: ${formatNumber(fromSI(result.additionalNominalL, "volume", system), 1)} ${vu}`],
      interpretation: result.refillContributionL >= result.grossDemandL ? "Entered refill covers the average outage-period volume, but peak demand, timing and source reliability may still require storage." : "The nominal volume converts the net outage demand and reserve through the entered usable fraction.",
      warning: "Separate potable-water safety, fire storage, dead storage, turnover, structural loads and local requirements from this volume balance."
    });
    record(current);
  }, { afterReset: syncMode });
}
