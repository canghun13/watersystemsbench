import { numberValue, renderResult, setupForm, setupUnitSystem } from "../form-utils.js";
import { formatNumber, fromSI, toSI } from "../unit-conversions.js";

const ATM_KPA = 101.325;
export const TWO_PSI_KPA = 2 * 6.894757293;

// Water delivered between cut-out and cut-in for a captive-air tank (ideal gas, constant temperature).
// The air cell cannot expand beyond the shell, so an overcharged tank is empty before cut-in.
export function tankDrawdown({ tankL, prechargeKPa, cutInKPa, cutOutKPa }) {
  if (![tankL, prechargeKPa, cutInKPa, cutOutKPa].every(Number.isFinite) || tankL <= 0 || prechargeKPa < 0 || cutInKPa <= 0) throw new Error("Enter a positive tank volume and pressures.");
  if (!(cutInKPa < cutOutKPa)) throw new Error("Cut-out pressure must be higher than cut-in pressure.");
  const p0 = prechargeKPa + ATM_KPA;
  const waterAt = (gaugeKPa) => tankL * Math.max(0, 1 - p0 / (gaugeKPa + ATM_KPA));
  const atCutOutL = waterAt(cutOutKPa);
  const atCutInL = waterAt(cutInKPa);
  return { atCutOutL, atCutInL, drawdownL: atCutOutL - atCutInL, fraction: (atCutOutL - atCutInL) / tankL };
}

export function checkPrecharge(input) {
  const { tankL, prechargeKPa, cutInKPa, cutOutKPa, pumpLpm = null } = input;
  if (cutInKPa <= TWO_PSI_KPA) throw new Error("Cut-in pressure must be above 2 psi (13.8 kPa) for this check.");
  const measured = tankDrawdown(input);
  const targetKPa = cutInKPa - TWO_PSI_KPA;
  const target = tankDrawdown({ tankL, prechargeKPa: targetKPa, cutInKPa, cutOutKPa });
  let status = "low";
  if (prechargeKPa >= cutOutKPa) status = "no-storage";
  else if (prechargeKPa > cutInKPa) status = "over";
  else if (Math.abs(prechargeKPa - targetKPa) <= TWO_PSI_KPA + 1e-9) status = "near";
  return {
    ...measured, targetKPa, targetDrawdownL: target.drawdownL, status,
    percentOfTarget: 100 * measured.drawdownL / target.drawdownL,
    fillMinutes: pumpLpm ? measured.drawdownL / pumpLpm : null
  };
}

const messages = {
  near: "The measured precharge is within 2 psi (13.8 kPa) of the usual setting, 2 psi below cut-in. If the pump still cycles quickly, look at tank size, leaks, the check valve and the pressure switch.",
  low: "The precharge is below the usual setting. Water stays in the tank at cut-in instead of being delivered, so the pump starts more often. If air keeps disappearing or water comes out of the air valve, suspect the bladder or diaphragm.",
  over: "The precharge is above cut-in. The tank runs out of water before the pump switch closes, so pressure can drop suddenly at the tap even though the calculated volume looks normal. Bring precharge below cut-in.",
  "no-storage": "The precharge is at or above cut-out, so no water enters the tank and the pump has no storage to work against. Correct the precharge before running the system."
};

const form = typeof document === "undefined" ? null : document.querySelector("[data-tool-form='tank-precharge']");
if (form) {
  setupUnitSystem(form);
  setupForm(form, (current) => {
    const system = current.elements.unitSystem.value;
    const pressure = (name) => toSI(numberValue(current, name, { max: 5000 }), "pressure", system);
    const flowGiven = current.elements.pumpFlow.value.trim() !== "";
    const result = checkPrecharge({
      tankL: toSI(numberValue(current, "tankVolume", { allowZero: false, max: 1000000 }), "volume", system),
      prechargeKPa: pressure("precharge"), cutInKPa: pressure("cutIn"), cutOutKPa: pressure("cutOut"),
      pumpLpm: flowGiven ? toSI(numberValue(current, "pumpFlow", { allowZero: false, max: 100000 }), "flow", system) : null
    });
    const vu = system === "US" ? "US gal" : "L";
    const volume = (value) => `${formatNumber(fromSI(value, "volume", system), 1)} ${vu}`;
    renderResult(current, {
      label: "Usual precharge for this cut-in",
      primary: system === "US" ? `${formatNumber(fromSI(result.targetKPa, "pressure", "US"), 1)} <span class="reading-unit">psi</span>` : `${formatNumber(result.targetKPa, 0)} <span class="reading-unit">kPa</span>`,
      supporting: [
        `Same setting in other units: ${formatNumber(result.targetKPa / 6.894757293, 1)} psi, ${formatNumber(result.targetKPa / 100, 2)} bar, ${formatNumber(result.targetKPa, 0)} kPa`,
        `Usable drawdown at the measured precharge: ${volume(result.drawdownL)} (${formatNumber(result.fraction * 100, 1)}% of the tank)`,
        `Usable drawdown at the usual precharge: ${volume(result.targetDrawdownL)}`,
        `Measured compared with usual: ${formatNumber(result.percentOfTarget, 0)}%`,
        `Water left in the tank at cut-in: ${volume(result.atCutInL)}`,
        ...(result.fillMinutes == null ? [] : [`Pump run time to refill with no tap open: ${formatNumber(result.fillMinutes, 2)} minutes`])
      ],
      interpretation: messages[result.status],
      warning: "Ideal-gas estimate for a bladder or diaphragm tank. The tank label and manual take priority. Switch off power and drain the water side to zero pressure before checking or changing air."
    });
  });
}
