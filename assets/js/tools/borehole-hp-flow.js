import { numberValue, renderResult, setupForm, setupUnitSystem } from "../form-utils.js";
import { formatNumber, fromSI, G, pressureToHead, toSI } from "../unit-conversions.js";

const DENSITY = 998.2;
export const HP_KW = 0.745699872;

// Flow a motor's rated shaft power can support at a given total head: Q = P × efficiency / (ρgH).
export function flowFromShaftPower({ shaftKW, headM, pumpEfficiency }) {
  if (!(shaftKW > 0) || !(headM > 0) || !(pumpEfficiency > 0 && pumpEfficiency < 1)) throw new Error("Power, head and efficiency must be positive, with efficiency below 100%.");
  return shaftKW * 1000 * pumpEfficiency / (DENSITY * G * headM) * 60000;
}

export function boreholeFlowRange({ shaftKW, liftM, deliveryHeadM, lossPercent, lowEfficiency, highEfficiency, hours, yieldLpm = null }) {
  if (!(lowEfficiency <= highEfficiency)) throw new Error("The low efficiency must not exceed the high efficiency.");
  const headM = liftM * (1 + lossPercent / 100) + deliveryHeadM;
  const lowLpm = flowFromShaftPower({ shaftKW, headM, pumpEfficiency: lowEfficiency });
  const highLpm = flowFromShaftPower({ shaftKW, headM, pumpEfficiency: highEfficiency });
  let limit = "not-entered";
  if (yieldLpm != null) limit = yieldLpm < lowLpm ? "borehole" : yieldLpm < highLpm ? "close" : "motor";
  const usableLow = yieldLpm == null ? lowLpm : Math.min(lowLpm, yieldLpm);
  const usableHigh = yieldLpm == null ? highLpm : Math.min(highLpm, yieldLpm);
  return { headM, lowLpm, highLpm, limit, dailyLowL: usableLow * 60 * hours, dailyHighL: usableHigh * 60 * hours };
}

const messages = {
  "not-entered": "This is what the motor power can support, not what the borehole can supply. Compare it with a tested sustained yield before choosing a pump.",
  borehole: "The borehole is the limit. The motor could lift more water than the entered yield, so a pump this strong can draw the level down to the intake unless flow is throttled or controlled.",
  close: "The entered yield falls inside the estimated range. Check the exact pump curve, because a good match and an over-pumped borehole are both possible.",
  motor: "The motor is the limit. The entered yield is higher than this power can lift at the entered head."
};

const form = typeof document === "undefined" ? null : document.querySelector("[data-tool-form='borehole-hp-flow']");
if (form) {
  setupUnitSystem(form);
  setupForm(form, (current) => {
    const system = current.elements.unitSystem.value;
    const metres = (name) => toSI(numberValue(current, name, { max: 10000 }), "head", system);
    const yieldGiven = current.elements.wellYield.value.trim() !== "";
    const hours = numberValue(current, "hours", { allowZero: false, max: 24 });
    const result = boreholeFlowRange({
      shaftKW: toSI(numberValue(current, "motorPower", { allowZero: false, max: 5000 }), "power", system),
      liftM: metres("pumpingLevel") + metres("deliveryRise"),
      deliveryHeadM: pressureToHead(toSI(numberValue(current, "deliveryPressure", { max: 10000 }), "pressure", system)),
      lossPercent: numberValue(current, "lossPercent", { max: 200 }),
      lowEfficiency: numberValue(current, "lowEfficiency", { allowZero: false, max: 90 }) / 100,
      highEfficiency: numberValue(current, "highEfficiency", { allowZero: false, max: 90 }) / 100,
      hours,
      yieldLpm: yieldGiven ? toSI(numberValue(current, "wellYield", { allowZero: false, max: 1000000 }), "flow", system) : null
    });
    const range = (low, high, digits) => formatNumber(low, digits) === formatNumber(high, digits) ? formatNumber(low, digits) : `${formatNumber(low, digits)}–${formatNumber(high, digits)}`;
    const flow = (value) => fromSI(value, "flow", system);
    const digits = flow(result.highLpm) < 20 ? 1 : 0;
    const hu = system === "US" ? "ft" : "m";
    const vu = system === "US" ? "US gal" : "L";
    renderResult(current, {
      label: "Flow this motor power can support",
      primary: `${range(flow(result.lowLpm), flow(result.highLpm), digits)} <span class="reading-unit">${system === "US" ? "GPM" : "L/min"}</span>`,
      supporting: [
        `Total head used: ${formatNumber(fromSI(result.headM, "head", system), 1)} ${hu}`,
        `Same range: ${range(result.lowLpm * 0.06, result.highLpm * 0.06, 2)} m³/h, ${range(result.lowLpm / 60, result.highLpm / 60, 2)} L/s, ${range(fromSI(result.lowLpm, "flow", "US"), fromSI(result.highLpm, "flow", "US"), 1)} US GPM`,
        `Volume in ${formatNumber(hours, 2)} hours: ${range(fromSI(result.dailyLowL, "volume", system), fromSI(result.dailyHighL, "volume", system), 0)} ${vu}${yieldGiven ? " after limiting to the entered yield" : ""}`
      ],
      interpretation: messages[result.limit],
      warning: "Screening range only. A pump delivers this flow only if its own curve passes through this head; a high-flow, low-head pump of the same power may deliver nothing. Confirm with the manufacturer's curve."
    });
  });
}
