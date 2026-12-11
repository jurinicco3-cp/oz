import {buildFortuneData} from "./fortune-engine.js";
import {buildTimeBlocks} from "./time-block-builder.js";
const wrap=x=>((x+180)%360+360)%360-180;
const ms=x=>new Date(x).getTime();
export function activeAspects(p,before,after,configs){
 const names=Object.keys(p.planets),out=[];
 for(let i=0;i<names.length;i++)for(let j=i+1;j<names.length;j++){
  const planetA=names[i],planetB=names[j];
  const separation=q=>Math.abs(wrap(q.planets[planetA].longitude-q.planets[planetB].longitude));
  const d=separation(p),a=separation(before),b=separation(after);
  for(const rule of configs.aspects.aspects){
   const orb=Math.abs(d-rule.angle);
   if(orb>rule.default_orb_degrees)continue;
   out.push({planetA,planetB,aspectType:rule.id,orb,applying:Math.abs(b-rule.angle)<Math.abs(a-rule.angle)});
  }
 }
 return out;
}
export async function buildJsonSchedule(store,start,end,configs){
 const a=ms(start),b=ms(end);
 if(!Number.isFinite(a)||!Number.isFinite(b)||b<=a)throw Error("Invalid day");
 await store.prepare(a,b);
 const raw=store.events(a,b),voc=store.voc(a,b);
 const events=raw.map((e,i)=>({...e,id:"astro-"+i,exactTime:e.utc}));
 for(const [i,v] of voc.entries())for(const [type,t] of [["voc_start",v.start_utc],["voc_end",v.end_utc]])if(ms(t)>=a&&ms(t)<b)events.push({id:type+"-"+i,type,exactTime:t,utc:t});
 events.sort((x,y)=>x.exactTime.localeCompare(y.exactTime));
 const blocks=buildTimeBlocks(events,{startTime:a,endTime:b,minimumBlockMinutes:0,mergeSimultaneousEvents:true});
 return {startTime:new Date(a).toISOString(),endTime:new Date(b).toISOString(),events,voc,blocks:blocks.map(block=>{
  const t=ms(block.midpoint),p=store.calculatePositions(t);
  const before=store.calculatePositions(Math.max(a,t-60000)),after=store.calculatePositions(Math.min(b-1,t+60000));
  const aspects=activeAspects(p,before,after,configs);
  const local=events.filter(e=>ms(e.exactTime)>=ms(block.startTime)&&ms(e.exactTime)<ms(block.endTime));
  const records=local.filter(e=>e.type==="aspect").map(e=>({planetA:e.bodies[0],planetB:e.bodies[1],aspectType:configs.aspects.aspects.find(x=>x.angle===e.angle).id,exactTime:e.utc,orb:0}));
  return {...block,positions:p,aspects,events:local,retrograde:Object.fromEntries(Object.keys(p.planets).slice(2).map(n=>[n,store.retrograde(n,t)])),vocActive:voc.some(v=>ms(v.start_utc)<=t&&t<ms(v.end_utc)),fortuneData:buildFortuneData(aspects,p,configs,records)};
 })};
}
