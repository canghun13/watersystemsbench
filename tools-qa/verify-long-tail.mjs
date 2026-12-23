import assert from "node:assert/strict";
import { checkPrecharge, tankDrawdown } from "../assets/js/tools/pressure-tank-precharge.js";
import { boreholeFlowRange, flowFromShaftPower } from "../assets/js/tools/borehole-hp-flow.js";
import { computePressureTank } from "../assets/js/tools/pressure-tank-sizing.js";
import { computePumpPower } from "../assets/js/tools/pump-power.js";

let count = 0;
const close = (actual, expected, tolerance) => { assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} versus ${expected}`); count++; };
const equal = (actual, expected) => { assert.equal(actual, expected); count++; };
const throws = (fn) => { assert.throws(fn); count++; };
const PSI = 6.894757293, GAL = 3.785411784;
const tank = (gal, pre, cutIn, cutOut, gpm) => checkPrecharge({ tankL: gal * GAL, prechargeKPa: pre * PSI, cutInKPa: cutIn * PSI, cutOutKPa: cutOut * PSI, pumpLpm: gpm ? gpm * GAL : null });

// Hand arithmetic with 14.696 psi: 44 × 39.696 × (1/54.696 − 1/74.696) = 8.550 gal; at 38 psi 11.350 gal.
const low = tank(44, 25, 40, 60, 10);
close(low.drawdownL / GAL, 8.550, 0.01); close(low.targetDrawdownL / GAL, 11.350, 0.01); close(low.percentOfTarget, 75.33, 0.05);
close(low.targetKPa / PSI, 38, 1e-9); close(low.fillMinutes, 0.855, 0.001); equal(low.status, "low");
equal(tank(20, 28, 30, 50).status, "near"); close(tank(20, 28, 30, 50).percentOfTarget, 100, 1e-9);
close(tank(20, 23, 25, 45).targetKPa / PSI, 23, 1e-9);
// Overcharged: 20 × (1 − 59.696/74.696) = 4.016 gal, no water left at cut-in.
const over = tank(20, 45, 40, 60); equal(over.status, "over"); equal(over.atCutInL, 0); close(over.drawdownL / GAL, 4.016, 0.01);
const none = tank(20, 60, 40, 60); equal(none.status, "no-storage"); close(none.drawdownL, 0, 1e-9);
throws(() => tank(20, 28, 50, 50)); throws(() => tank(0, 28, 30, 50)); throws(() => tank(20, 0, 2, 20));
// Amtrol publishes 6.2 gal (30/50) and 5.4 gal (40/60) for its 20 gal tank; the ideal model must stay within 6%.
for (const [cutIn, cutOut, rated] of [[30, 50, 6.2], [40, 60, 5.4]]) close(tank(20, cutIn - 2, cutIn, cutOut).drawdownL / GAL / rated, 1, 0.06);
// Same fraction as the independent sizing engine.
close(tankDrawdown({ tankL: 1, prechargeKPa: 193, cutInKPa: 207, cutOutKPa: 345 }).fraction, computePressureTank({ pumpLpm: 1, minimumRunMinutes: 1, prechargeKPa: 193, cutInKPa: 207, cutOutKPa: 345 }).drawdownFraction, 1e-12);

const range = boreholeFlowRange({ shaftKW: 5.5, liftM: 65, deliveryHeadM: 0, lossPercent: 10, lowEfficiency: 0.45, highEfficiency: 0.6, hours: 8, yieldLpm: 100 });
close(range.headM, 71.5, 1e-9); close(range.lowLpm, 212.17, 0.1); close(range.highLpm, 282.89, 0.1);
equal(range.limit, "borehole"); close(range.dailyHighL, 48000, 1e-6);
const limit = (yieldLpm) => boreholeFlowRange({ shaftKW: 5.5, liftM: 65, deliveryHeadM: 0, lossPercent: 10, lowEfficiency: 0.45, highEfficiency: 0.6, hours: 8, yieldLpm }).limit;
equal(limit(250), "close"); equal(limit(400), "motor"); equal(limit(null), "not-entered");
// US rule: GPM = 3960 × hp × efficiency / head(ft). 5 hp, 55%, 328.084 ft → 33.19 GPM.
close(flowFromShaftPower({ shaftKW: 5 * 0.745699872, headM: 100, pumpEfficiency: 0.55 }) / GAL, 33.19, 0.1);
// Round trip through the existing power engine.
close(computePumpPower({ flowLpm: range.lowLpm, headM: 71.5, pumpEfficiency: 0.45, motorEfficiency: 0.9 }).shaftKW, 5.5, 1e-6);
throws(() => flowFromShaftPower({ shaftKW: 1, headM: 0, pumpEfficiency: 0.5 }));
throws(() => boreholeFlowRange({ shaftKW: 1, liftM: 10, deliveryHeadM: 0, lossPercent: 0, lowEfficiency: 0.6, highEfficiency: 0.5, hours: 1 }));
console.log(`Long-tail expansion verification passed: ${count} assertions.`);
