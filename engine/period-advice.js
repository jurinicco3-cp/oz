// Editorial synthesis for one period, never a computation of good/bad luck.
// Groups remain internal evidence. Only a coherent, grounded plan is shown.
import {quietActionIds, blockedActionIds} from "./interpretation-data.js";
import {diverseActions} from "./action-selection.js";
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
  const eligible=unique(ids).flatMap((id,i)=>{
    const evidenceIds=sources.filter(c=>allowed(c,id,quiet)).map(c=>c.id);
    const a=index.actions.get(id);
    return evidenceIds.length&&a?[{id,label:a.label,categories:a.categories,evidenceIds,score:2-i*0.20,conditions:quiet?["quiet_if_awake"]:[]}]:[];
  });
  return diverseActions(eligible);
}
const rules=[
  {
    id:"learning-in-practice",
    match:(a,b)=>theme(a,"learning")&&(has(a,"explore")||has(a,"focus"))&&has(b,"routine")&&has(b,"focus")&&theme(b,"responsibility"),
    meaning:"成長や学びを後押しする星の影響と、物事に着実に取り組む力が重なっています。",
    guidance:"これまでの経験を活かしながら、身の回りのことを着実に進めるのに向いている時間帯です。",
    hint:"普段から続けていることに、小さな工夫を取り入れてみましょう。いつもの作業が楽になったり、できることが増えたりするきっかけになりそうです。",
    quietGuidance:"身の回りを整えたり、最近できるようになったことを振り返ったりするのによさそうな時間帯です。",
    quietHint:"起きている時間なら、次に使うものを整えたり、続けている趣味や作業のことを振り返ったりしてみましょう。無理に何かを進めなくても構いません。",
    ids:["housework","task","skill","ideation","tidying","checking","review","hobby","study","reading","administration"],
    quietIds:["tidying","hobby","checking","review","reading","skill"],
    fallbackIds:["study","ideation"]
  },
  {
    id:"learning-new-method",
    match:(a,b)=>theme(a,"learning")&&has(a,"explore")&&theme(b,"change")&&has(b,"explore")&&has(b,"initiate"),
    meaning:"学びや可能性を広げる星の影響に、変化を楽しむ力が重なっています。",
    guidance:"いつもとは少し違うことを楽しみ、自分の興味を広げてみるのによさそうな時間帯です。",
    hint:"普段は選ばないものに触れたり、慣れたことでも違うやり方を考えたりしてみましょう。",
    quietGuidance:"ちょっとした新しい発見を楽しみながら、自分のペースで過ごしてみましょう。",
    quietHint:"起きている時間なら、普段は選ばない本や趣味に触れたり、ふと思いついたアイデアを書き留めたりするのもおすすめです。",
    ids:["hobby","ideation","reading","research","skill","challenge"],
    fallbackIds:["study","review"]
  },
  {
    id:"learning-creative-enjoyment",
    match:(a,b)=>theme(a,"learning")&&has(a,"explore")&&theme(b,"creativity")&&has(b,"enjoy")&&has(b,"express"),
    meaning:"可能性を広げる星の影響と、感性や想像力を大切にする星の影響が重なっています。",
    guidance:"心が動くものに触れ、好きなことを楽しむのによさそうな時間帯です。",
    hint:"好きな作品に触れたり、思いついたことを形にしたりしてみましょう。自分が心地よいと感じるものを選んで過ごすのもおすすめです。",
    quietGuidance:"好きなことに触れながら、心地よく過ごす時間にしてみましょう。",
    quietHint:"起きている時間なら、好きな作品を楽しんだり、思いついたことを形にしたりしてみましょう。気持ちをゆるめる時間にするのもよさそうです。",
    ids:["hobby","creation","relaxation","reading"],
    fallbackIds:["ideation","study","review"]
  },
  {
    id:"learning-reflection",
    match:(a,b)=>theme(a,"learning")&&(has(a,"explore")||has(a,"focus"))&&theme(b,"emotion")&&has(b,"review")&&has(b,"improve"),
    meaning:"学びを広げる星の影響と、これまでの気持ちや取り組みを見直す力が重なっています。",
    guidance:"今の自分に必要なものや、これからも続けたいことを見直すのによさそうな時間帯です。",
    hint:"身の回りの物や、これまでの自分の記録を見直してみましょう。今も大切にしたいものや、これから役立ちそうなことが見つかるかもしれません。",
    quietGuidance:"これまでの経験や気持ちを、自分のペースでゆっくり振り返ってみましょう。",
    quietHint:"起きている時間なら、心に残っていることを書き留めたり、身の回りを軽く整えたりしてみましょう。",
    ids:["reflection","tidying","self_analysis","decluttering","review"],
    quietIds:["reflection","tidying","self_analysis","review","reading"],
    fallbackIds:["study","reading"]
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
    const ids=quiet&&r.quietIds?r.quietIds:r.ids;
    const fallbackIds=unique([...ids,...(r.fallbackIds??[])]);
    const support=capacity>=3?others.find(c=>c.type==="residence"&&!c.evidence.bodies.includes("moon")&&
      theme(c,"learning")&&(has(c,"review")||has(c,"explore"))&&!requiredContext(c)&&
      c.entry.hint_label!==cautionLabel&&pair.every(p=>compatibleTime(p,c))&&
      fallbackIds.some(id=>allowed(c,id,quiet))):null;
    for(const sources of support?[[...pair,support],pair]:[pair]){
      const covers=actions=>actions.length>=2&&sources.every(c=>actions.some(a=>a.evidenceIds.includes(c.id)));
      let actions=selectActions(sources,ids,index,quiet);
      // Preserve a valid source that has only study-oriented evidence. Such
      // actions are not forbidden; they are just not the default for every
      // expression of curiosity, creativity or practical experience.
      if(!covers(actions))actions=selectActions(sources,fallbackIds,index,quiet);
      if(!covers(actions))continue;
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
