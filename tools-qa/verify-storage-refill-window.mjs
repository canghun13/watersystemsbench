import assert from 'node:assert/strict';
import {computeStorageTank,computeRefillWindow} from '../assets/js/tools/storage-tank-sizing.js';
import {toSI,fromSI} from '../assets/js/unit-conversions.js';
let assertions=0;
const equal=(a,b)=>{assert.equal(a,b);assertions++;};
const near=(a,b)=>{assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(b)),`${a} != ${b}`);assertions++;};
const input={dailyDemandL:2400,cycleDays:1,refillWindowHours:8,refillLpm:10,reservePercent:20,usableFraction:.8,existingVolumeL:0};
let r=computeRefillWindow(input);
for(const[k,v]of Object.entries({cycleHours:24,cycleDemandL:2400,cycleSupplyL:4800,supplyMarginL:2400,gapHours:16,workingSwingL:1600,netRefillLph:500,minimumRefillLpm:5,recoveryHours:3.2,windowSlackHours:4.8,requiredUsableL:1920,requiredNominalL:2400,additionalNominalL:2400,shortfallL:0}))near(r[k],v);
equal(r.sustainable,true);
r=computeRefillWindow({...input,refillLpm:5});equal(r.sustainable,true);near(r.supplyMarginL,0);near(r.recoveryHours,8);near(r.windowSlackHours,0);near(r.requiredNominalL,2400);
for(const[change,shortfall,minflow]of [[{refillLpm:4},480,5],[{refillLpm:0},2400,5],[{refillWindowHours:0},2400,null]]){
 r=computeRefillWindow({...input,...change});equal(r.sustainable,false);near(r.shortfallL,shortfall);equal(r.minimumRefillLpm,minflow);for(const k of['recoveryHours','windowSlackHours','requiredUsableL','requiredNominalL','additionalNominalL'])equal(r[k],null);
}
r=computeRefillWindow({...input,refillLpm:5-1e-10});equal(r.sustainable,false);equal(r.requiredNominalL,null);
r=computeRefillWindow({...input,cycleDays:7,refillLpm:40});near(r.cycleDemandL,16800);near(r.cycleSupplyL,19200);near(r.gapHours,160);near(r.workingSwingL,16000);near(r.netRefillLph,2300);near(r.recoveryHours,160/23);near(r.requiredNominalL,24000);
r=computeRefillWindow({...input,cycleDays:.5,refillWindowHours:4});near(r.workingSwingL,800);near(r.recoveryHours,1.6);near(r.requiredNominalL,1200);
for(const q of[5,100/60]){r=computeRefillWindow({...input,refillWindowHours:24,refillLpm:q});equal(r.sustainable,true);near(r.workingSwingL,0);near(r.requiredNominalL,0);near(r.recoveryHours,0);near(r.windowSlackHours,24);}
r=computeRefillWindow({...input,existingVolumeL:1000});near(r.additionalNominalL,1400);
r=computeRefillWindow({...input,existingVolumeL:3000});near(r.additionalNominalL,0);
r=computeRefillWindow({...input,reservePercent:0,usableFraction:1});near(r.requiredNominalL,1600);
r=computeRefillWindow({...input,reservePercent:200});near(r.requiredNominalL,6000);
r=computeRefillWindow({...input,dailyDemandL:.024,refillLpm:.0001});near(r.workingSwingL,.016);near(r.recoveryHours,3.2);near(r.requiredNominalL,.024);
r=computeRefillWindow({...input,dailyDemandL:2400000,refillLpm:10000});near(r.workingSwingL,1600000);near(r.requiredNominalL,2400000);
r=computeRefillWindow({...input,cycleDays:365,refillWindowHours:8760});near(r.workingSwingL,0);equal(r.sustainable,true);
// US-native literal quantities:2400gal/day and10GPM =>2400gal nominal at the same R/F.
r=computeRefillWindow({...input,dailyDemandL:toSI(2400,'volume','US'),refillLpm:toSI(10,'flow','US')});near(fromSI(r.requiredNominalL,'volume','US'),2400);near(r.recoveryHours,3.2);
near(toSI(1,'volume','US'),3.785411784);
for(const[k,values]of Object.entries({dailyDemandL:[0,-1,1e8+1,NaN,Infinity],cycleDays:[0,-1,366,NaN],refillWindowHours:[-1,25,Infinity],refillLpm:[-1,100001,NaN],reservePercent:[-1,201],usableFraction:[0,-.1,1.01],existingVolumeL:[-1,1e8+1]}))for(const v of values){assert.throws(()=>computeRefillWindow({...input,[k]:v}));assertions++;}
for(const change of[{dailyDemandL:5e-324,cycleDays:5e-324,refillWindowHours:0},{refillWindowHours:5e-324},{usableFraction:5e-324}]){assert.throws(()=>computeRefillWindow({...input,...change}),/numerical|precision/);assertions++;}
for(const h of[23.99999999999999,23.999999999999996]){r=computeRefillWindow({...input,refillWindowHours:h,refillLpm:100/60});equal(Object.values(r).filter(v=>typeof v==='number').every(Number.isFinite),true);}
const original={dailyDemandL:2000,outageDays:3,refillLpm:5,refillHoursPerDay:4,reservePercent:20,usableFraction:.9,existingVolumeL:0};
near(computeStorageTank(original).requiredNominalL,3200);near(computeStorageTank({...original,dailyDemandL:3000}).requiredNominalL,7200);
console.log(`Storage refill-window verification passed: ${assertions} independent literal numeric, decision, unit and validation assertions.`);
