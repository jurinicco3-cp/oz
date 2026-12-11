#!/usr/bin/env node
// Emit Astronomy Engine geocentric apparent vectors in its native EQJ frame.
const fs=require("fs"),vm=require("vm");
global.window=global;
vm.runInThisContext(fs.readFileSync("astronomy/astronomy.browser.min.js","utf8"));
const A=global.Astronomy;
const events=[
 {name:"July 2027 Neptune station",root:"2027-07-09T22:49:58.348Z"},
 {name:"December 2027 Neptune station",root:"2027-12-15T09:42:40.686Z"}
];
const offsets=[-6,-1,0,1,6], h=15/1440;
function vec(ms,aberration){const v=A.GeoVector(A.Body.Neptune,new Date(ms),aberration);return {x:v.x,y:v.y,z:v.z};}
function derivative(ms,aberration){
 const vals=[-2,-1,1,2].map(k=>vec(ms+k*h*86400000,aberration));
 const v0=vec(ms,aberration);
 return ["x","y","z"].map((key,i)=>(vals[0][key]-8*vals[1][key]+8*vals[2][key]-vals[3][key])/(12*h));
}
const out={purpose:"AE raw geocentric EQJ vector and same 15-minute five-point vector derivative; light-time always applied by GeoVector, aberration toggled.",step_minutes:15,events:[]};
for(const ev of events){
 const t=Date.parse(ev.root);
 out.events.push({name:ev.name,ae_station_root_utc:ev.root,samples:offsets.map(oh=>{
  const ms=t+oh*3600000, dt=new Date(ms),time=A.MakeTime(dt);
  const app=vec(ms,true),ast=vec(ms,false);
  const ect=A.Ecliptic(A.GeoVector(A.Body.Neptune,dt,true));
  return {utc:dt.toISOString(),tt_jd:time.tt,aberration_true:{...app,velocity_au_per_day:derivative(ms,true)},aberration_false:{...ast,velocity_au_per_day:derivative(ms,false)},ae_ect:{longitude_deg:ect.elon,latitude_deg:ect.elat}};
 })});
}
console.log(JSON.stringify(out,null,2));
