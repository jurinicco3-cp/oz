#!/usr/bin/env node
// Validation-only Astronomy Engine comparison. Uses the exact vendored browser bundle.
const fs = require("fs");
const vm = require("vm");
global.window = global;
vm.runInThisContext(fs.readFileSync("astronomy/astronomy.browser.min.js", "utf8"), {filename:"astronomy.browser.min.js"});
vm.runInThisContext(fs.readFileSync("engine/position-calculator.js", "utf8"), {filename:"position-calculator.js"});
if (!global.Astronomy || !global.PositionCalculator) throw new Error("Astronomy Engine bundle/API did not initialize.");

const events = [
  {name:"2027-07-09 retrograde station", root:"2027-07-09T22:41:13.792Z"},
  {name:"2027-12-15 direct station", root:"2027-12-15T09:06:20.320Z"}
];
function normDiff(a,b){ return ((a-b+540)%360)-180; }
function sample(date) {
  const d = new Date(date);
  const p = PositionCalculator.getEclipticCoordinates("neptune", d);
  const h = 3600000;
  const lon = offset => PositionCalculator.getEclipticCoordinates("neptune", new Date(d.getTime()+offset*h)).longitude;
  const m2=normDiff(lon(-2),p.longitude), m1=normDiff(lon(-1),p.longitude);
  const p1=normDiff(lon(1),p.longitude), p2=normDiff(lon(2),p.longitude);
  const speedDegDay=(m2-8*m1+8*p1-p2)/(12*(1/24));
  return {utc:d.toISOString(), longitude_deg:p.longitude, latitude_deg:p.latitude, longitude_speed_deg_per_day:speedDegDay};
}
const output = {library:"vendored Astronomy Engine browser bundle", library_sha256_expected:"d1b3ab4b86aa409f78c0f0d95162a847496cba7e938eb6f4712cf9c1c45f4a2e", derivative:"five-point central difference, +/-1h and +/-2h", events:[]};
for (const event of events) {
  const root = new Date(event.root);
  const offsets = [-6,-1,0,1,6];
  output.events.push({name:event.name, samples:offsets.map(hours=>sample(new Date(root.getTime()+hours*3600000)))});
}
process.stdout.write(JSON.stringify(output,null,2)+"\n");
