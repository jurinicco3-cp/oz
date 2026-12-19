// Money-specific editorial advice. The active astronomical events and time
// boundaries are supplied by the shared schedule, never recalculated here.
import {diverseActions} from "./action-selection.js";
import {requiredContext,isLunar,lunarThemeMinimum} from "./period-advice.js";
import {blockedActionIds} from "./interpretation-data.js";
import {compatibleTime} from "./fortune-candidates.js";
const positive="星の力を活かすヒント",caution="星と上手に付き合うヒント";
const ids=s=>s.split(" ");
const assert=(ok,message)=>{if(!ok)throw Error("金運の解釈設定: "+message);};
const nonempty=x=>typeof x==="string"&&x.trim().length>0;
// Recommendations concern review, preparation and learning and ordinary enjoyment, not financial transactions.
const moneySafeIds=new Set("study research decluttering reflection planning preparation documents checking saving asset_management household_finance household_ledger budget cashflow_review fixed_cost_review price_comparison insurance_review financial_planning sale_review cancellation_review payment_review repayment_review investment_learning shopping gift consultation hobby dining_out leisure".split(" "));
export const moneyNightIds=new Set([...moneySafeIds].filter(id=>!["shopping","gift","consultation","hobby","dining_out","leisure"].includes(id)));
const enjoymentIds=new Set(["hobby","dining_out","leisure"]);
const enjoymentBudget=/楽しみに使える予算があれば|使える予算の範囲で|無理のない予算で/;
const cues={
 hobby:/趣味/,dining_out:/外食/,leisure:/レジャー/,
 study:/勉強|学ん|学ぶ|学び|知識/,research:/調べ|情報収集|情報を集/,
 decluttering:/持ち物|使っていない物|使わなくなった物/,reflection:/振り返|見直|必要性|必要な物|整理/,
 planning:/予定|計画|整理|優先/,preparation:/準備|整え/,documents:/書類|請求書/,
 checking:/確認|確かめ|見直|比べ/,saving:/貯金/,
 asset_management:/預貯金|保有資産|資産状況|資産の状況/,
 household_finance:/家計管理/,household_ledger:/家計簿/,budget:/予算|必要な費用|必要な金額/,
 cashflow_review:/収支|収入と支出|支出と収入|支出の記録|支出とそうでない支出|実際の出費|支出と収入/,
 fixed_cost_review:/固定費|継続して支払|継続している費用/,
 price_comparison:/価格|費用を比べ|費用を比較|相場|条件を比べ|条件を比較|費用や条件を比較/,
 insurance_review:/保険/,financial_planning:/資金計画|必要な資金|貯金の計画|必要な費用の計画|費用の計画/,
 sale_review:/売却を検討/,cancellation_review:/解約を検討/,
 payment_review:/支払い.*予定|支払いと返済/,repayment_review:/返済.*予定|支払いと返済の予定/,
 investment_learning:/資産運用.*勉強/,shopping:/買い物の予定があれ|買い物の予定があるなら/,
 gift:/贈り物を選ぶ予定があるなら|贈り物を選ぶ予定があれ/,consultation:/相談して/
};
export const moneyHintSupportsAction=(hint,id)=>!!cues[id]?.test(hint)&&(!enjoymentIds.has(id)||enjoymentBudget.test(hint));
function profile(row,n,label){assert(Array.isArray(row)&&row.length===n&&row.every(nonempty),label);return row;}
function makeEntry(e,focus,guidance,hint,actionIds,qh,qids,label=positive){
  return {id:e.id,meaning:e.meaning,focus,guidance,hint,action_ids:ids(actionIds),quietHint:qh,quiet_action_ids:ids(qids),hint_label:label};
}
export function compileMoneyEntries(configs,index){
  const d=configs.moneyInterpretations;
  assert(d?.schema_version===1,"形式");
  const allowed=new Set([...index.actions.values()].filter(a=>a.categories.includes("money")&&moneySafeIds.has(a.id)&&!blockedActionIds.has(a.id)).map(a=>a.id));
  function checkPlan(hint,actionIds,label,quiet=false){
    assert(Array.isArray(actionIds)&&actionIds.length&&new Set(actionIds).size===actionIds.length&&
      actionIds.every(id=>allowed.has(id)&&(!quiet||moneyNightIds.has(id))&&moneyHintSupportsAction(hint,id)),label+" 行動: "+actionIds.filter(id=>!allowed.has(id)||quiet&&!moneyNightIds.has(id)||!moneyHintSupportsAction(hint,id)).join(",")+" / "+hint);
  }
  for(const [f,row] of Object.entries(d.focus)){
    profile(row,8,f);checkPlan(row[2],ids(row[3]),f);checkPlan(row[4],ids(row[5]),f);checkPlan(row[6],ids(row[7]),f,true);
  }
  for(const [k,row] of Object.entries(d.combinations??{})){
    profile(row,6,k);assert(k.split("|").length===2&&k.split("|").every(f=>d.focus[f]),k);
    checkPlan(row[2],ids(row[3]),k);checkPlan(row[4],ids(row[5]),k,true);
  }
  const sharedPairs=new Set(d.shared_hint_pairs??[]);
  assert(Array.isArray(d.shared_hint_pairs)&&sharedPairs.size===d.shared_hint_pairs.length,"昼夜共通のペア設定");
  for(const key of sharedPairs){
    const row=profile(d.pairs[key],5,key);
    checkPlan(row[2],ids(row[3]),key+" 昼夜共通",true);
  }
  const entries=new Map();
  for(const e of index.aspects.values()){
    const [focus,g,h,actions,tension]=profile(d.pairs[e.bodies.join("_")],5,e.id);
    const f=profile(d.focus[focus],8,e.id),hard=["square","opposition"].includes(e.aspect);
    const q=hard&&ids(f[5]).every(id=>moneyNightIds.has(id))?[f[4],f[5]]:
      !hard&&sharedPairs.has(e.bodies.join("_"))?[h,actions]:[f[6],f[7]];
    entries.set(e.id,makeEntry(e,focus,hard?tension:g,hard?f[4]:h,hard?f[5]:actions,...q,hard?caution:positive));
  }
  for(const e of index.states.values()){
    const {kind,body,sign,retrograde}=e.match;
    if(kind==="voc"||kind==="voc_end"){
      const end=kind==="voc_end";
      const g=end?"気持ちを切り替え、予定していたお金の用件に向き合いやすそうです。":"お金の用件や記録を落ち着いて確認することに意識が向きそうです。";
      const h=end?"支払い予定や必要な費用を確認して、準備を整えてみましょう。":"明細や家計簿を確認し、必要な支払いや返済は期限通りに対応しましょう。";
      const a=end?"payment_review preparation":"household_ledger checking";
      entries.set(e.id,makeEntry(e,"records",g,h,a,h,a,end?positive:caution));continue;
    }
    const [area,bodyFocus,review]=profile(d.bodies[body],3,e.id);
    if(kind==="ingress"||kind==="residence"){
      const [g,h,a,focus]=profile(d.signs[sign],4,e.id);
      const f=profile(d.focus[focus],8,e.id);
      entries.set(e.id,makeEntry(e,focus,area+"について、"+g,h,a,f[6],f[7]));
    }else{
      const direct=kind==="station"&&!retrograde;
      const f=profile(d.focus[bodyFocus],8,e.id);
      const g=area+"を"+(direct?"見直した経験を活かしやすい節目と考えられます。":"見直すことに意識が向きやすそうです。");
      const h=review+"を振り返り、"+(direct?"これからの予定を整理してみましょう。":"気になる点を確認してみましょう。");
      const a=direct?"reflection planning":"reflection checking";
      entries.set(e.id,makeEntry(e,bodyFocus,g,h,a,h,a,direct?positive:caution));
    }
  }
  for(const [id,patch] of Object.entries(d.overrides??{})){
    assert(entries.has(id)&&Object.keys(patch).every(k=>["guidance","hint","action_ids","quietHint","quiet_action_ids","hint_label"].includes(k)),id+" 上書き");
    entries.set(id,{...entries.get(id),...patch});
  }
  for(const [id,e] of entries){
    assert([e.meaning,e.guidance,e.hint,e.quietHint].every(nonempty)&&[positive,caution].includes(e.hint_label)&&e.guidance!==e.hint&&e.guidance!==e.quietHint,id+" 文章");
    checkPlan(e.hint,e.action_ids,id);checkPlan(e.quietHint,e.quiet_action_ids,id,true);
  }
  assert(entries.size===index.aspects.size+index.states.size,"解釈数");
  return {entries,focus:d.focus,combinations:d.combinations??{}};
}
const score=c=>(c.type==="aspect"?12:c.type==="station"?16:c.type==="ingress"?11:c.type==="voc_end"?15:c.type==="voc"?100:0)+
  c.continuityStrength*7+(c.categoryRelevance.money??0)*4+
  (c.evidence.bodies.some(b=>["mercury","venus","jupiter","saturn"].includes(b))?3:0)+(c.evidence.bodies.includes("moon")?2:0)+
  (c.evidence.houses?.some(h=>[2,8].includes(h.house))?2:0)-(c.background?6:0);
const sort=(a,b)=>score(b)-score(a)||a.interpretationId.localeCompare(b.interpretationId);
function sourcesFor(fortune,block){
  const all=fortune.allInfluences.filter(c=>!c.linkedTo);
  const sorted=all.filter(c=>!c.background||c.type==="residence"&&c.evidence.bodies[0]==="moon").sort(sort);
  const voc=sorted.find(c=>c.type==="voc");
  const important=sorted.find(c=>requiredContext(c)&&(c.type==="station"||c.type==="voc_end"||
    c.evidence.bodies.some(b=>["sun","moon","mercury","venus","mars","jupiter","saturn"].includes(b))));
  const lunar=sorted.find(c=>isLunar(c)&&c.continuityStrength>=lunarThemeMinimum&&
    c.evidence.bodies.join(":")+":"+c.evidence.aspectType===block.lunarThemeKey);
  const primary=voc??important??(lunar&&score(lunar)>=score(sorted[0])-6?lunar:sorted[0]);
  assert(primary,"時間帯候補");return {primary,sorted,all};
}
const actionIds=(e,quiet)=>quiet?e.quiet_action_ids:e.action_ids;
function selectActions(sources,money,index,quiet,pool){
  const map=new Map();
  for(const [i,c] of sources.entries()){
    for(const [j,id] of actionIds(money.entries.get(c.interpretationId),quiet).entries()){
      if(!pool.includes(id))continue;
      const previous=map.get(id);
      if(previous)previous.evidenceIds.push(c.id);
      else map.set(id,{...index.actions.get(id),score:3-j*.18-i*.35,evidenceIds:[c.id],conditions:[]});
    }
  }
  return diverseActions([...map.values()],4);
}
export function buildMoneyFortune(fortune,block,index,money){
  const {primary,sorted,all}=sourcesFor(fortune,block),quiet=fortune.quiet,a=money.entries.get(primary.interpretationId);
  let sources=[primary],guidance=a.guidance,hint=quiet?a.quietHint:a.hint,
    actions=selectActions(sources,money,index,quiet,actionIds(a,quiet)),meaning=a.meaning,ruleId="money:single";
  if(!requiredContext(primary)&&primary.type==="aspect"){
    for(const c of sorted){
      if(c===primary||c.background||c.type!=="aspect"||c.continuityStrength<.55||
        !compatibleTime(primary,c)||score(c)<score(primary)-8||isLunar(primary)===isLunar(c))continue;
      const b=money.entries.get(c.interpretationId);
      if(a.hint_label!==positive||b.hint_label!==positive)continue;
      const same=a.focus===b.focus, key=[a.focus,b.focus].sort().join("|");
      const f=same?money.focus[a.focus]:money.combinations[key];
      if(!f)continue;
      const [subject,g,h,dayIds]=f, q=same?[f[6],f[7]]:[f[4],f[5]];
      const chosen=[primary,c],dayFit=selectActions(chosen,money,index,false,ids(dayIds)),
        nightFit=selectActions(chosen,money,index,true,ids(q[1]));
      const covers=fit=>chosen.every(x=>fit.some(t=>t.evidenceIds.includes(x.id)));
      if(!covers(dayFit)||!covers(nightFit))continue;
      sources=chosen;guidance=g;hint=quiet?q[0]:h;actions=quiet?nightFit:dayFit;
      meaning=a.meaning+b.meaning+"二つの影響を、"+subject+"に活かせそうです。";
      ruleId="money:combined:"+key;break;
    }
    // Ongoing retrogrades only add context if the same planet is involved
    // and already supported review actions match the visible hint.
    if(sources.length===1&&a.hint_label===caution){
      const retro=all.find(c=>c.type==="retrograde"&&["mercury","venus","jupiter","saturn"].includes(c.evidence.bodies[0])&&
        primary.evidence.bodies.includes(c.evidence.bodies[0])&&compatibleTime(primary,c));
      if(retro){
        const chosen=[primary,retro],dayFit=selectActions(chosen,money,index,false,actionIds(a,false)),
          nightFit=selectActions(chosen,money,index,true,actionIds(a,true));
        const covers=fit=>chosen.every(x=>fit.some(t=>t.evidenceIds.includes(x.id)));
        if(covers(dayFit)&&covers(nightFit)){
          sources=chosen;actions=quiet?nightFit:dayFit;meaning+=money.entries.get(retro.interpretationId).meaning;ruleId="money:combined:review";
        }
      }
    }
  }
  const linked=fortune.allInfluences.filter(c=>c.type==="voc_end"&&sources.some(s=>c.linkedTo===s.id));
  meaning+=linked.map(c=>money.entries.get(c.interpretationId).meaning).join("");
  return {signIndex:fortune.signIndex,startTime:fortune.startTime,endTime:fortune.endTime,quiet,category:"money",allInfluences:fortune.allInfluences,
    periodAdvice:{anchorId:primary.id,influenceIds:[...sources,...linked].map(c=>c.id),stars:[...sources,...linked].map(c=>c.title),meaning,guidance,hint,hint_label:a.hint_label,actions,ruleId}};
}
