import { numberValue, renderResult, setupForm, setupUnitSystem } from "../form-utils.js";
import { formatNumber, fromSI, toSI } from "../unit-conversions.js";

const ATM_BAR = 1;

// Published booster-set form: V = 1000 Q (1 + Pin + dP) / (4 n dP k), with Q in m3/h, pressures in bar, V in litres.
export function pressureVessel({ flowLpm, cutInKPa, cutOutKPa, startsPerHour, prechargeFactor }) {
  if (!(flowLpm > 0) || !(startsPerHour > 0) || !(cutInKPa > 0)) throw new Error("Flow, cut-in pressure and starts per hour must be greater than zero.");
  if (!(cutOutKPa > cutInKPa)) throw new Error("Cut-out pressure must be higher than cut-in pressure.");
  if (!(prechargeFactor > 0 && prechargeFactor < 1)) throw new Error("Precharge factor must be between 0 and 1.");
  const q = flowLpm * 0.06, pin = cutInKPa / 100, dp = (cutOutKPa - cutInKPa) / 100;
  const drawdownL = q * 1000 / (4 * startsPerHour);
  const volumeL = drawdownL * (ATM_BAR + pin + dp) / (dp * prechargeFactor);
  return { volumeL, drawdownL, fraction: drawdownL / volumeL, prechargeKPa: cutInKPa * prechargeFactor, cycleMinutes: 60 / startsPerHour, runMinutes: 30 / startsPerHour, bandKPa: cutOutKPa - cutInKPa };
}

export function startsForVessel({ volumeL, flowLpm, cutInKPa, cutOutKPa, prechargeFactor }) {
  return pressureVessel({ flowLpm, cutInKPa, cutOutKPa, startsPerHour: 1, prechargeFactor }).volumeL / volumeL;
}

const form = typeof document === "undefined" ? null : document.querySelector("[data-tool-form='booster-vessel']");
if (form) {
  setupUnitSystem(form);
  setupForm(form, (current) => {
    const system = current.elements.unitSystem.value;
    const si = (name, kind, options) => toSI(numberValue(current, name, options), kind, system);
    const input = {
      flowLpm: si("pumpFlow", "flow", { allowZero: false, max: 1000000 }),
      cutInKPa: si("cutIn", "pressure", { allowZero: false, max: 10000 }),
      cutOutKPa: si("cutOut", "pressure", { allowZero: false, max: 10000 }),
      prechargeFactor: numberValue(current, "prechargeFactor", { allowZero: false, max: 0.99 })
    };
    const result = pressureVessel({ ...input, startsPerHour: numberValue(current, "startsPerHour", { allowZero: false, max: 1000 }) });
    const given = current.elements.vesselVolume.value.trim() !== "";
    const starts = given ? startsForVessel({ ...input, volumeL: si("vesselVolume", "volume", { allowZero: false, max: 10000000 }) }) : null;
    const allowed = numberValue(current, "startsPerHour", { allowZero: false });
    const vu = system === "US" ? "US gal" : "L";
    const volume = (value, digits = 0) => `${formatNumber(fromSI(value, "volume", system), digits)} ${vu}`;
    const narrow = result.bandKPa < 50;
    renderResult(current, {
      label: "Minimum pressure vessel volume",
      primary: `${formatNumber(fromSI(result.volumeL, "volume", system), 0)} <span class="reading-unit">${vu}</span>`,
      supporting: [
        `Usable water per cycle: ${volume(result.drawdownL, 1)} (${formatNumber(result.fraction * 100, 1)}% of the vessel)`,
        `Vessel precharge at the entered factor: ${formatNumber(result.prechargeKPa / 100, 2)} bar, ${formatNumber(result.prechargeKPa, 0)} kPa, ${formatNumber(result.prechargeKPa / 6.894757293, 1)} psi`,
        `Shortest cycle: ${formatNumber(result.cycleMinutes, 1)} minutes, with the pump running half of it`,
        ...(given ? [`Your vessel allows up to ${formatNumber(starts, 1)} starts per hour (limit entered: ${formatNumber(allowed, 0)})`] : [])
      ],
      interpretation: given && starts > allowed + 1e-9
        ? "The entered vessel is too small for the start limit in the worst case, when demand is half the pump flow. Use a larger vessel, a wider pressure band or variable-speed control."
        : narrow
          ? "The pressure band is under 0.5 bar (about 7 psi), which makes the vessel very large. Widening the band between cut-in and cut-out is usually cheaper than buying the volume."
          : "This volume keeps starts within the limit even in the worst case, when demand is half the pump flow. At any other demand the pump starts less often.",
      warning: "For on/off booster pumps. Use the flow of the pump that starts and stops, not the whole duty/standby set. The vessel must be rated for the highest system pressure, and local pressure-equipment rules apply."
    });
  });
}
