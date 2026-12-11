// Timetable prose: astronomical evidence and editorial interpretation stay separate.
const ms=x=>Date.parse(x);
const pair=x=>[...x].sort().join("_");
const unique=x=>[...new Set(x)];
export function buildTimetableBlock(block,configs){
 const names=Object.fromEntries(configs.planets.planets.map(p=>[p.id,p.name]));
 const planets=Object.fromEntries(configs.planets.planets.map(p=>[p.id,p]));
 const rules=new Map(Object.entries(configs.dailySummaryRules).map(([k,v])=>[pair(k.split("_")),v]));
 const aspects=Object.fromEntries(configs.aspects.aspects.map(a=>[a.id,a]));
 const house=(body,s)=>(block.positions.planets[body].sign_index-s+12)%12+1;
 const area=(body,s)=>configs.houses.houses.find(h=>h.id===house(body,s)).title;
 return Array.from({length:12},(_,signIndex)=>{
  const items=[];
  const add=(x)=>items.push(x);
  if(block.vocActive)add({type:"voc",title:"月のボイドタイム",meaning:"占星術では月の働きが弱まるとされ、判断やコミュニケーションを慎重に進めたい時間帯です。",guidance:"重要な決断は急がず、落ち着いて過ごしましょう。",caution:"大きな買い物や契約では、思い込みや確認不足に気をつけましょう。",action:"普段通りの作業やセルフケア、休息を取り入れましょう。",rank:100,evidence:{type:"voc",active:true}});
  for(const e of block.events){
   if(e.type==="station"||e.type==="ingress"||e.type==="voc_end"){
    const n=names[e.body],domain=e.body?area(e.body,signIndex):null;
    const title=e.type==="station"?n+(e.retrograde?"の逆行開始":"の順行開始"):e.type==="ingress"?n+"の"+configs.signs.signs[e.to_sign].name+"入り":"月のボイドタイム終了";
    const meaning=e.type==="station"?planets[e.body].principle+(e.retrograde?"占星術では見直しの節目とされます。":"占星術では見直したことを進める節目とされます。"):e.type==="ingress"?planets[e.body].principle+configs.signs.signs[e.to_sign].principle:"月が次の星座に入り、ボイドタイムが終了します。";
    add({type:e.type,title,meaning,guidance:domain?domain+"に関する予定や気持ちを整理してみましょう。":"気持ちを切り替え、予定を確認してみましょう。",caution:"変化を急がず、状況を確認しましょう。",action:"次に取り組むことを一つ決めましょう。",rank:80+e.priority,evidence:{...e}});
   }
  }
  for(const w of block.activeInfluences){
   const i=block.fortuneData.interpretations.find(z=>pair(z.planets)===pair(w.bodies)&&z.aspectType===w.aspectType);
   if(!i)continue;
   const rule=rules.get(pair(w.bodies)),a=aspects[w.aspectType];
   const exact=block.events.filter(e=>e.type==="aspect"&&pair(e.bodies)===pair(w.bodies)&&e.angle===a.angle);
   const domains=unique(w.bodies.map(n=>area(n,signIndex)));
   add({type:"aspect",title:w.bodies.map(n=>names[n]).join("と")+"の"+a.name,meaning:i.combinationInterpretation+i.aspectInterpretation,guidance:(rule?.today_point??i.opportunity)+" "+domains.join("・")+"に関わる場面で意識してみましょう。",caution:i.caution,action:rule?.action_hints?.[0]??i.opportunity,rank:(exact.length?50:0)+w.priority*5+i.influence/10+w.signRelevance[signIndex].relevance.overall,evidence:{...w,exactEvents:exact.map(e=>e.utc),motion:i.motion,orb:i.orb,houses:w.bodies.map(body=>({body,house:house(body,signIndex)}))}});
  }
  // Continuing retrograde is background, not a new station.
  for(const [body,active] of Object.entries(block.retrograde))if(active&&!block.events.some(e=>e.type==="station"&&e.body===body)){
   add({type:"retrograde",title:names[body]+"の逆行中",meaning:planets[body].principle+"占星術では関連するテーマを見直す期間とされます。",guidance:area(body,signIndex)+"に関わることを振り返ってみましょう。",caution:"思い込みで進めず、必要な情報を確認しましょう。",action:"以前の計画や記録を見直しましょう。",rank:1,evidence:{body,retrograde:true}});
  }
  items.sort((a,b)=>b.rank-a.rank||a.title.localeCompare(b.title,"ja"));
  // Keep all evidence; show VOC, transitions, exact aspects and up to two background influences.
  const foreground=items.filter(i=>i.rank>=50),background=items.filter(i=>i.rank<50).slice(0,2);
  const shown=[...foreground,...background];
  if(!shown.length)shown.push({type:"background",title:"月の"+configs.signs.signs[block.positions.planets.moon.sign_index].name+"滞在",meaning:configs.signs.signs[block.positions.planets.moon.sign_index].principle,guidance:area("moon",signIndex)+"に意識を向け、自分のペースで過ごしましょう。",caution:"無理に予定を詰め込まないようにしましょう。",action:"身近な予定を一つ整理しましょう。",evidence:{body:"moon",signIndex:block.positions.planets.moon.sign_index}});
  return {signIndex,startTime:block.startTime,endTime:block.endTime,influences:shown,allInfluences:items,guidance:unique(shown.map(i=>i.guidance)),cautions:unique(shown.map(i=>i.caution)),actions:unique(shown.map(i=>i.action))};
 });
}
