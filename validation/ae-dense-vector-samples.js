#!/usr/bin/env node
// Exact AE geocentric EQJ Neptune vectors at the 10-second Horizons station-grid epochs.
const fs=require("fs"),vm=require("vm");
global.window=global;
vm.runInThisContext(fs.readFileSync("astronomy/astronomy.browser.min.js","utf8"));
const A=global.Astronomy;
const events=[
 {name:"July 2027 Neptune station",center:"2027-07-09T22:47:45.363Z"},
 {name:"December 2027 Neptune station",center:"2027-12-15T09:36:38.507Z"}
];
const rows=[];
for(const ev of events){
 const c=Date.parse(ev.center);
 for(let i=0;i<=120;i++){
  const date=new Date(c-600000+i*10000);
  const v=A.GeoVector(A.Body.Neptune,date,true);
  rows.push({event:ev.name,utc:date.toISOString(),vector_eqj:[v.x,v.y,v.z]});
 }
}
console.log(JSON.stringify({purpose:"Exact Astronomy Engine geocentric apparent EQJ Neptune vectors on the same 10-second UTC grid requested from Horizons.",step_seconds:10,events:rows}));
