#!/usr/bin/env node
// Export Astronomy Engine's time-dependent EQJ -> true ecliptic-of-date rotation.
const fs=require("fs"),vm=require("vm");
global.window=global;vm.runInThisContext(fs.readFileSync("astronomy/astronomy.browser.min.js","utf8"));
const A=global.Astronomy;
const events=[
 {name:"July 2027 Neptune station",center:"2027-07-09T22:49:58.348Z"},
 {name:"December 2027 Neptune station",center:"2027-12-15T09:42:40.686Z"}
];
const rows=[];
for(const ev of events){
 const c=Date.parse(ev.center);
 for(let sec=-11000;sec<=11000;sec+=10){
  const date=new Date(c+sec*1000),time=A.MakeTime(date);
  const rot=A.Rotation_EQJ_ECT(time);
  rows.push({event:ev.name,utc:date.toISOString(),matrix:rot.rot});
 }
}
console.log(JSON.stringify({purpose:"AE Rotation_EQJ_ECT matrices at ten-second grid for applying the identical time-dependent ecliptic transformation to Swiss EQJ vectors.",step_seconds:10,events:rows}));
