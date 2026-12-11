#!/usr/bin/env node
// Validation-only direct station solver for the repository's vendored Astronomy Engine.
const fs = require("fs");
const vm = require("vm");
global.window = global;
vm.runInThisContext(fs.readFileSync("astronomy/astronomy.browser.min.js", "utf8"), {filename:"astronomy.browser.min.js"});
vm.runInThisContext(fs.readFileSync("engine/position-calculator.js", "utf8"), {filename:"position-calculator.js"});
if (!global.Astronomy || !global.PositionCalculator) throw new Error("Astronomy Engine API did not initialize.");

const events = [
  {name:"2027-07-09 retrograde station", reference:"2027-07-09T22:41:13.792Z", direction:"retrograde"},
  {name:"2027-12-15 direct station", reference:"2027-12-15T09:06:20.320Z", direction:"direct"}
];
const stepsMinutes = [5, 10, 15, 30, 60, 120];
function diff(a,b) { return ((a-b+540)%360)-180; }
function longitude(ms) {
  return PositionCalculator.getEclipticLongitude("neptune", new Date(ms));
}
function speedDegDay(ms, stepMinutes) {
  const h = stepMinutes * 60 * 1000;
  const c = longitude(ms);
  const m1 = diff(longitude(ms-h), c);
  const m2 = diff(longitude(ms-2*h), c);
  const p1 = diff(longitude(ms+h), c);
  const p2 = diff(longitude(ms+2*h), c);
  // Five-point derivative; time interval expressed in days.
  return (m2 - 8*m1 + 8*p1 - p2) / (12 * (h / 86400000));
}
function solve(reference, stepMinutes) {
  const center = Date.parse(reference);
  let lo = center - 2*86400000, hi = center + 2*86400000;
  let flo = speedDegDay(lo,stepMinutes), fhi = speedDegDay(hi,stepMinutes);
  if (!Number.isFinite(flo) || !Number.isFinite(fhi) || flo*fhi >= 0) {
    throw new Error("Could not bracket station for step "+stepMinutes+" min: "+flo+", "+fhi);
  }
  for (let i=0; i<80 && hi-lo>1; i++) {
    const mid = Math.floor((lo+hi)/2);
    const fm = speedDegDay(mid,stepMinutes);
    if (flo*fm <= 0) { hi=mid; fhi=fm; }
    else { lo=mid; flo=fm; }
  }
  const ms = (lo+hi)/2;
  return {
    utc:new Date(ms).toISOString(),
    offset_from_swieph_reference_seconds:(ms-center)/1000,
    residual_speed_arcsec_per_hour:speedDegDay(ms,stepMinutes)*150,
    bracket_width_ms:hi-lo
  };
}
const result = {
  purpose:"Directly solve Astronomy Engine Neptune apparent geocentric ecliptic longitude-speed zero using raw unrounded PositionCalculator longitude.",
  solver:"Bisection to <=1 ms bracket; five-point central derivative; independent step-size convergence test.",
  derivative_steps_minutes:stepsMinutes,
  note:"The <=1 ms root bracket is numerical solver resolution, not a claim of <=1 second astronomical accuracy or the product's <60 second acceptance criterion.",
  events:events.map(ev=>({
    name:ev.name,
    swieph_de441_reference_utc:ev.reference,
    solutions:stepsMinutes.map(step=>({step_minutes:step,...solve(ev.reference,step)}))
  }))
};
process.stdout.write(JSON.stringify(result,null,2)+"\n");
