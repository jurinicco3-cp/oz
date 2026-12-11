#!/usr/bin/env node
// Export AE's time-dependent EQJ -> ECT rotation and AE's own apparent EQJ Neptune vector.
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
 for(let sec=-11000;sec<=11000;sec+=1){
  const date=new Date(c+sec*1000),time=A.MakeTime(date);
  const rot=A.Rotation_EQJ_ECT(time);
  const v=A.GeoVector(A.Body.Neptune,date,true);
  const vn=A.GeoVector(A.Body.Neptune,date,false);
  rows.push({event:ev.name,utc:date.toISOString(),matrix:rot.rot,ae_vector_eqj:[v.x,v.y,v.z],ae_vector_eqj_no_aberration:[vn.x,vn.y,vn.z]});
 }
}
console.log(JSON.stringify({
 purpose:"One-second AE EQJ->ECT rotation grid plus AE's own apparent geocentric Neptune EQJ vectors. These allow AE and Swiss vectors to be transformed with the identical matrix and differentiated with the identical numerical stencil.",
 step_seconds:1,events:rows
}));
