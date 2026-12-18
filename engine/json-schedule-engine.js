import {buildTimetableBlock} from "./timetable-fortune.js";
import {annotateEvents,aspectWindows,signRelevance} from "./event-priority.js";
import {createInterpretationIndex} from "./interpretation-data.js";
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
 const dictionary=createInterpretationIndex(configs);
 const a=ms(start),b=ms(end);
 if(!Number.isFinite(a)||!Number.isFinite(b)||b<=a)throw Error("Invalid day");
 await store.prepare(a,b);
 const raw=store.events(a,b),voc=store.voc(a,b);
 const events=raw.map((e,i)=>({...e,id:"astro-"+i,exactTime:e.utc}));
 for(const [i,v] of voc.entries())for(const [type,t] of [["voc_start",v.start_utc],["voc_end",v.end_utc]])if(ms(t)>=a&&ms(t)<b)events.push({id:type+"-"+i,type,exactTime:t,utc:t});
 events.sort((x,y)=>x.exactTime.localeCompare(y.exactTime));
 const ranked=annotateEvents(events,store,configs.scoringRules);
 const windows=aspectWindows(store,a,b,configs);
 const boundaries=windows.flatMap((w,i)=>[{id:"orb-start-"+i,exactTime:w.startTime},{id:"orb-end-"+i,exactTime:w.endTime}]);
 // Editorial day/night boundaries, not astronomical events.
 const lifestyle=[];
 const day=new Date(a);day.setHours(0,0,0,0);
 while(+day<b){
  for(const hour of [6,22]){
   const t=new Date(day);t.setHours(hour,0,0,0);
   if(+t>a&&+t<b)lifestyle.push({id:"lifestyle-"+t.toISOString(),exactTime:t.toISOString()});
  }
  day.setDate(day.getDate()+1);
 }
 const blocks=buildTimeBlocks([...events,...boundaries,...lifestyle],{startTime:a,endTime:b,minimumBlockMinutes:0,mergeSimultaneousEvents:true});
 const schedule={startTime:new Date(a).toISOString(),endTime:new Date(b).toISOString(),events:ranked,voc,windows,blocks:blocks.map(block=>{
  const t=ms(block.midpoint),p=store.calculatePositions(t);
  const before=store.calculatePositions(Math.max(a,t-60000)),after=store.calculatePositions(Math.min(b-1,t+60000));
  const aspects=activeAspects(p,before,after,configs);
  const local=ranked.filter(e=>ms(e.exactTime)>=ms(block.startTime)&&ms(e.exactTime)<ms(block.endTime));
  const activeVoc=voc.find(v=>ms(v.start_utc)<=t&&t<ms(v.end_utc))??null;
  return {...block,positions:p,aspects,events:local,activeInfluences:windows.filter(w=>ms(w.startTime)<=t&&t<ms(w.endTime)).map(w=>({...w,signRelevance:signRelevance(w.bodies,p,configs.scoringRules)})),retrograde:Object.fromEntries(Object.keys(p.planets).slice(2).map(n=>[n,store.retrograde(n,t)])),vocActive:activeVoc!==null,activeVoc};
 })};
 return {...schedule,blocks:schedule.blocks.map(block=>({...block,timetable:buildTimetableBlock(block,configs,dictionary)}))};
}
