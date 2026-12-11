#!/usr/bin/env node
// Dense local samples around directly solved AE station roots.
const fs=require("fs"),vm=require("vm");
global.window=global;
vm.runInThisContext(fs.readFileSync("astronomy/astronomy.browser.min.js","utf8"));
vm.runInThisContext(fs.readFileSync("engine/position-calculator.js","utf8"));
function wrap(a,b){return ((a-b+540)%360)-180;}
function lon(ms){return PositionCalculator.getEclipticLongitude("neptune",new Date(ms));}
function speed(ms,minutes){
 const h=minutes*60000,c=lon(ms);
 const m2=wrap(lon(ms-2*h),c),m1=wrap(lon(ms-h),c);
 const p1=wrap(lon(ms+h),c),p2=wrap(lon(ms+2*h),c);
 return (m2-8*m1+8*p1-p2)/(12*h/86400000);
}
const roots=[
 {name:"July retrograde",root:"2027-07-09T22:49:58.348Z"},
 {name:"December direct",root:"2027-12-15T09:42:40.686Z"}
];
const out={purpose:"Compare AE finite-difference speed at identical instants with Swiss analytic and finite-difference speeds.",offsets_hours:[-6,-1,0,1,6],derivative_steps_minutes:[5,15,60],events:[]};
for(const ev of roots){
 const t=Date.parse(ev.root);
 out.events.push({name:ev.name,ae_root_utc:ev.root,samples:out.offsets_hours.map(offset=>{
  const ms=t+offset*3600000;
  return {utc:new Date(ms).toISOString(),ae_longitude_deg:lon(ms),ae_speed_arcsec_per_hour_by_step:Object.fromEntries(out.derivative_steps_minutes.map(n=>[n,speed(ms,n)*150]))};
 })});
}
console.log(JSON.stringify(out,null,2));
