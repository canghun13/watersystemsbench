import assert from "node:assert/strict";
import { vfdTank } from "../assets/js/tools/vfd-pressure-tank.js";
import { pressureVessel, startsForVessel } from "../assets/js/tools/booster-pressure-vessel.js";
import { analyzeShortCycling } from "../assets/js/tools/short-cycling.js";
import { computeRuntime } from "../assets/js/tools/irrigation-tools.js";
import { computePipeFriction } from "../assets/js/tools/pipe-friction-loss.js";

let count = 0;
const close = (x, y, tol) => { assert.ok(Math.abs(x - y) <= tol, `${x} versus ${y}`); count++; };
const equal = (x, y) => { assert.equal(x, y); count++; };
const throws = (fn) => { assert.throws(fn); count++; };
const PSI = 6.894757293, GAL = 3.785411784;
const vfd = (o = {}) => vfdTank({ ratedLpm: 12 * GAL, setKPa: 60 * PSI, boostKPa: 3 * PSI, wakeKPa: 5 * PSI, prechargePercent: 70, minimumPercent: 20, leakLpm: 0.05 * GAL, targetMinutes: 10, ...o });
// Hand arithmetic (psi): 56.696 × (1/69.696 − 1/77.696) = 0.08376; 2.4 gal → 0.2010 gal; /0.05 = 4.02 min.
const base = vfd();
close(base.ruleL / GAL, 2.4, 1e-9); close(base.prechargeKPa / PSI, 42, 1e-9); close(base.fraction, 0.08376, 0.0001);
close(base.usableL / GAL, 0.2010, 0.001); close(base.sleepMinutes, 4.02, 0.02); close(base.targetL / GAL, 5.97, 0.02); equal(base.status, "wakes-often");
close(vfd({ ratedLpm: 7 * GAL }).ruleL / GAL, 2, 1e-9); close(vfd({ ratedLpm: 50 * GAL }).ruleL / GAL, 10, 1e-9);
equal(vfd({ tankL: 1 * GAL }).status, "below-rule"); equal(vfd({ tankL: 20 * GAL }).status, "ok"); equal(vfd({ leakLpm: 0 }).sleepMinutes, null);
throws(() => vfd({ prechargePercent: 95 })); throws(() => vfd({ wakeKPa: 60 * PSI }));

// V = 1000 × 6 × 5.5 / (4 × 20 × 1.5 × 0.9) = 305.56 L
const v = pressureVessel({ flowLpm: 100, cutInKPa: 300, cutOutKPa: 450, startsPerHour: 20, prechargeFactor: 0.9 });
close(v.volumeL, 305.556, 0.001); close(v.drawdownL, 75, 1e-9); close(v.prechargeKPa, 270, 1e-9);
close(startsForVessel({ volumeL: v.volumeL, flowLpm: 100, cutInKPa: 300, cutOutKPa: 450, prechargeFactor: 0.9 }), 20, 1e-9);
// 7.0/7.2 bar: 75 × 8.2 / (0.2 × 0.9) = 3416.7 L
close(pressureVessel({ flowLpm: 100, cutInKPa: 700, cutOutKPa: 720, startsPerHour: 20, prechargeFactor: 0.9 }).volumeL, 3416.667, 0.01);
// The worst case is demand at half the pump flow: the short-cycling engine must return the same 20 starts.
close(analyzeShortCycling({ starts: 1, observationMinutes: 60, drawdownL: v.drawdownL, demandLpm: 50, pumpLpm: 100 }).modeledStartsPerHour, 20, 1e-9);
throws(() => pressureVessel({ flowLpm: 100, cutInKPa: 450, cutOutKPa: 300, startsPerHour: 20, prechargeFactor: 0.9 }));
throws(() => pressureVessel({ flowLpm: 100, cutInKPa: 300, cutOutKPa: 450, startsPerHour: 20, prechargeFactor: 1 }));

// Lookup-table formulas against the page engines.
close(60 * 10 * 30 / (20 * 40), analyzeShortCycling({ starts: 1, observationMinutes: 60, drawdownL: 20, demandLpm: 10, pumpLpm: 40 }).modeledStartsPerHour, 1e-9);
close(10 / 0.75 / 15 * 60, computeRuntime({ targetMm: 10, rateMmh: 15, efficiencyPercent: 75 }).totalMinutes, 1e-6);
// 10.67 × 100 × (4/3600)^1.852 / (150^1.852 × 0.0326^4.87)
close(computePipeFriction({ method: "hazen", flowLpm: 4000 / 60, diameterMm: 32.6, lengthM: 100, c: 150 }).majorHeadM, 10.67 * 100 * (4 / 3600) ** 1.852 / (150 ** 1.852 * 0.0326 ** 4.87), 0.02);
console.log(`Pressure and storage expansion verification passed: ${count} assertions.`);
