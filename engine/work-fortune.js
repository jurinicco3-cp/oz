// Work-specific editorial advice. The active astronomical events and time
// boundaries are supplied by the shared schedule, never recalculated here.
import {diverseActions} from "./action-selection.js";
import {requiredContext,isLunar,lunarThemeMinimum} from "./period-advice.js";
import {blockedActionIds,quietActionIds} from "./interpretation-data.js";
import {compatibleTime} from "./fortune-candidates.js";
const positive="星の力を活かすヒント",caution="星と上手に付き合うヒント";
const ids=s=>s.split(" ");
const assert=(ok,message)=>{if(!ok)throw Error("仕事運の解釈設定: "+message);};
const nonempty=x=>typeof x==="string"&&x.trim().length>0;
// Work at night is not intrinsically inappropriate (shift workers). Allow
// quiet internal tasks and necessary handovers; never schedule a commercial
// contact, meeting, contract or decision simply because of the stars.
export const workNightIds=new Set([...quietActionIds,"task","administration","handover"]);
const cues={
  task:/作業|課題|取り組/,checking:/確認|確かめ|見直/,planning:/予定|計画|順番|手順|優先|順序/,
  documents:/書類/,materials:/資料/,administration:/事務/,break:/休憩|休め|休息/,
  reflection:/振り返|見直|思い返|整理/,self_analysis:/自分の|自分が|得意な|価値観/,
  career_planning:/働き方|キャリア/,goal_setting:/目標/,skill:/スキル|身につけ|覚えた方法|練習|試し|使い方/,
  study:/勉強|学ぶ|学び/,review:/復習|学んだ内容/,research:/調べ|情報を集/,
  ideation:/アイデア|思いつ|浮かん|発想|改善点/,planning_concept:/企画/,
  preparation:/準備|整え|要点をメモ/,process_improvement:/改善|手間|工夫|手順を見直|手順を変/,
  creation:/創作|作品/,coordination:/打ち合わせ/,meeting:/会議/,business_talk:/商談/,
  negotiation:/交渉/,discussion:/話し合|意見を聞|相手の話/,consultation:/相談/,
  collaboration:/共同作業|協力する作業/,presentation:/プレゼン/,proposal:/提案/,
  sales:/営業/,networking:/人脈/,socializing:/交流/,handover:/引き継ぎ/,report:/報告/,
  challenge:/挑戦|新しい課題/,job_change:/転職活動/,job_search:/就職活動/,interview:/面接/,
  training:/研修/,instruction:/指導|教え/,individual_meeting:/面談/,
  application:/応募/,registration:/申し込/,phone:/電話/,line:/LINE/,budget:/予算/
};
export const workHintSupportsAction=(hint,id)=>!!cues[id]?.test(hint);
function profile(row,n,label){assert(Array.isArray(row)&&row.length===n&&row.every(nonempty),label);return row;}
function makeEntry(e,focus,guidance,hint,actionIds,qg,qh,qids,label=positive){
  return {id:e.id,meaning:e.meaning,focus,guidance,hint,action_ids:ids(actionIds),quietGuidance:qg,quietHint:qh,quiet_action_ids:ids(qids),hint_label:label};
}
const hardNight={
 execution:["急ぎたい気持ちと慎重に進めたい気持ちが交錯しそうです。","勤務中は作業の順番を決め、一つずつ確認して進めてみましょう。","task checking planning"],
 organization:["気になる仕事や予定が重なりやすそうです。","必要な書類や手順を確認し、次に取り組む予定を整理してみましょう。","documents checking planning"],
 communication:["伝えたいことがまとまりにくくなるかもしれません。","報告や引き継ぎに必要な内容を整理し、資料を準備してみましょう。","preparation materials"],
 creativity:["浮かんだ考えを一つに絞りにくくなるかもしれません。","思いついたアイデアをメモに残し、企画に使えそうなものを整理してみましょう。","ideation planning_concept"],
 learning:["情報が多く、今必要なことが見えにくくなるかもしれません。","気になる知識は復習し、必要な情報だけ調べてみましょう。","review research"],
 career:["仕事への期待と現状の違いが気になるかもしれません。","今すぐ答えを出さず、自分の得意なことや働き方への希望を振り返ってみましょう。","self_analysis career_planning"],
 improvement:["仕事のやり方への違和感が気になるかもしれません。","気になる手順を確認し、改善できそうな点をメモしてみましょう。","checking process_improvement"],
 pace:["仕事の負担や疲れを感じやすいかもしれません。","勤務中でも休憩できるときは体を休め、作業の順番を見直してみましょう。","break planning"]
};
export function compileWorkEntries(configs,index){
  const d=configs.workInterpretations;
  assert(d?.schema_version===1,"形式");
  const allowed=new Set([...index.actions.values()].filter(a=>a.categories.includes("work")&&!blockedActionIds.has(a.id)).map(a=>a.id));
  function checkPlan(hint,actionIds,label,quiet=false){
    assert(Array.isArray(actionIds)&&actionIds.length&&new Set(actionIds).size===actionIds.length&&
      actionIds.every(id=>allowed.has(id)&&(!quiet||workNightIds.has(id))&&workHintSupportsAction(hint,id)),label+" 行動: "+actionIds.filter(id=>!allowed.has(id)||quiet&&!workNightIds.has(id)||!workHintSupportsAction(hint,id)).join(",")+" / "+hint);
  }
  for(const [f,row] of Object.entries(d.focus)){
    profile(row,9,f);checkPlan(row[2],ids(row[3]),f);checkPlan(row[4],ids(row[5]),f);checkPlan(row[7],ids(row[8]),f,true);
  }
  for(const [k,row] of Object.entries(d.combinations??{})){
    profile(row,7,k);assert(k.split("|").length===2&&k.split("|").every(f=>d.focus[f]),k);
    checkPlan(row[2],ids(row[3]),k);checkPlan(row[5],ids(row[6]),k,true);
  }
  const entries=new Map();
  for(const e of index.aspects.values()){
    const [focus,g,h,actions,tension]=profile(d.pairs[e.bodies.join("_")],5,e.id);
    const f=profile(d.focus[focus],9,e.id),hard=["square","opposition"].includes(e.aspect);
    const q=hard?hardNight[focus]:[f[6],f[7],f[8]];
    entries.set(e.id,makeEntry(e,focus,hard?tension:g,hard?f[4]:h,hard?f[5]:actions,...q,hard?caution:positive));
  }
  for(const e of index.states.values()){
    const {kind,body,sign,retrograde}=e.match;
    if(kind==="voc"||kind==="voc_end"){
      const end=kind==="voc_end";
      const g=end?"気持ちを切り替え、次の仕事に意識を向けやすそうです。":"新しいことを急いで始めるより、進めてきた仕事を整えやすい時間帯です。";
      const h=end?"次の作業の予定を整理し、必要な準備をしてみましょう。":"進めている作業や書類の内容を確認してみましょう。必要な業務や締め切りは普段通りに対応しましょう。";
      const a=end?"planning preparation":"task documents checking";
      entries.set(e.id,makeEntry(e,"organization",g,h,a,g,h,a,end?positive:caution));continue;
    }
    const [area,bodyFocus,review]=profile(d.bodies[body],3,e.id);
    if(kind==="ingress"||kind==="residence"){
      const [g,h,a,focus]=profile(d.signs[sign],4,e.id);
      const f=profile(d.focus[focus],9,e.id);
      entries.set(e.id,makeEntry(e,focus,area+"について、"+g,h,a,f[6],f[7],f[8]));
    }else{
      const direct=kind==="station"&&!retrograde;
      const f=profile(d.focus[bodyFocus],9,e.id);
      const g=area+"を"+(direct?"見直した経験を活かしやすい節目と考えられます。":"見直すことに意識が向きやすそうです。");
      const h=review+"を振り返り、"+(direct?"これからの予定を整理してみましょう。":"気になる点を確認してみましょう。");
      const a=direct?"reflection planning":"reflection checking";
      entries.set(e.id,makeEntry(e,bodyFocus,g,h,a,g,h,a,direct?positive:caution));
    }
  }
  for(const [id,patch] of Object.entries(d.overrides??{})){
    assert(entries.has(id)&&Object.keys(patch).every(k=>["guidance","hint","action_ids","quietGuidance","quietHint","quiet_action_ids","hint_label"].includes(k)),id+" 上書き");
    entries.set(id,{...entries.get(id),...patch});
  }
  for(const [id,e] of entries){
    assert([e.meaning,e.guidance,e.hint,e.quietGuidance,e.quietHint].every(nonempty)&&[positive,caution].includes(e.hint_label)&&e.guidance!==e.hint&&e.quietGuidance!==e.quietHint,id+" 文章");
    checkPlan(e.hint,e.action_ids,id);checkPlan(e.quietHint,e.quiet_action_ids,id,true);
  }
  assert(entries.size===index.aspects.size+index.states.size,"解釈数");
  return {entries,focus:d.focus,combinations:d.combinations??{}};
}
const score=c=>(c.type==="aspect"?12:c.type==="station"?16:c.type==="ingress"?11:c.type==="voc_end"?15:c.type==="voc"?100:0)+
  c.continuityStrength*7+(c.categoryRelevance.work??0)*4+
  (c.evidence.bodies.some(b=>["mercury","mars","saturn"].includes(b))?3:0)+(c.evidence.bodies.includes("moon")?2:0)+
  (c.evidence.houses?.some(h=>[2,6,10].includes(h.house))?2:0)-(c.background?6:0);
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
function selectActions(sources,work,index,quiet,pool){
  const map=new Map();
  for(const [i,c] of sources.entries()){
    for(const [j,id] of actionIds(work.entries.get(c.interpretationId),quiet).entries()){
      if(!pool.includes(id))continue;
      const previous=map.get(id);
      if(previous)previous.evidenceIds.push(c.id);
      else map.set(id,{...index.actions.get(id),score:3-j*.18-i*.35,evidenceIds:[c.id],conditions:quiet?["work_if_on_shift"]:[]});
    }
  }
  return diverseActions([...map.values()],4);
}
export function buildWorkFortune(fortune,block,index,work){
  const {primary,sorted,all}=sourcesFor(fortune,block),quiet=fortune.quiet,a=work.entries.get(primary.interpretationId);
  let sources=[primary],guidance=quiet?a.quietGuidance:a.guidance,hint=quiet?a.quietHint:a.hint,
    actions=selectActions(sources,work,index,quiet,actionIds(a,quiet)),meaning=a.meaning,ruleId="work:single";
  if(!requiredContext(primary)&&primary.type==="aspect"){
    for(const c of sorted){
      if(c===primary||c.background||c.type!=="aspect"||c.continuityStrength<.55||
        !compatibleTime(primary,c)||score(c)<score(primary)-8||isLunar(primary)===isLunar(c))continue;
      const b=work.entries.get(c.interpretationId);
      if(a.hint_label!==positive||b.hint_label!==positive)continue;
      const same=a.focus===b.focus, key=[a.focus,b.focus].sort().join("|");
      const f=same?work.focus[a.focus]:work.combinations[key];
      if(!f)continue;
      const [subject,g,h,dayIds]=f, q=same?[f[6],f[7],f[8]]:[f[4],f[5],f[6]];
      const chosen=[primary,c],planIds=ids(quiet?q[2]:dayIds);
      const fit=selectActions(chosen,work,index,quiet,planIds);
      if(!chosen.every(x=>fit.some(t=>t.evidenceIds.includes(x.id))))continue;
      sources=chosen;guidance=quiet?q[0]:g;hint=quiet?q[1]:h;actions=fit;
      meaning=a.meaning+b.meaning+"二つの影響を、"+subject+"に活かせそうです。";
      ruleId="work:combined:"+key;break;
    }
    // Ongoing retrogrades only add context if the same planet is involved
    // and already supported review actions match the visible hint.
    if(sources.length===1&&a.hint_label===caution){
      const retro=all.find(c=>c.type==="retrograde"&&["mercury","mars","saturn"].includes(c.evidence.bodies[0])&&
        primary.evidence.bodies.includes(c.evidence.bodies[0])&&compatibleTime(primary,c));
      if(retro){
        const chosen=[primary,retro],fit=selectActions(chosen,work,index,quiet,actionIds(a,quiet));
        if(chosen.every(x=>fit.some(t=>t.evidenceIds.includes(x.id)))){
          sources=chosen;actions=fit;meaning+=work.entries.get(retro.interpretationId).meaning;ruleId="work:combined:review";
        }
      }
    }
  }
  const linked=fortune.allInfluences.filter(c=>c.type==="voc_end"&&sources.some(s=>c.linkedTo===s.id));
  meaning+=linked.map(c=>work.entries.get(c.interpretationId).meaning).join("");
  return {signIndex:fortune.signIndex,startTime:fortune.startTime,endTime:fortune.endTime,quiet,category:"work",allInfluences:fortune.allInfluences,
    periodAdvice:{anchorId:primary.id,influenceIds:[...sources,...linked].map(c=>c.id),stars:[...sources,...linked].map(c=>c.title),meaning,guidance,hint,hint_label:a.hint_label,actions,ruleId}};
}
