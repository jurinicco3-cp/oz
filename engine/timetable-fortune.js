// Timetable prose: astronomical evidence and editorial interpretation stay separate.
// Pilot editorial rules. Other combinations retain their existing interpretation until reviewed.
const symbols={sun:"自分らしさ",moon:"気持ちや安心感",mercury:"考えや会話",venus:"愛情や喜び",mars:"行動力",jupiter:"成長や可能性",saturn:"責任や努力",uranus:"変化や自由",neptune:"夢や想像力",pluto:"大きな変化"};
const relations={conjunction:"重なる",sextile:"調和する",trine:"調和する",square:"ぶつかり合う",opposition:"向かい合う"};
const pilot={
 "mars_venus:sextile":{guidance:"好きなことへの意欲が高まり、自分の気持ちを素直に表現しやすくなりそうです。心が満たされることを大切にしてみましょう。",caution:"気持ちが盛り上がっても、相手の気持ちや自分のペースを大切にしましょう。",action:"好きなことを楽しんだり、大切な人に気持ちを伝えたりしてみましょう。",quiet:"まだ起きているなら、好きな音楽を聴いたり、明日の楽しみを考えたりしてみましょう。"},
 "mercury_saturn:trine":{guidance:"考えがまとまりやすく、落ち着いて物事に取り組めそうです。後回しにしていたことも、できることから始めてみませんか？",caution:"すべてを完璧にこなそうとせず、余裕を持って進めましょう。",action:"予定を書き出して、最初に取り組むことを一つ決めてみましょう。",quiet:"まだ起きているなら、明日の予定を軽く整理して、ゆっくり休みましょう。"},
 "moon_saturn:square":{guidance:"やらなければいけないことが気になり、心に余裕がなくなるかもしれません。すべてを一度にこなそうとせず、できることから一つずつ取り組んでみましょう。",caution:"思い通りに進まなくても、自分を責めすぎないようにしましょう。",action:"やるべきことを書き出し、一番取り組みやすいものから始めてみましょう。",quiet:"気になることはメモに残して、今は休む時間を大切にしましょう。"}
};
const houseScenes=["自分の目標","お金や持ち物","身近な会話や学び","家や家族","趣味や楽しみ","毎日の仕事や生活習慣","身近な人との関係","大切な人と分かち合うこと","新しい学び","仕事や将来の目標","友人や仲間","一人で過ごす時間"];
// A block that overlaps local quiet hours uses advice safe throughout that block.
function quietHours(block){
 const a=new Date(block.startTime),b=new Date(block.endTime);
 if(!Number.isFinite(+a)||!Number.isFinite(+b))return false;
 const d=new Date(a);d.setHours(0,0,0,0);
 while(+d<+b){const six=new Date(d);six.setHours(6);const night=new Date(d);night.setHours(22);const next=new Date(d);next.setDate(next.getDate()+1);
 if((+a<+six&&+b>+d)||(+a<+next&&+b>+night))return true;
 d.setDate(d.getDate()+1);}
 return false;
}
const pair=x=>[...x].sort().join("_");
const unique=x=>[...new Set(x)];
export function buildTimetableBlock(block,configs){
 const names=Object.fromEntries(configs.planets.planets.map(p=>[p.id,p.name]));
 const planets=Object.fromEntries(configs.planets.planets.map(p=>[p.id,p]));
 const rules=new Map(Object.entries(configs.dailySummaryRules).map(([k,v])=>[pair(k.split("_")),v]));
 const aspects=Object.fromEntries(configs.aspects.aspects.map(a=>[a.id,a]));
 const house=(body,s)=>(block.positions.planets[body].sign_index-s+12)%12+1;
 const area=(body,s)=>houseScenes[house(body,s)-1];
 const quiet=quietHours(block);
 return Array.from({length:12},(_,signIndex)=>{
  const items=[];
  const add=(x)=>items.push(x);
  if(block.vocActive)add({type:"voc",title:"月のボイドタイム",meaning:"占星術では月の働きが弱まるとされ、判断やコミュニケーションを慎重に進めたい時間帯です。",guidance:"重要な決断は急がず、落ち着いて過ごしましょう。",caution:"大きな買い物や契約では、思い込みや確認不足に気をつけましょう。",action:"普段通りの作業やセルフケア、休息を取り入れましょう。",rank:100,evidence:{type:"voc",active:true}});
  for(const e of block.events){
   if(e.type==="station"||e.type==="ingress"||e.type==="voc_end"){
    const n=names[e.body],domain=e.body?area(e.body,signIndex):null;
    const title=e.type==="station"?n+(e.retrograde?"の逆行開始":"の順行開始"):e.type==="ingress"?n+"の"+configs.signs.signs[e.to_sign].name+"入り":"月のボイドタイム終了";
    const meaning=e.type==="station"?symbols[e.body]+"を象徴する"+n+"が"+(e.retrograde?"逆行":"順行")+"に切り替わります。"+(e.retrograde?"占星術では見直しの節目とされます。":"占星術では見直したことを進める節目とされます。"):e.type==="ingress"?symbols[e.body]+"を象徴する"+n+"が"+configs.signs.signs[e.to_sign].name+"に入ります。":"月が次の星座に入り、ボイドタイムが終了します。";
    add({type:e.type,title,meaning,guidance:domain?domain+"に関する予定や気持ちを整理してみましょう。":"気持ちを切り替え、予定を確認してみましょう。",caution:"変化を急がず、状況を確認しましょう。",action:"次に取り組むことを一つ決めましょう。",rank:80+e.priority,evidence:{...e}});
   }
  }
  for(const w of block.activeInfluences){
   const i=block.fortuneData.interpretations.find(z=>pair(z.planets)===pair(w.bodies)&&z.aspectType===w.aspectType);
   if(!i)continue;
   const rule=rules.get(pair(w.bodies)),a=aspects[w.aspectType];
   const exact=block.events.filter(e=>e.type==="aspect"&&pair(e.bodies)===pair(w.bodies)&&e.angle===a.angle);
   const domains=unique(w.bodies.map(n=>area(n,signIndex)));
   const p=pilot[pair(w.bodies)+":"+w.aspectType];
   const meaning=w.bodies.map(n=>symbols[n]+"を象徴する"+names[n]).join("と")+"が"+(relations[w.aspectType]??"関わり合う")+"配置です。";
   add({type:"aspect",title:w.bodies.map(n=>names[n]).join("と")+"の"+a.name,meaning,guidance:(p?.guidance??((rule?.today_point??i.opportunity)+"。").replace(/。。/g,"。"))+" "+domains[0]+"についても、できることを考えてみましょう。",caution:p?.caution??i.caution,action:quiet?(p?.quiet??"まだ起きているなら、気になることをメモして、休む時間も大切にしましょう。"):(p?.action??rule?.action_hints?.[0]??i.opportunity),rank:(exact.length?50:0)+w.priority*5+i.influence/10+w.signRelevance[signIndex].relevance.overall,evidence:{...w,exactEvents:exact.map(e=>e.utc),motion:i.motion,orb:i.orb,houses:w.bodies.map(body=>({body,house:house(body,signIndex)}))}});
  }
  // Continuing retrograde is background, not a new station.
  for(const [body,active] of Object.entries(block.retrograde))if(active&&!block.events.some(e=>e.type==="station"&&e.body===body)){
   add({type:"retrograde",title:names[body]+"の逆行中",meaning:symbols[body]+"を象徴する"+names[body]+"が逆行しています。占星術では、これまでのことを振り返る時期とされます。",guidance:area(body,signIndex)+"に関わることを振り返ってみましょう。",caution:"思い込みで進めず、必要な情報を確認しましょう。",action:"以前の計画や記録を見直しましょう。",rank:1,evidence:{body,retrograde:true}});
  }
  items.sort((a,b)=>b.rank-a.rank||a.title.localeCompare(b.title,"ja"));
  // Keep all evidence; show VOC, transitions, exact aspects and up to two background influences.
  const foreground=items.filter(i=>i.rank>=50),background=items.filter(i=>i.rank<50).slice(0,2);
  const shown=[...foreground,...background];
  if(!shown.length)shown.push({type:"background",title:"月の"+configs.signs.signs[block.positions.planets.moon.sign_index].name+"滞在",meaning:configs.signs.signs[block.positions.planets.moon.sign_index].principle,guidance:area("moon",signIndex)+"に意識を向け、自分のペースで過ごしましょう。",caution:"無理に予定を詰め込まないようにしましょう。",action:"身近な予定を一つ整理しましょう。",evidence:{body:"moon",signIndex:block.positions.planets.moon.sign_index}});
  return {signIndex,startTime:block.startTime,endTime:block.endTime,influences:shown,allInfluences:items,guidance:unique(shown.map(i=>i.guidance)),cautions:unique(shown.map(i=>i.caution)),actions:unique(shown.map(i=>i.action))};
 });
}
