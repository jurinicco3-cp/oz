// Editorial synthesis for one period, never a computation of good/bad luck.
// Groups remain internal evidence. Only a coherent, grounded plan is shown.
import {quietActionIds, blockedActionIds} from "./interpretation-data.js";
import {compatibleTime,topics} from "./fortune-candidates.js";

const cautionLabel="星と上手に付き合うヒント", positiveLabel="星の力を活かすヒント";
const unique=xs=>[...new Set(xs)];
const has=(c,d)=>c.direction_ids.includes(d);
const theme=(c,t)=>c.theme_ids.includes(t);
const slowerBodies=new Set(["jupiter","saturn","uranus","neptune","pluto"]);
export const lunarThemeMinimum=0.4;
export const isLunar=c=>c.type==="aspect"&&c.evidence.bodies.includes("moon");
// Only distinct state changes, VOC, exact-only events and rare slow-planet
// exact contacts necessarily get separate context. An ordinary exact aspect
// within its already active window is not a new period by itself.
export const requiredContext=c=>c.type==="voc"||["station","ingress","voc_end"].includes(c.type)||
  (c.type==="aspect"&&(!!c.evidence.event||
    (!!c.evidence.exactEvents?.length&&c.evidence.bodies.every(b=>slowerBodies.has(b)))));
export const requiredBoundary=c=>requiredContext(c)&&
  !!(c.evidence.event||c.evidence.exactEvents?.length||c.evidence.events?.length);

const allowed=(c,id,quiet)=>c.entry.action_ids.includes(id)&&!blockedActionIds.has(id)&&
  (!quiet||(quietActionIds.has(id)&&c.entry.quiet_action_ids.includes(id)));
function selectActions(sources,ids,index,quiet){
  return unique(ids).flatMap(id=>{
    const evidenceIds=sources.filter(c=>allowed(c,id,quiet)).map(c=>c.id);
    const a=index.actions.get(id);
    return evidenceIds.length&&a?[{id,label:a.label,categories:a.categories,evidenceIds,conditions:quiet?["quiet_if_awake"]:[]}]:[];
  }).slice(0,5);
}
const rules=[
  {
    id:"learning-in-practice",
    match:(a,b)=>theme(a,"learning")&&(has(a,"explore")||has(a,"focus"))&&has(b,"routine")&&has(b,"focus")&&theme(b,"responsibility"),
    meaning:"成長や学びを後押しする星の影響と、物事に着実に取り組む力が重なるため、知識を実際の行動に活かすことに向いています。",
    guidance:"これまで学んできたことを、実際の仕事や生活に取り入れるのに向いている時間帯です。新しい知識を増やすだけでなく、身につけた知識を活かすことを意識してみましょう。",
    hint:"最近覚えた仕事の方法を試したり、勉強したことを実践したりするのもおすすめです。普段の作業を効率よく進めるための工夫にも向いています。",
    quietGuidance:"これまで学んできたことを振り返り、普段の生活に活かせることを見つける時間にしてみましょう。",
    quietHint:"起きている時間なら、最近覚えたことを復習し、次の作業で試したいことを考えてみましょう。",
    ids:["review","skill","checking","administration","study","housework","reading"]
  },
  {
    id:"learning-new-method",
    match:(a,b)=>theme(a,"learning")&&has(a,"explore")&&theme(b,"change")&&has(b,"explore")&&has(b,"initiate"),
    meaning:"学びや可能性を広げる星の影響に、変化を楽しむ力が重なっています。",
    guidance:"普段とは違う分野や方法に触れて、自分のできることを広げてみるのによさそうな時間帯です。",
    hint:"気になっていた本や情報を調べたり、いつもと違うやり方を一つ試したりしてみましょう。",
    quietGuidance:"新しい知識や発見を、静かに楽しむ時間にしてみましょう。",
    quietHint:"起きている時間なら、普段は選ばない本を読んだり、気になる分野を調べたりするのもおすすめです。",
    ids:["reading","research","study","skill","hobby"]
  },
  {
    id:"learning-creative-enjoyment",
    match:(a,b)=>theme(a,"learning")&&has(a,"explore")&&theme(b,"creativity")&&has(b,"enjoy")&&has(b,"express"),
    meaning:"知識を広げる星の影響と、作品や表現を楽しむ星の影響が重なっています。",
    guidance:"興味のある分野に触れ、自分が楽しいと感じるものから学びを広げてみるのによさそうです。",
    hint:"好きな作品から新しい知識や表現を見つけたり、自分でも試してみたりする時間にしてみましょう。",
    quietGuidance:"好きなことに触れながら、新しい発見を楽しむ時間にしてみましょう。",
    quietHint:"起きている時間なら、好きな本や作品にゆっくり触れてみましょう。気に入った表現を覚えておくのもおすすめです。",
    ids:["reading","hobby","creation","study","review"]
  },
  {
    id:"learning-reflection",
    match:(a,b)=>theme(a,"learning")&&(has(a,"explore")||has(a,"focus"))&&theme(b,"emotion")&&has(b,"review")&&has(b,"improve"),
    meaning:"学びを広げる星の影響と、これまでの気持ちや取り組みを見直す力が重なっています。",
    guidance:"自分がこれまで学んだことや経験したことを振り返り、これから続けたいことを考える時間にしてみましょう。",
    hint:"過去の記録や勉強のノートを見返し、今の自分にも役立ちそうなことを見つけてみましょう。",
    quietGuidance:"これまでの経験や学びを、無理のない範囲でゆっくり振り返るのもよさそうです。",
    quietHint:"起きている時間なら、学んだことを復習したり、心に残っていることを書き留めたりしてみましょう。",
    ids:["review","reflection","self_analysis","study","reading"]
  }
];
// For validated domain integrations, turn complementary directions into
// one goal and one way to carry it out, rather than joining source paragraphs.
const directionCopy={
  "initiate|review":["新しいことに取り組む力と、これまでの方法を見直す星の影響が重なっています。","今までの経験を活かしながら、やり方を少し変えてみるのによさそうな時間帯です。"],
  "focus|plan":["集中する力と、先の見通しを立てる星の影響が重なっています。","先に段取りを考えてから、取り組みたいことに集中してみましょう。"],
  "connect|express":["人との関わりを大切にする星の影響と、気持ちや考えを表現する力が重なっています。","自分の考えを相手に伝わる形にすることを意識してみましょう。"],
  "initiate|verify":["物事を進める力と、内容を確かめる必要が重なる配置です。","新しいことを始めるなら、準備や確認を大切にしたい時間帯です。"],
  "adjust|initiate":["行動したい気持ちと、無理のない進め方を考える星の影響が重なっています。","やりたいことの中から、今の自分に合うものを選んで取り組んでみましょう。"],
  "focus|rest":["物事に集中する力と、自分のペースを大切にする星の影響が重なっています。","集中したいことを一つ選び、疲れを感じたら休憩を取るようにしましょう。"],
  "focus|review":["物事に集中する力と、これまでの取り組みを見直す星の影響が重なっています。","新しいことを増やすよりも、今まで取り組んできたことを深めるのによさそうな時間帯です。"]
};
const sameDirection={
  focus:["集中して取り組む","一つのことにじっくり時間を使う"],review:["これまでを見直す","気になっていたことを確かめる"],
  improve:["今の方法を工夫する","普段のやり方を少し変える"],routine:["身の回りのことを着実に進める","いつもの作業を一つずつ進める"],
  enjoy:["好きなことを楽しむ","好きなことにゆっくり時間を使う"],explore:["新しい発見を楽しむ","気になっていたことに触れる"],
  express:["気持ちや考えを表現する","自分らしい表現を楽しむ"],verify:["内容を確かめる","気になる点を一つずつ確認する"]
};
function compatibleRule(primary,secondary,others,index,quiet,capacity){
  if(capacity<2||!compatibleTime(primary,secondary))return null;
  // These reviewed templates combine a learning-oriented background with
  // the Moon's changing theme. Do not arbitrarily combine two lunar aspects
  // or use unrelated slow background as the sole reason for the advice.
  if(isLunar(primary)===isLunar(secondary))return null;
  for(const r of rules){
    if(!(r.match(primary,secondary)||r.match(secondary,primary)))continue;
    const pair=[primary,secondary];
    if(pair.some(c=>c.entry.hint_label===cautionLabel))continue;
    const support=capacity>=3?others.find(c=>c.type==="residence"&&!c.evidence.bodies.includes("moon")&&
      theme(c,"learning")&&(has(c,"review")||has(c,"explore"))&&!requiredContext(c)&&
      c.entry.hint_label!==cautionLabel&&pair.every(p=>compatibleTime(p,c))&&
      r.ids.some(id=>allowed(c,id,quiet))):null;
    for(const sources of support?[[...pair,support],pair]:[pair]){
      const actions=selectActions(sources,r.ids,index,quiet);
      if(actions.length<2||sources.some(c=>!actions.some(a=>a.evidenceIds.includes(c.id))))continue;
      return {sources,ruleId:r.id,meaning:r.meaning,guidance:quiet?r.quietGuidance:r.guidance,hint:quiet?r.quietHint:r.hint,hint_label:positiveLabel,actions};
    }
  }
  return null;
}
// Look for a reviewed concrete synthesis before the old group/rank cap can
// discard a still-relevant non-lunar context. The primary remains the anchor.
export function findPeriodCombination(primary,candidates,index,quiet,capacity){
  if(requiredContext(primary))return null;
  for(const secondary of candidates){
    if(secondary===primary||secondary.linkedTo||requiredContext(secondary))continue;
    if(secondary.type==="aspect"&&secondary.continuityStrength<lunarThemeMinimum)continue;
    if(secondary.background&&secondary.type==="aspect")continue;
    const plan=compatibleRule(primary,secondary,candidates.filter(c=>c!==primary&&c!==secondary&&!c.linkedTo),index,quiet,capacity);
    if(plan)return plan;
  }
  return null;
}
function groupPlan(group,all,index,quiet){
  const sources=group.influenceIds.map(id=>all.find(c=>c.id===id));
  const {guidance,hint,hint_label,actions}=group;
  if(!group.integration)return {sources,ruleId:"single",meaning:sources[0].entry.meaning,guidance,hint,hint_label,actions};
  const {ruleDirections,topicId}=group.integration;
  const key=[...ruleDirections].sort().join("|");
  const copy=directionCopy[key];
  // Nighttime advice must not imply contacts or daytime scheduling.
  if(copy)return {sources,ruleId:"direction:"+key,meaning:copy[0],
    guidance:quiet?(key==="connect|express"?"自分の気持ちや考えを、自分のペースでまとめてみましょう。":copy[1]):copy[1],hint,hint_label,actions};
  const same=sameDirection[key];
  if(same){
    const scene=topics[topicId].scene;
    return {sources,ruleId:"reinforce:"+key,meaning:same[0]+"ことを後押しする星の影響が重なっています。",
      guidance:scene+"では、"+same[1]+"のによさそうな時間帯です。",hint,hint_label,actions};
  }
  return {sources:[sources[0]],ruleId:"single",meaning:sources[0].entry.meaning,guidance:sources[0].entry.guidance,
    hint,hint_label,actions:actions.filter(a=>a.evidenceIds.includes(sources[0].id)).map(a=>({...a,evidenceIds:[sources[0].id]}))};
}
export function buildPeriodAdvice(groups,all,index,quiet,combination=null){
  const selected=groups.flatMap(g=>g.influenceIds).map(id=>all.find(c=>c.id===id));
  const primary=selected[0];
  let plan=combination??groupPlan(groups[0],all,index,quiet);
  // Unrelated ordinary influences stay in internal evidence, not in the UI.
  // Important transitions/VOC remain factual context, without inventing a
  // connection. A caution becomes a condition of the main plan, not a
  // second independent list of activities.
  const additional=selected.filter(c=>requiredContext(c)&&!plan.sources.includes(c));
  const linked=all.filter(c=>c.type==="voc_end"&&[...plan.sources,...additional].some(s=>c.linkedTo===s.id));
  const caution=additional.find(c=>c.entry.hint_label===cautionLabel);
  const voc=[...plan.sources,...additional].find(c=>c.type==="voc");
  if(caution||(voc&&!plan.sources.includes(voc))){
    plan.hint_label=cautionLabel;
    const condition=voc?"判断が必要なことは、条件をよく確認してから進めましょう。":
      has(caution,"rest")?"疲れを感じたら、無理をせず休憩を取りましょう。":
      has(caution,"verify")||has(caution,"review")?"取りかかる前に、気になっている点を確認しておきましょう。":
      "予定通りに進めることにこだわらず、今の自分のペースを大切にしましょう。";
    if(!plan.hint.includes(condition))plan.hint=condition+plan.hint;
  }
  const {sources, ...visible}=plan;
  // A stable order for compatible synthesized context; priority variations
  // do not reorder the same stars and create an artificial display boundary.
  const displaySources=(combination||sources.length>1&&!sources.some(requiredContext))?[...sources].sort((a,b)=>
    Number(isLunar(a))-Number(isLunar(b))||
    Number(a.type!=="aspect")-Number(b.type!=="aspect")||
    a.interpretationId.localeCompare(b.interpretationId)):sources;
  const influences=[...displaySources,...additional,...linked];
  return {...visible,anchorId:primary.id,meaning:visible.meaning+additional.map(c=>c.entry.meaning).join("")+
    linked.map(c=>c.entry.meaning).join(""),influenceIds:influences.map(c=>c.id),stars:influences.map(c=>c.title)};
}
