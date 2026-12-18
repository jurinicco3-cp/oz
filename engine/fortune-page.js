import {loadConfigs} from "./config-loader.js";
import {buildJsonSchedule} from "./json-schedule-engine.js";
import {selectPresentedFortune,presentationFortunes} from "./timetable-fortune.js";

const signs=[
  ["aries","♈","おひつじ座"],["taurus","♉","おうし座"],["gemini","♊","ふたご座"],
  ["cancer","♋","かに座"],["leo","♌","しし座"],["virgo","♍","おとめ座"],
  ["libra","♎","てんびん座"],["scorpio","♏","さそり座"],["sagittarius","♐","いて座"],
  ["capricorn","♑","やぎ座"],["aquarius","♒","みずがめ座"],["pisces","♓","うお座"]
];
export function localDay(now=new Date()){
  const start=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const end=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
  return {start,end,key:start.toISOString()};
}
const pad=n=>String(n).padStart(2,"0");
function clock(iso,seconds=false){
  const d=new Date(iso);
  return pad(d.getHours())+":"+pad(d.getMinutes())+(seconds?":"+pad(d.getSeconds()):"");
}
export function formatRange(fortune,dayEnd){
  const endIsMidnight=+new Date(fortune.endTime)===+new Date(dayEnd)&&new Date(dayEnd).getHours()===0&&new Date(dayEnd).getMinutes()===0;
  let a=clock(fortune.startTime),b=endIsMidnight?"24:00":clock(fortune.endTime);
  if(a===b){a=clock(fortune.startTime,true);b=clock(fortune.endTime,true);}
  if(a===b){a+="."+String(new Date(fortune.startTime).getMilliseconds()).padStart(3,"0");b+="."+String(new Date(fortune.endTime).getMilliseconds()).padStart(3,"0");}
  return a+"〜"+b;
}
const node=(tag,cls,text)=>{
  const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;
};
export function renderFortune(fortune,dayEnd){
  const card=node("article","fortune-card");
  card.dataset.startTime=fortune.startTime;card.dataset.endTime=fortune.endTime;card.dataset.sign=String(fortune.signIndex);
  card.append(node("h3","fortune-time",formatRange(fortune,dayEnd)));
  const advice=fortune.periodAdvice;
  const section=node("div","fortune-group");
  section.append(node("h4","fortune-label","星の動き"),
    node("h4","star-title",advice.stars.join("・")),node("p","star-meaning",advice.meaning),
    node("h4","fortune-label","この時間の過ごし方"),node("p","fortune-guidance",advice.guidance),
    node("h4","fortune-label",advice.hint_label),node("p","fortune-hint",advice.hint),
    node("h4","fortune-label","おすすめの行動"));
  const tags=node("ul","action-list");
  for(const action of advice.actions)tags.append(node("li","action-tag",action.label));
  section.append(tags);card.append(section);
  return card;
}
export function startFortunePage(){
  const ephemeris=globalThis.EphemerisStore.create();
  const grid=document.getElementById("signGrid"),selected=document.getElementById("selectedSign");
  const title=document.getElementById("selectedSignTitle"),current=document.getElementById("currentTimeFortune"),timetable=document.getElementById("timeSchedule"),date=document.getElementById("today");
  let chosen=null,schedule=null,dayKey=null,loadToken=0,configPromise=null,pending=false,error=false,currentKey=null;
  function status(container,message,retry=false){
    container.replaceChildren(node("p","status",message));
    if(retry){
      const button=node("button","retry-button","再読み込み");button.type="button";button.addEventListener("click",()=>refresh(true));container.append(button);
    }
  }
  function updateDayLabel(now){date.textContent=new Intl.DateTimeFormat("ja-JP",{year:"numeric",month:"long",day:"numeric",weekday:"long"}).format(now);}
  function updateCurrent(now){
    const fortune=selectPresentedFortune(schedule,chosen,now);
    if(!fortune){currentKey=null;status(current,"現在の時間帯の運勢を確認できません。");return;}
    const key=chosen+"|"+fortune.startTime;
    if(currentKey!==key){current.replaceChildren(renderFortune(fortune,schedule.endTime));currentKey=key;}
  }
  function render(now){
    if(!schedule||chosen===null)return;
    timetable.replaceChildren(...presentationFortunes(schedule,chosen).map(f=>renderFortune(f,schedule.endTime)));
    currentKey=null;updateCurrent(now);
  }
  async function refresh(force=false){
    const now=new Date(),day=localDay(now);updateDayLabel(now);
    if(chosen===null)return;
    if(!force&&dayKey===day.key&&(schedule||pending||error)){
      if(schedule)updateCurrent(now);
      return;
    }
    const token=++loadToken;
    dayKey=day.key;pending=true;error=false;schedule=null;currentKey=null;
    status(current,"運勢を読み込んでいます…");status(timetable,"時間割を読み込んでいます…");
    try{
      if(!configPromise)configPromise=loadConfigs("./config/").catch(e=>{configPromise=null;throw e;});
      const configs=await configPromise;
      const result=await buildJsonSchedule(ephemeris,day.start,day.end,configs);
      if(token!==loadToken)return;
      const latest=new Date();
      if(localDay(latest).key!==dayKey){pending=false;return refresh(true);}
      schedule=result;pending=false;render(latest);
    }catch(e){
      if(token!==loadToken)return;
      pending=false;error=true;schedule=null;currentKey=null;
      status(current,"運勢を読み込めませんでした。対象期間や通信状況をご確認ください。",true);
      status(timetable,"時間割を表示できません。");
      console.error(e);
    }
  }
  const buttons=signs.map((sign,i)=>{
    const button=node("button","sign-button");button.type="button";button.setAttribute("aria-pressed","false");
    button.append(node("span","symbol",sign[1]),document.createTextNode(sign[2]));
    button.addEventListener("click",()=>choose(i));grid.append(button);return button;
  });
  function choose(i){
    chosen=i;selected.hidden=false;title.textContent=signs[i][1]+" "+signs[i][2];
    buttons.forEach((b,k)=>{b.classList.toggle("selected",k===i);b.setAttribute("aria-pressed",String(k===i));});
    const now=new Date();
    if(schedule&&localDay(now).key===dayKey)render(now);
    else refresh(error);
  }
  const initial=signs.findIndex(s=>s[0]===new URLSearchParams(location.search).get("sign"));
  if(initial>=0)choose(initial);else updateDayLabel(new Date());
  setInterval(()=>refresh(),1000);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh();});
  addEventListener("pageshow",()=>refresh());
  addEventListener("focus",()=>refresh());
}
if(typeof document!=="undefined")startFortunePage();

