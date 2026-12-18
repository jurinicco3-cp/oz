import {calculateHouse} from "./house-calculator.js";

const ms = x => +new Date(x);
const unique = xs => [...new Set(xs)];
const intersection = (a, b) => a.filter(x => b.includes(x));
const clamp = n => Math.max(0, Math.min(1, n));
const wrap = n => ((n + 180) % 360 + 360) % 360 - 180;
// Life-domain suitability is explicit, separate from astronomical importance.
// These are provisional editorial mappings, not predictions or good/bad scores.
export const topics = {
  identity: {scene:"自分の予定や目標", actions:"self_analysis reflection planning goal_setting preparation challenge self_expression", categories:["overall","work"]},
  resources: {scene:"家計や持ち物", actions:"household_finance household_ledger budget cashflow_review price_comparison checking tidying reflection", categories:["money","overall"]},
  communication: {scene:"情報の整理や人とのやり取り", actions:"research materials documents checking line discussion self_expression consultation socializing", categories:["overall","work","love"]},
  learning: {scene:"勉強や知識の整理", actions:"study review reading research skill training checking planning", categories:["overall","work"]},
  daily_life: {scene:"身の回りの生活や日々の作業", actions:"housework cleaning cooking tidying redecorating checking task planning process_improvement preparation", categories:["overall","work"]},
  wellbeing: {scene:"自分のペースや休憩", actions:"break self_care relaxation stretch hobby reflection reading", categories:["overall"]},
  emotion: {scene:"気持ちや自分の過ごし方", actions:"reflection self_analysis relaxation self_care hobby reading creation", categories:["overall","love"]},
  creativity: {scene:"趣味や創作", actions:"hobby creation ideation self_expression planning_concept preparation skill", categories:["overall","work"]},
  relationships: {scene:"身近な人との関わり", actions:"socializing date line affection approach consultation discussion coordination collaboration reflection", categories:["love","overall","work"]},
  career: {scene:"仕事や日々の取り組み", actions:"task materials documents administration checking planning preparation process_improvement coordination training skill career_planning collaboration review", categories:["work"]},
  responsibility: {scene:"役割や続けている取り組み", actions:"planning checking task preparation review process_improvement reflection documents coordination", categories:["work","overall"]},
  change: {scene:"今の方法や仕組み", actions:"ideation research process_improvement skill checking planning reflection preparation tidying", categories:["work","overall"]}
};
for(const topic of Object.values(topics)) topic.actions = topic.actions.split(" ");
const houseTopics = [
  ["identity"], ["resources"], ["communication","learning"], ["daily_life","emotion","wellbeing","relationships"],
  ["creativity","relationships"], ["career","daily_life","responsibility","wellbeing"], ["relationships","communication"],
  ["resources","relationships","change"], ["learning"], ["career","responsibility"], ["relationships","change"],
  ["emotion","wellbeing"]
];

function assertInterval(block) {
  const a=ms(block.startTime), b=ms(block.endTime), t=ms(block.midpoint);
  if(!Number.isFinite(a)||!Number.isFinite(b)||!Number.isFinite(t)||b<=a||t<a||t>=b) throw Error("時間帯の範囲が不正です");
  return {a,b,t};
}
function inBlock(e,a,b) { const t=ms(e.exactTime??e.utc); return t>=a && t<b; }
function overlap(a,b,c,d) { return Math.min(b,d)>Math.max(a,c); }

export function buildCandidates(block, configs, index) {
  const {a,b,t}=assertInterval(block);
  const items=[], positions=block.positions?.planets;
  if(!positions||!Array.isArray(block.events)||!Array.isArray(block.activeInfluences)||!block.retrograde||typeof block.vocActive!=="boolean") throw Error("天体状態が不足しています");
  const names=body=>index.planets.get(body)?.name;
  const ids=[...index.planets.keys()];
  for(const body of ids) if(!positions[body]||!Number.isInteger(positions[body].sign_index)||positions[body].sign_index<0||positions[body].sign_index>11) throw Error("天体の位置が不足しています: "+body);
  const observed={startTime:block.startTime,endTime:block.endTime,scope:"observed_block"};
  function add(entry, type, title, bodies, evidence, opts={}) {
    if(!entry) throw Error("実際の天体状態に対応する解釈がありません: "+title);
    const id=entry.id+"@"+(evidence.event?.exactTime??evidence.event?.utc??evidence.interval?.startTime??block.startTime);
    if(items.some(x=>x.id===id)) throw Error("運勢候補の重複: "+id);
    const candidate={id,interpretationId:entry.id,type,title,bodies,entry,priority:opts.priority??0,
      strength:opts.strength??1,continuityStrength:opts.continuityStrength??opts.strength??1,background:opts.background??false,point:opts.point??false,
      mandatory:opts.mandatory??false, linkedTo:null,evidence:{type,bodies,...evidence}};
    items.push(candidate);return candidate;
  }
  const events=block.events.filter(e=>inBlock(e,a,b));
  if(events.length!==block.events.length) throw Error("時間帯外のイベント");
  const changeByBody=new Map(),stationByBody=new Map();
  const exactEvents=events.filter(e=>e.type==="aspect");
  const ruleByAngle=new Map([...index.aspectRules.values()].map(r=>[r.angle,r]));
  function eventCopy(e) {return {...e,exactTime:e.exactTime??e.utc};}
  for(const e of events){
    let entry,title,bodies=[e.body??"moon"],type=e.type;
    if(type==="station"){
      entry=index.states.get("station:"+e.body+":"+(e.retrograde?"retrograde":"direct"));
      if(typeof e.retrograde!=="boolean")throw Error("留の状態が不正");
      title=names(e.body)+(e.retrograde?"の逆行開始":"の順行開始");
    }else if(type==="ingress"){
      const sign=configs.signs.signs[e.to_sign];
      entry=index.states.get("ingress:"+e.body+":"+sign?.id);
      title=names(e.body)+"の"+sign?.name+"入り";
    }else if(type==="voc_end"){
      title="月のボイドタイム終了";entry=index.states.get("voc_end");
    }else continue;
    const c=add(entry,type,title,bodies,{event:eventCopy(e)},{priority:e.priority??(type==="station"?3:2),point:true,mandatory:true});
    if(type==="station")stationByBody.set(e.body,c);
    if(type==="ingress")changeByBody.set(e.body,c);
  }
  // A VOC ending simultaneously with the Moon's ingress is one transition for
  // ranking; both exact events are retained in the selected root's evidence.
  for(const c of items.filter(x=>x.type==="voc_end")){
    const ingress=changeByBody.get("moon");
    if(ingress&&ms(ingress.evidence.event.exactTime)===ms(c.evidence.event.exactTime)){
      c.linkedTo=ingress.id;
      ingress.evidence.relatedEvents=[c.evidence.event];
    }
  }
  if(block.vocActive){
    const v=block.activeVoc;
    if(!v||!(ms(v.start_utc)<=t&&t<ms(v.end_utc))) throw Error("VOC有効期間が不足しています");
    const starts=events.filter(e=>e.type==="voc_start").map(eventCopy);
    add(index.states.get("voc"),"voc","月のボイドタイム",["moon"],{interval:{startTime:v.start_utc,endTime:v.end_utc,scope:"exact"},events:starts},{priority:2,mandatory:true});
  }
  const matched=new Set();
  for(const w of block.activeInfluences){
    if(!(ms(w.startTime)<=t&&t<ms(w.endTime))||!overlap(a,b,ms(w.startTime),ms(w.endTime)))throw Error("時間帯外のオーブ区間");
    const rule=index.aspectRules.get(w.aspectType);
    if(!rule)throw Error("未登録アスペクト "+w.aspectType);
    const id=index.aspectId(w.bodies,w.aspectType),entry=index.aspects.get(id);
    const exact=exactEvents.filter(e=>ruleByAngle.get(e.angle)?.id===w.aspectType&&index.aspectId(e.bodies,w.aspectType)===id);
    exact.forEach(e=>matched.add(e));
    const [x,y]=w.bodies;
    const actual=block.aspects?.find(z=>z.aspectType===w.aspectType&&index.aspectId([z.planetA,z.planetB],z.aspectType)===id);
    const orb=Math.abs(Math.abs(wrap(positions[x].longitude-positions[y].longitude))-rule.angle);
    if(!Number.isFinite(orb))throw Error("オーブが不正");
    const motion=actual?(actual.applying?"applying":"separating"):"unknown";
    const policy=configs.scoringRules.event_influence;
    const decay=policy?.use_orb_decay===false?1:clamp(1-orb/rule.default_orb_degrees);
    const multiplier=policy?.use_applying_separating===false||motion==="unknown"?1:
      motion==="applying"?(policy?.applying_multiplier??1):(policy?.separating_multiplier??1);
    const strength=exact.length?1:clamp(decay*multiplier);
    add(entry,"aspect",w.bodies.map(names).join("と")+"の"+rule.name,w.bodies,{
      interval:{startTime:w.startTime,endTime:w.endTime,scope:"orb_window",clippedStart:w.clippedStart,clippedEnd:w.clippedEnd,precision:w.precision},
      aspectType:w.aspectType,orb,motion,exactEvents:exact.map(eventCopy)
    },{priority:w.priority??1,strength,continuityStrength:decay,background:!exact.length&&w.bodies.every(body=>["jupiter","saturn","uranus","neptune","pluto"].includes(body)),mandatory:exact.length>0});
  }
  // Exact events remain evidence even if an interpolated orb interval is absent.
  // No artificial duration is assigned to such an event.
  for(const e of exactEvents)if(!matched.has(e)){
    const rule=ruleByAngle.get(e.angle);
    if(!rule)throw Error("未登録成立角度: "+e.angle);
    const entry=index.aspects.get(index.aspectId(e.bodies,rule.id));
    add(entry,"aspect",e.bodies.map(names).join("と")+"の"+rule.name,e.bodies,{event:eventCopy(e),aspectType:rule.id,orb:0,motion:"exact",exactEvents:[eventCopy(e)]},{priority:e.priority??1,point:true,mandatory:true});
  }
  for(const body of ids){
    const sign=configs.signs.signs[positions[body].sign_index],entry=index.states.get("residence:"+body+":"+sign.id);
    const c=add(entry,"residence",names(body)+"の"+sign.name+"滞在",[body],{interval:observed,sign:sign.id},{background:true});
    const ingress=changeByBody.get(body);
    if(ingress){c.linkedTo=ingress.id;ingress.evidence.relatedStateIds=[...(ingress.evidence.relatedStateIds??[]),c.id];}
    if(body==="sun"||body==="moon") continue;
    if(typeof block.retrograde[body]!=="boolean")throw Error("逆行状態が不足しています: "+body);
    if(block.retrograde[body]){
      const r=add(index.states.get("retrograde:"+body),"retrograde",names(body)+"の逆行中",[body],{interval:observed,retrograde:true},{background:true});
      const station=stationByBody.get(body);
      if(station){r.linkedTo=station.id;station.evidence.relatedStateIds=[...(station.evidence.relatedStateIds??[]),r.id];}
    }
  }
  return items;
}

export function personalizeCandidates(items,block,configs,index,signIndex){
  const rules=configs.scoringRules;
  return items.map(item=>{
    const houses=item.bodies.map(body=>({body,house:calculateHouse(signIndex,block.positions.planets[body].sign_index)}));
    const matchedTopics=unique(houses.flatMap(h=>houseTopics[h.house-1])).filter(k=>{
      const topic=topics[k];
      return item.entry.theme_ids.includes(k)&&item.entry.action_ids.some(a=>topic.actions.includes(a));
    });
    const categories=Object.fromEntries(["overall","love","money","work"].map(category=>{
      const weighted=houses.reduce((sum,h)=>{
        const compatible=houseTopics[h.house-1].some(k=>topics[k].categories.includes(category)&&item.entry.theme_ids.includes(k));
        return sum+(rules.planet_weights[h.body]??0)*(rules.house_weights[h.house]??0)*(rules.category_weights[category]?.[h.body]??0)*(compatible?1:0.5);
      },0);
      return [category,weighted/houses.length];
    }));
    const domainRelevance=Math.max(...Object.values(categories))+0.4*matchedTopics.length;
    // All terms are nonnegative, relative editorial preference only.
    const importance=item.type==="station"?5:item.type==="ingress"||item.type==="voc_end"?4:item.type==="voc"?4:
      item.type==="aspect"?(item.mandatory?3:2):item.type==="residence"&&item.bodies[0]==="moon"?0.5:0.2;
    const rank=importance*10+item.priority+item.strength*5+domainRelevance*3;
    // Use continuous orb distance for the choice of the period's theme.
    // Exact occurrence and applying/separating are still preserved in strength
    // and evidence, but must not instantly swap a continuing theme.
    const continuityRank=rank+(item.continuityStrength-item.strength)*5-
      (item.type==="aspect"&&item.mandatory&&item.evidence.interval?10:0);
    return {...item,houses,topics:matchedTopics,categoryRelevance:categories,rank,continuityRank,
      evidence:{...item.evidence,houses},theme_ids:item.entry.theme_ids,direction_ids:item.entry.direction_ids};
  }).sort((x,y)=>y.rank-x.rank||(x.id<y.id?-1:x.id>y.id?1:0));
}

export function compatibleTime(a,b){
  const x=a.evidence,y=b.evidence;
  if(x.event&&y.event)return ms(x.event.exactTime)===ms(y.event.exactTime);
  if(x.event&&y.interval)return ms(y.interval.startTime)<=ms(x.event.exactTime)&&ms(x.event.exactTime)<ms(y.interval.endTime);
  if(y.event&&x.interval)return ms(x.interval.startTime)<=ms(y.event.exactTime)&&ms(y.event.exactTime)<ms(x.interval.endTime);
  return x.interval&&y.interval&&overlap(ms(x.interval.startTime),ms(x.interval.endTime),ms(y.interval.startTime),ms(y.interval.endTime));
}

