const ms=x=>Date.parse(x);
const pair=(a,b)=>[a,b].sort().join("_");
export function buildDailyPoints(schedule,configs,{priorityScale=1}={}){
 const rules=configs.dailySummaryRules,day=ms(schedule.endTime)-ms(schedule.startTime);
 const lookup=new Map(Object.entries(rules).map(([k,v])=>[pair(...k.split("_")),v]));
 return Array.from({length:12},(_,signIndex)=>{
  const candidates=new Map();
  for(const block of schedule.blocks){
   const duration=(ms(block.endTime)-ms(block.startTime))/day;
   for(const w of block.activeInfluences){
    const key=pair(...w.bodies),rule=lookup.get(key);
    if(!rule)continue;
    const aspect=block.aspects.find(a=>pair(a.planetA,a.planetB)===key&&a.aspectType===w.aspectType);
    if(!aspect)continue;
    const orb=configs.aspects.aspects.find(a=>a.id===w.aspectType).default_orb_degrees;
    const strength=Math.max(0,1-aspect.orb/orb);
    const relevance=w.signRelevance[signIndex].relevance.overall;
    const id=key+"|"+w.aspectType;
    const c=candidates.get(id)??{id,bodies:w.bodies,aspectType:w.aspectType,score:0,durationFraction:0,windows:new Map(),rule};
    c.score+=duration*strength*relevance*(1+priorityScale*w.priority/3);
    c.durationFraction+=duration;
    c.windows.set(w.startTime+"|"+w.endTime,{startTime:w.startTime,endTime:w.endTime,clippedStart:w.clippedStart,clippedEnd:w.clippedEnd});
    candidates.set(id,c);
   }
  }
  const ranked=[...candidates.values()].filter(c=>c.score>0).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
  const c=ranked[0];
  if(!c)return {signIndex,theme:"日々のペース",todayPoint:"今日の予定や自分の気持ちを確かめながら、無理のないペースで過ごしましょう。",summary:"目の前のことを一つずつ進めてみましょう。",actionHints:["今日の予定を確認する"],evidence:null};
  return {signIndex,theme:c.rule.theme,todayPoint:c.rule.today_point,summary:c.rule.summary,actionHints:[...c.rule.action_hints],evidence:{bodies:c.bodies,aspectType:c.aspectType,selectionScore:c.score,durationFraction:c.durationFraction,windows:[...c.windows.values()],exactEvents:schedule.events.filter(e=>e.type==="aspect"&&pair(...e.bodies)===pair(...c.bodies)&&configs.aspects.aspects.find(a=>a.id===c.aspectType).angle===e.angle).map(e=>e.utc)}};
 });
}
