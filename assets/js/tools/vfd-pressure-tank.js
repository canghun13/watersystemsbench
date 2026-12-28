import { numberValue, renderResult, setupForm, setupUnitSystem } from "../form-utils.js";
import { formatNumber, fromSI, toSI } from "../unit-conversions.js";

const ATM_KPA = 101.325;
const GAL_L = 3.785411784;

// Tank after a variable-speed drive: published minimum rule plus the time a small draw keeps the pump asleep.
export function vfdTank({ ratedLpm, setKPa, boostKPa, wakeKPa, prechargePercent, minimumPercent, leakLpm, targetMinutes, tankL = null }) {
  if (!(ratedLpm > 0) || !(setKPa > 0)) throw new Error("Rated flow and set pressure must be greater than zero.");
  if (!(wakeKPa > 0) || wakeKPa >= setKPa) throw new Error("Wake-up drop must be above zero and smaller than the set pressure.");
  const prechargeKPa = setKPa * prechargePercent / 100;
  const wakeAtKPa = setKPa - wakeKPa;
  if (prechargeKPa >= wakeAtKPa) throw new Error("Precharge must stay below the wake-up pressure. Lower the precharge percent or the wake-up drop.");
  const ruleL = Math.max(ratedLpm * minimumPercent / 100, 2 * GAL_L);
  const fraction = (prechargeKPa + ATM_KPA) * (1 / (wakeAtKPa + ATM_KPA) - 1 / (setKPa + boostKPa + ATM_KPA));
  const minutes = (volumeL) => leakLpm > 0 ? volumeL * fraction / leakLpm : null;
  const targetL = leakLpm > 0 && targetMinutes > 0 ? leakLpm * targetMinutes / fraction : 0;
  const checkedL = tankL ?? ruleL;
  let status = "ok";
  if (checkedL < ruleL - 1e-9) status = "below-rule";
  else if (targetL > checkedL + 1e-9) status = "wakes-often";
  return { prechargeKPa, wakeAtKPa, ruleL, fraction, targetL, checkedL, usableL: checkedL * fraction, sleepMinutes: minutes(checkedL), status };
}

const messages = {
  ok: "The tank meets the entered minimum rule and holds enough water to keep the pump asleep for the target time at this small draw.",
  "below-rule": "The tank is smaller than the entered minimum rule. Expect pressure swings or rapid wake-ups. Follow the drive manual if it states a different size.",
  "wakes-often": "The tank meets the minimum rule, but a small draw will wake the pump sooner than your target. Fix leaks first. Then consider a larger tank or a larger wake-up drop, if the drive manual allows it."
};

const form = typeof document === "undefined" ? null : document.querySelector("[data-tool-form='vfd-tank']");
if (form) {
  setupUnitSystem(form);
  setupForm(form, (current) => {
    const system = current.elements.unitSystem.value;
    const si = (name, kind, options) => toSI(numberValue(current, name, options), kind, system);
    const tankGiven = current.elements.tankVolume.value.trim() !== "";
    const result = vfdTank({
      ratedLpm: si("ratedFlow", "flow", { allowZero: false, max: 1000000 }),
      setKPa: si("setPressure", "pressure", { allowZero: false, max: 5000 }),
      boostKPa: si("boost", "pressure", { max: 1000 }),
      wakeKPa: si("wake", "pressure", { allowZero: false, max: 1000 }),
      prechargePercent: numberValue(current, "prechargePercent", { allowZero: false, max: 95 }),
      minimumPercent: numberValue(current, "minimumPercent", { allowZero: false, max: 500 }),
      leakLpm: si("smallDraw", "flow", { max: 100000 }),
      targetMinutes: numberValue(current, "targetMinutes", { max: 1440 }),
      tankL: tankGiven ? si("tankVolume", "volume", { allowZero: false, max: 1000000 }) : null
    });
    const vu = system === "US" ? "US gal" : "L";
    const pu = system === "US" ? "psi" : "kPa";
    const volume = (value) => `${formatNumber(fromSI(value, "volume", system), 1)} ${vu}`;
    const pressure = (value) => `${formatNumber(fromSI(value, "pressure", system), system === "US" ? 1 : 0)} ${pu}`;
    renderResult(current, {
      label: "Minimum tank by the entered rule",
      primary: `${formatNumber(fromSI(result.ruleL, "volume", system), 1)} <span class="reading-unit">${vu}</span>`,
      supporting: [
        `Tank precharge: ${pressure(result.prechargeKPa)} (${formatNumber(result.prechargeKPa / 100, 2)} bar, ${formatNumber(result.prechargeKPa / 6.894757293, 1)} psi)`,
        `Pump wakes at: ${pressure(result.wakeAtKPa)}`,
        `Tank checked: ${volume(result.checkedL)}${tankGiven ? "" : " (the minimum)"}, giving ${volume(result.usableL)} while the pump sleeps`,
        result.sleepMinutes == null ? "Time asleep: not calculated with zero small draw" : `Time asleep at the small draw: ${formatNumber(result.sleepMinutes, 1)} minutes`,
        ...(result.targetL > 0 ? [`Tank needed for the target sleep time: ${volume(result.targetL)}`] : [])
      ],
      interpretation: messages[result.status],
      warning: "Screening result for one drive-controlled pump. The drive and pump manual decides tank size, precharge and sleep settings. Check precharge with the pump off and the water side at zero pressure."
    });
  });
}
