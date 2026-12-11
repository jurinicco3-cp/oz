// Editorial priority only; never feeds fortune scores.
export const priorityPolicy=Object.freeze({station:3,ingress:2,voc_start:2,voc_end:2,aspect:2,lunarAspect:1});
const mod=(x,n)=>((x%n)+n)%n;
const ms=x=>new Date(x).getTime();
const wrap=x=>mod(x+180,360)-180;
export function eventPriority(e){
 return e.type==="aspect"?(e.bodies.includes("moon")?priorityPolicy.lunarAspect:priorityPolicy.aspect):priorityPolicy[e.type]??0;
}
export function signRelevance(bodies,positions,rules){
 return Array.from({length:12},(_,signIndex)=>{
  const houses=bodies.map(body=>({body,house:mod(positions.planets[body].sign_index-signIndex,12)+1}));
  const relevance=Object.fromEntries(["overall","love","money","work"].map(category=>[category,houses.reduce((s,h)=>s+(rules.planet_weights[h.body]??0)*(rules.house_weights[String(h.house)]??0)*(rules.category_weights[category]?.[h.body]??0),0)]));
  return {signIndex,houses,relevance};
 });
}
// Hourly longitude interpolation is piecewise linear. Split at every hour
// and solve all oriented orb edges on each linear segment, including wrap.
export function aspectWindows(store,start,end,configs){
 const a=ms(start),b=ms(end),grid=[a];
 for(let t=(Math.floor(a/3600000)+1)*3600000;t<b;t+=3600000)grid.push(t);
 grid.push(b);
 // End is exclusive; use the left limit at the coverage boundary.
 const samples=grid.map(t=>store.calculatePositions(Math.min(t,b-1)).planets);
 const names=Object.keys(samples[0]),out=[];
 for(let i=0;i<names.length;i++)for(let j=i+1;j<names.length;j++){
  const bodies=[names[i],names[j]],rel=p=>p[bodies[1]].longitude-p[bodies[0]].longitude;
  for(const rule of configs.aspects.aspects){
   const intervals=[];
   for(let k=0;k<grid.length-1;k++){
    const x=rel(samples[k]),y=x+wrap(rel(samples[k+1])-x),lo=Math.min(x,y),hi=Math.max(x,y),cuts=[0,1];
    for(const center of new Set([rule.angle,-rule.angle]))for(const edge of [center-rule.default_orb_degrees,center+rule.default_orb_degrees]){
     for(let n=Math.ceil((lo-edge)/360);n<=Math.floor((hi-edge)/360);n++){
      const f=(edge+360*n-x)/(y-x);if(f>0&&f<1)cuts.push(f);
     }
    }
    cuts.sort((u,v)=>u-v);
    for(let z=0;z<cuts.length-1;z++){
     const f=cuts[z],g=cuts[z+1];if(g<=f||Math.abs(Math.abs(wrap(x+(y-x)*(f+g)/2))-rule.angle)>rule.default_orb_degrees)continue;
     const t=Math.round(grid[k]+f*(grid[k+1]-grid[k])),u=Math.round(grid[k]+g*(grid[k+1]-grid[k]));
     if(u<=t)continue;
     const last=intervals.at(-1);if(last&&last[1]===t)last[1]=u;else intervals.push([t,u]);
    }
   }
   for(const [s,t] of intervals)out.push({bodies,aspectType:rule.id,startTime:new Date(s).toISOString(),endTime:new Date(t).toISOString(),clippedStart:s===a,clippedEnd:t===b,precision:"interpolated",priority:eventPriority({type:"aspect",bodies})});
  }
 }
 return out.sort((x,y)=>x.startTime.localeCompare(y.startTime)||x.bodies.join().localeCompare(y.bodies.join())||x.aspectType.localeCompare(y.aspectType));
}
export function annotateEvents(events,store,rules){
 return events.map(e=>({...e,priority:eventPriority(e),signRelevance:signRelevance(e.bodies??[e.body??"moon"],store.calculatePositions(e.exactTime),rules)}));
}
