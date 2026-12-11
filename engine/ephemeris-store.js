(function(global){
"use strict";
const bodies=["sun","moon","mercury","venus","mars","jupiter","saturn","uranus","neptune","pluto"];
const signs=["aries","taurus","gemini","cancer","leo","virgo","libra","scorpio","sagittarius","capricorn","aquarius","pisces"];
const H=3600000, hash="c1c7feeab882263fc493a9d5a5b2ddd71b54826cdf65d8d17a76126b260a49f2";
const norm=x=>((x%360)+360)%360;
function time(x){if(!(x instanceof Date)&&typeof x!=="string"&&typeof x!=="number")throw Error("Invalid date");const t=new Date(x).getTime();if(!Number.isFinite(t))throw Error("Invalid date");return t;}
function yearStart(y){return Date.UTC(y,0,1);}
function create(base="./data/ephemeris/",fetcher=global.fetch.bind(global)){
 const cache=new Map(),pending=new Map();
 async function loadYear(y){
  if(cache.has(y))return cache.get(y);
  if(pending.has(y))return pending.get(y);
  if(![2026,2027].includes(y))throw Error("天文データの対象期間外です");
  const task=(async()=>{
   const root=new URL(String(y)+"/",new URL(base,global.location.href));
   async function read(name,digest){
    const res=await fetcher(new URL(name,root));if(!res.ok)throw Error("天文データ取得失敗: "+name);
    const bytes=await res.arrayBuffer();
    if(digest){const actual=Array.from(new Uint8Array(await global.crypto.subtle.digest("SHA-256",bytes)),v=>v.toString(16).padStart(2,"0")).join("");if(actual!==digest)throw Error("天文データのハッシュ不一致");}
    const x=JSON.parse(new TextDecoder().decode(bytes));if(x.schema_version!==1)throw Error("未対応の天文データ形式");return x;
   }
   const m=await read("manifest.json"), start=yearStart(y),end=yearStart(y+1);
   if(m.year!==y||m.kernel_sha256!==hash||time(m.start_utc)!==start||time(m.end_utc)!==end||!["positions.json","events.json"].every(n=>/^[a-f0-9]{64}$/.test(m.files?.[n])))throw Error("Invalid manifest");
   const [p,e]=await Promise.all(["positions.json","events.json"].map(n=>read(n,m.files[n])));
   if(time(p.start_utc)!==start||p.step_seconds!==3600||p.columns.join(",")!=="longitude_deg,latitude_deg,longitude_rate_deg_day"||e.year!==y)throw Error("Invalid ephemeris metadata");
   for(const n of bodies){const rows=p.bodies[n];if(!Array.isArray(rows)||rows.length!==(end-start)/H+1||!rows.every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)&&a[0]>=0&&a[0]<360&&Math.abs(a[1])<=90))throw Error("Invalid positions");}
   let prev=start;
   for(const x of e.events){const t=time(x.utc);if(t<prev||t>=end||!["ingress","station","aspect"].includes(x.type))throw Error("Invalid event");prev=t;}
   prev=-Infinity;for(const x of e.voc){const a=time(x.start_utc),b=time(x.end_utc);if(a<prev||a>=b||a>=end||b<=start)throw Error("Invalid VOC");prev=b;}
   const data={p,e,start,end};cache.set(y,data);return data;
  })();pending.set(y,task);try{return await task;}finally{pending.delete(y);}
 }
 function range(a,b){a=time(a);b=time(b);if(b<=a)throw Error("Invalid interval");const ys=[];for(let y=new Date(a).getUTCFullYear();y<=new Date(b-1).getUTCFullYear();y++)ys.push(y);return {a,b,ys};}
 async function prepare(a,b){await Promise.all(range(a,b).ys.map(loadYear));}
 function get(t){const d=cache.get(new Date(t).getUTCFullYear());if(!d)throw Error("天文データ未取得または対象期間外");return d;}
 function position(n,date){
  const t=time(date),d=get(t),rows=d.p.bodies[n];if(!rows)throw Error("Unknown body");
  const x=(t-d.start)/H,i=Math.floor(x),f=x-i,a=rows[i],b=rows[i+1];
  const longitude=norm(a[0]+f*(norm(b[0]-a[0]+180)-180)),latitude=a[1]+f*(b[1]-a[1]);
  const ingress=d.e.events.filter(e=>e.type==="ingress"&&e.body===n);
  const last=ingress.filter(e=>time(e.utc)<=t).at(-1),next=ingress.find(e=>time(e.utc)>t);
  const sign_index=last?last.to_sign:next?next.from_sign:Math.floor(longitude/30);
  return {longitude,latitude,sign:signs[sign_index],sign_index,degree_in_sign:Math.max(0,Math.min(30,longitude-sign_index*30+(sign_index===11&&longitude<1?360:0))),longitude_rate_deg_day:a[2]+f*(b[2]-a[2])};
 }
 function events(a,b,type){const q=range(a,b);return q.ys.flatMap(y=>{const d=cache.get(y);if(!d)throw Error("天文データ未取得");return d.e.events.filter(e=>time(e.utc)>=q.a&&time(e.utc)<q.b&&(!type||e.type===type));}).sort((a,b)=>a.utc.localeCompare(b.utc));}
 function voc(a,b){const q=range(a,b),m=new Map();for(const y of q.ys){const d=cache.get(y);if(!d)throw Error("天文データ未取得");for(const e of d.e.voc)if(time(e.start_utc)<q.b&&time(e.end_utc)>q.a)m.set(e.start_utc+"|"+e.end_utc,e);}return [...m.values()].sort((a,b)=>a.start_utc.localeCompare(b.start_utc));}
 function retrograde(n,date){const t=time(date),d=get(t),s=d.e.events.filter(e=>e.type==="station"&&e.body===n),last=s.filter(e=>time(e.utc)<=t).at(-1);return last?last.retrograde:s.length?!s[0].retrograde:d.p.bodies[n][0][2]<0;}
 function calculatePositions(date){return {datetime:new Date(time(date)).toISOString(),coordinate_system:"geocentric_true_ecliptic_of_date",position_type:"apparent",corrections:{light_time:true,aberration:true},zodiac:"tropical",planets:Object.fromEntries(bodies.map(n=>[n,position(n,date)]))};}
 return Object.freeze({prepare,position,calculatePositions,events,voc,retrograde});
}
global.EphemerisStore=Object.freeze({create,bodies:Object.freeze(bodies),signs:Object.freeze(signs)});
})(globalThis);
