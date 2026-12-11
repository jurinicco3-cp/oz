#!/usr/bin/env node
// Self-check AE EQJ -> ECT rotation against Astronomy.Ecliptic(GeoVector).
const fs=require("fs"),vm=require("vm");
global.window=global;vm.runInThisContext(fs.readFileSync("astronomy/astronomy.browser.min.js","utf8"));
const A=global.Astronomy;
const events=[
 {name:"July 2027 Neptune station",center:"2027-07-09T22:49:58.348Z"},
 {name:"December 2027 Neptune station",center:"2027-12-15T09:42:40.686Z"}
];
function matvec(m,v){return [0,1,2].map(i=>m[0][i]*v[0]+m[1][i]*v[1]+m[2][i]*v[2]);}
function normalize(x){x%=360;return x<0?x+360:x;}
const results=[];
for(const ev of events){
 const c=Date.parse(ev.center), samples=[];
 for(const offset of [-3600,-600,-60,0,60,600,3600]){
  const date=new Date(c+offset*1000),time=A.MakeTime(date);
  const v=A.GeoVector(A.Body.Neptune,date,true);
  const rot=A.Rotation_EQJ_ECT(time);
  const transformed=matvec(rot.rot,[v.x,v.y,v.z]);
  const lon=normalize(Math.atan2(transformed[1],transformed[0])*180/Math.PI);
  const lat=Math.atan2(transformed[2],Math.hypot(transformed[0],transformed[1]))*180/Math.PI;
  const direct=A.Ecliptic(v);
  let dlon=lon-direct.elon;while(dlon>180)dlon-=360;while(dlon< -180)dlon+=360;
  samples.push({utc:date.toISOString(),longitude_difference_arcsec:dlon*3600,latitude_difference_arcsec:(lat-direct.elat)*3600});
 }
 results.push({event:ev.name,samples});
}
console.log(JSON.stringify({purpose:"Verify the exported Rotation_EQJ_ECT matrix convention against AE's own Ecliptic(GeoVector) result.",results},null,2));
