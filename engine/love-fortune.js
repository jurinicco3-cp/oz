// Category-specific interpretation; the shared astronomy and overall advice
// are left unchanged. These are editorial suggestions, not predictions about
// another person's feelings or the outcome of a relationship.
import {diverseActions} from "./action-selection.js";
import {requiredContext,isLunar,lunarThemeMinimum} from "./period-advice.js";
import {blockedActionIds} from "./interpretation-data.js";
import {compatibleTime} from "./fortune-candidates.js";
const positive="星の力を活かすヒント",caution="星と上手に付き合うヒント";
const words=s=>s.split(" ");
const unique=xs=>[...new Set(xs)];
const close=new Set(["sun","moon","mercury","venus","mars"]);
const safeNight=new Set(words("reflection self_analysis self_expression planning preparation research beauty"));
const assert=(ok,message)=>{if(!ok)throw Error("恋愛対人運の解釈設定: "+message);};
const text=x=>typeof x==="string"&&x.trim().length>0;
const cautionActions={
  communication:"discussion consultation reflection self_expression",
  emotion:"reflection self_analysis consultation",
  enjoy:"self_analysis reflection beauty planning",
  initiative:"preparation planning reflection self_analysis",
  trust:"planning reflection consultation discussion",
  review:"reflection self_analysis consultation"
};
const nightHint={
  communication:"伝えたいことを自分の言葉にまとめてみましょう。連絡は相手の都合のよい時間に。",
  emotion:"自分の気持ちを振り返ってみましょう。答えを急がず、ゆっくり過ごしてみましょう。",
  enjoy:"次に楽しみたい予定を考えたり、自分の好みを振り返ったりしてみましょう。",
  initiative:"気になる交流の場を調べたり、次の機会に向けて準備したりしてみましょう。",
  trust:"無理なく続けられる予定や約束を整理してみましょう。",
  review:"これまでの関わりを振り返り、これから大切にしたいことを考えてみましょう。"
};
function entry(id,meaning,focus,guidance,hint,actions,quietGuidance,quietHint,quietActions,hintLabel=positive){
  return {id,meaning,focus,guidance,hint,action_ids:unique(actions),quietGuidance,quietHint,quiet_action_ids:unique(quietActions),hint_label:hintLabel};
}
// Each of the 214 real aspect IDs and 266 state IDs must resolve to a
// named, editable profile. Pair & sign profiles are reused deliberately;
// per-ID overrides can refine wording without changing the algorithm.
export function compileLoveEntries(configs,index){
  const d=configs.loveInterpretations;
  assert(d?.schema_version===1,"形式");
  const actionIds=new Set([...index.actions.values()].filter(a=>a.categories.includes("love")&&!blockedActionIds.has(a.id)).map(a=>a.id));
  const checkActions=(xs,id,night=false)=>assert(Array.isArray(xs)&&xs.length&&new Set(xs).size===xs.length&&xs.every(x=>actionIds.has(x)&&(!night||safeNight.has(x))),id+" 行動");
  const focusActions=(f,night=false)=>words(d.focus[f][night?2:1]);
  const results=new Map();
  for(const e of index.aspects.values()){
    const p=d.pairs[e.bodies.join("_")];
    assert(Array.isArray(p)&&p.length===6&&p.every(text)&&d.focus[p[4]],e.id);
    const [subject,step,care,quiet,f,ids]=p;
    const hard=["square","opposition"].includes(e.aspect);
    const copy=d.copy[e.bodies.join("_")];assert(Array.isArray(copy)&&copy.length===3&&copy.every(text),e.id+" 個別文章");
    const cautionId=hard?caution:positive;
    const guidance=e.aspect==="square"?copy[1]:e.aspect==="opposition"?copy[2]:copy[0];
    const hint=hard?care+"ようにしましょう。":step;
    const quietCopy=quiet+(hard?"今すぐ答えを出さなくても構いません。":"");
    const quietGuidanceByFocus={
      emotion:"心に残っていることや、自分が安心できる関わり方に目を向けてみましょう。",
      communication:"自分の気持ちや考えを言葉にしやすくなりそうです。",
      enjoyment:"人と楽しみたいことを思い浮かべながら、ゆっくり過ごしてみましょう。",
      initiative:"気になる人や新しい交流について、無理なく考えられそうな時間帯です。",
      trust:"人との約束や、これからも大切にしたい関係について考えてみましょう。",
      review:"今までの関わりを振り返り、自分の気持ちを整理するのによさそうです。"
    };
    results.set(e.id,entry(e.id,e.meaning,f,guidance,hint,hard?words(cautionActions[f]):words(ids),
      quietGuidanceByFocus[f==="enjoy"?"enjoyment":f],quietCopy,
      focusActions(f,true),cautionId));
  }
  for(const e of index.states.values()){
    const {kind,body,sign}=e.match;
    if(kind==="voc"||kind==="voc_end"){
      const end=kind==="voc_end";
      results.set(e.id,entry(e.id,e.meaning,"emotion",
        end?"気持ちを切り替え、人との関わり方を改めて考えてみるのもよさそうです。":"人との関係について、急いで答えを出すよりも気持ちを落ち着かせたい時間帯です。",
        end?"必要な連絡や予定を確認し、無理のないところから動いてみましょう。":"気になることがあっても、相手の気持ちを決めつけないようにしましょう。必要な連絡は普段通りに。",
        end?words("planning line reflection"):words("reflection self_analysis preparation"),
        "自分の気持ちや、これからの関わり方をゆっくり考えてみましょう。",nightHint.emotion,words("reflection self_analysis"),end?positive:caution));
      continue;
    }
    const b=d.bodies[body];assert(Array.isArray(b)&&b.length===3&&b.every(text),e.id);
    const [area,review,bodyIds]=b;
    if(kind==="ingress"||kind==="residence"){
      const s=d.signs[sign];assert(Array.isArray(s)&&s.length===3&&s.every(text)&&d.focus[s[2]],e.id);
      const [style,example,f]=s;
      results.set(e.id,entry(e.id,e.meaning,f,
        area+"では、"+style+"ことを意識してみましょう。",
        example,unique([...focusActions(f),...words(bodyIds)]),
        area+"について、自分の気持ちや希望を考えるのによさそうな時間帯です。",
        nightHint[f],focusActions(f,true)));
    }else{
      const direct=kind==="station"&&!e.match.retrograde;
      results.set(e.id,entry(e.id,e.meaning,"review",
        area+"を"+(direct?"見直した経験を活かして、少しずつ動き始める節目と考えられます。":"見直すことに意識を向けてみましょう。"),
        direct?review+"を考え、取り組めることを一つ選んでみましょう。":review+"を振り返り、無理なく変えられることを考えてみましょう。",
        direct?unique([...words(bodyIds), "reflection","planning"]):words("reflection self_analysis consultation planning"),
        area+"について、自分のペースで振り返ってみましょう。",
        review+"を書き留めてみましょう。",words("reflection self_analysis planning"),direct?positive:caution));
    }
  }
  for(const [id,patch] of Object.entries(d.overrides??{})){
    assert(results.has(id),id+" 上書き対象");assert(Object.keys(patch).every(k=>["guidance","hint","action_ids","quietGuidance","quietHint","quiet_action_ids","hint_label"].includes(k)),id+" 上書き項目");
    results.set(id,{...results.get(id),...patch});
  }
  for(const [id,e] of results){
    assert([e.meaning,e.guidance,e.hint,e.quietGuidance,e.quietHint].every(text)&&[positive,caution].includes(e.hint_label),id+" 文章");
    checkActions(e.action_ids,id);checkActions(e.quiet_action_ids,id,true);
  }
  assert(results.size===index.aspects.size+index.states.size,"解釈数");
  return results;
}
const score=c=>(c.type==="aspect"?12:c.type==="station"?14:c.type==="ingress"?11:c.type==="voc_end"?15:c.type==="voc"?100:0)+
  c.continuityStrength*7+(c.categoryRelevance.love??0)*4+
  (c.evidence.bodies.includes("venus")?3:0)+(c.evidence.bodies.includes("moon")?2:0)+
  (c.evidence.houses?.some(h=>[5,7,11].includes(h.house))?2:0)-(c.background?6:0);
function selectSources(fortune,block,entries){
  const all=fortune.allInfluences.filter(c=>!c.linkedTo);
  const sorted=all.filter(c=>!c.background||c.type==="residence"&&c.evidence.bodies[0]==="moon")
    .sort((a,b)=>score(b)-score(a)||a.interpretationId.localeCompare(b.interpretationId));
  const vocational=sorted.find(c=>c.type==="voc");
  const important=sorted.filter(c=>requiredContext(c)&&(c.type==="voc_end"||c.evidence.bodies.some(b=>close.has(b))));
  // The Moon continues to guide the short timescale. Venus and relationship
  // houses can be more relevant for this category, not a luck score.
  const lunar=sorted.find(c=>isLunar(c)&&c.continuityStrength>=lunarThemeMinimum&&
    c.evidence.bodies.join(":")+":"+c.evidence.aspectType===block.lunarThemeKey);
  const primary=vocational??important[0]??(lunar&&score(lunar)>=score(sorted[0])-6?lunar:sorted[0]);
  assert(primary,"時間帯候補");
  const a=entries.get(primary.interpretationId);
  if(vocational||requiredContext(primary))return [primary];
  if(a.hint_label===caution){
    // A personal planet's ongoing retrograde is relevant only when it
    // describes the same planet and a currently demanding aspect. It is
    // never repeated solely because the retrograde is active.
    const retrograde=primary.type==="aspect"?all.find(c=>c.type==="retrograde"&&
      ["mercury","venus","mars"].includes(c.evidence.bodies[0])&&
      primary.evidence.bodies.includes(c.evidence.bodies[0])&&compatibleTime(primary,c)):null;
    return retrograde?[primary,retrograde]:[primary];
  }
  const complementary=new Set(["communication|emotion","communication|trust","enjoy|initiative","emotion|trust"]);
  const secondary=sorted.find(c=>{
    if(c===primary||c.type!=="aspect"||c.continuityStrength<0.55||c.background||!compatibleTime(primary,c)||score(c)<score(primary)-8)return false;
    const b=entries.get(c.interpretationId);
    if(a.focus!==b.focus&&!complementary.has([a.focus,b.focus].sort().join("|")))return false;
    return a.hint_label===b.hint_label&&isLunar(primary)!==isLunar(c);
  });
  return secondary?[primary,secondary]:[primary];
}
// Combination copy is a single plan with shared actions, not two parallel
// paragraphs of advice. Conflicting/unrelated ordinary influences remain
// internal evidence rather than being forced into a combined claim.
// The actions belong to the same editorial plan as its hint. The source
// interpretations must also support each action; do not add tags merely
// because they belong to the selected category.
const synthesis={
  communication:{
    subject:"会話を通してお互いを知ること",
    guidance:"自分の気持ちや考えを言葉にしやすく、人の話にも興味が向きそうです。",
    hint:"気になっていた人に連絡したり、相手の話をじっくり聞いたりしてみましょう。",
    dayIds:"line phone discussion self_expression consultation socializing",
    quietGuidance:"自分の気持ちや考えを言葉にしやすくなりそうです。",
    quietIds:"self_expression reflection preparation"
  },
  emotion:{
    subject:"安心して気持ちを分かち合うこと",
    guidance:"人への思いやりや、安心できる関係を大切にしたい気持ちが高まりそうです。",
    hint:"親しい人に感謝を伝えたり、気になっていたことを相談したりしてみましょう。",
    dayIds:"consultation affection reflection self_analysis discussion",
    quietGuidance:"自分が安心できる人との関わり方に気持ちが向きそうです。",
    quietIds:"reflection self_analysis"
  },
  enjoy:{
    subject:"人と心地よい時間を楽しむこと",
    guidance:"人と一緒に好きなことを楽しみたい気持ちが高まりそうです。",
    hint:"一緒に食事や外出を楽しんだり、小さな贈り物で気持ちを伝えたりしてみましょう。",
    dayIds:"date meal affection gift outing socializing",
    quietGuidance:"好きなことや心地よい人との時間に気持ちが向きそうです。",
    quietIds:"reflection planning self_analysis"
  },
  initiative:{
    subject:"人との関わりに小さなきっかけを作ること",
    guidance:"人との交流を楽しみたい気持ちが高まりそうです。",
    hint:"交流の場に出かけたり、気になる人を誘ったり、親しい人と食事を楽しんだりしてみましょう。",
    dayIds:"approach dating_search socializing outing date meal",
    quietGuidance:"これからの出会いや人との交流に気持ちが向きそうです。",
    quietIds:"research preparation planning reflection"
  },
  trust:{
    subject:"お互いの希望や約束を確かめること",
    guidance:"お互いの希望や、安心して続けられる関係に意識が向きそうです。",
    hint:"気になっていたことを穏やかに話し合い、無理なく続けられる関わり方を考えてみましょう。",
    dayIds:"discussion planning consultation reflection",
    quietGuidance:"人との約束や、これからも大切にしたい関係に気持ちが向きそうです。",
    quietIds:"planning reflection preparation self_analysis"
  },
  review:{
    subject:"これまでの関係を振り返ること",
    guidance:"これまでの人との関わりの中で大切だったことに気づきやすそうです。",
    hint:"心に残っている出来事を振り返り、気になることがあれば信頼できる人に相談してみましょう。",
    dayIds:"reflection self_analysis consultation discussion",
    quietGuidance:"これまでの関わりの中で大切だったことに気づきやすそうです。",
    quietIds:"reflection self_analysis self_expression"
  }
};
function integratedFocus(a,b){
  const fs=[a.focus,b.focus];
  if(fs.includes("trust"))return "trust";
  if(fs.includes("communication"))return "communication";
  if(fs.includes("initiative"))return "initiative";
  return a.focus;
}
function actionsFor(sources,entries,index,quiet,focus=null){
  const map=new Map();
  for(const [i,c] of sources.entries()){
    const entry=entries.get(c.interpretationId),ids=quiet?entry.quiet_action_ids:entry.action_ids;
    const pool=focus?new Set(words(synthesis[focus][quiet?"quietIds":"dayIds"])):null;
    for(const [j,id] of ids.entries()){
      if(pool&&!pool.has(id))continue;
      const previous=map.get(id);
      if(previous)previous.evidenceIds.push(c.id);
      else map.set(id,{...index.actions.get(id),evidenceIds:[c.id],score:3-j*.18-i*.35,conditions:quiet?["quiet_if_awake"]:[]});
    }
  }
  return diverseActions([...map.values()],4);
}
export function buildLoveFortune(fortune,block,index,entries){
  let sources=selectSources(fortune,block,entries);
  const primary=sources[0],a=entries.get(primary.interpretationId),quiet=fortune.quiet;
  let actions=actionsFor(sources,entries,index,quiet,sources.length>1?(sources[1].type==="retrograde"?"review":integratedFocus(a,entries.get(sources[1].interpretationId))):null);
  if(sources.length>1&&!sources.every(c=>actions.some(x=>x.evidenceIds.includes(c.id)))){
    sources=[primary];actions=actionsFor(sources,entries,index,quiet);
  }
  let guidance=quiet?a.quietGuidance:a.guidance,hint=quiet?a.quietHint:a.hint,meaning=a.meaning,ruleId="love:single";
  if(sources.length>1&&sources[1].type==="retrograde"){
    const b=entries.get(sources[1].interpretationId);
    meaning=a.meaning+b.meaning;
    guidance=quiet?"これまでの関わりの中で気になっていたことを、ゆっくり振り返ってみましょう。":a.guidance;
    hint=quiet?a.quietHint:a.hint+"これまでの関わり方で見直せるところを考えてみましょう。";
    ruleId="love:combined:review";
  }else if(sources.length>1){
    const b=entries.get(sources[1].interpretationId),f=integratedFocus(a,b),plan=synthesis[f];
    const subject=plan.subject;
    guidance=quiet?plan.quietGuidance:plan.guidance;
    hint=quiet?nightHint[f]:plan.hint;
    meaning=a.meaning+b.meaning+"この時間は、"+subject+"に意識を向けてみましょう。";
    ruleId="love:combined:"+f;
  }
  const linked=fortune.allInfluences.filter(c=>c.type==="voc_end"&&sources.some(s=>c.linkedTo===s.id));
  meaning+=linked.map(c=>entries.get(c.interpretationId).meaning).join("");
  return {signIndex:fortune.signIndex,startTime:fortune.startTime,endTime:fortune.endTime,quiet,category:"love",
    allInfluences:fortune.allInfluences,
    periodAdvice:{anchorId:primary.id,influenceIds:[...sources,...linked].map(c=>c.id),stars:[...sources,...linked].map(c=>c.title),meaning,guidance,hint,hint_label:a.hint_label,actions,ruleId}};
}
