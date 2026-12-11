import assert from "node:assert/strict";
import fs from "node:fs/promises";
import "../engine/ephemeris-store.js";
import {buildJsonSchedule} from "../engine/json-schedule-engine.js";
import {validateConfigs} from "../engine/config-loader.js";
globalThis.location={href:"https://example.test/oz/index.html"};
const fetcher=async u=>new Response(await fs.readFile("."+u.pathname.replace(/^\/oz/,"")));
const store=EphemerisStore.create("./data/ephemeris/",fetcher);
const files={signs:"signs",planets:"planets",aspects:"aspects",houses:"houses",fortuneCategories:"fortune-categories",scoringRules:"scoring-rules",interpretationRules:"interpretation-rules",planetCombinations:"planet-combinations",dailySummaryRules:"daily-summary-rules"};
const configs=Object.fromEntries(await Promise.all(Object.entries(files).map(async ([k,v])=>[k,JSON.parse(await fs.readFile("config/"+v+".json","utf8"))])));
validateConfigs(configs);
for(const day of ["2026-12-11","2026-12-31","2027-01-01","2027-07-09","2027-12-15"]){
 const a=Date.parse(day+"T00:00:00+09:00"),b=a+86400000;
 const s=await buildJsonSchedule(store,a,b,configs);
 assert.equal(Date.parse(s.blocks[0].startTime),a);assert.equal(Date.parse(s.blocks.at(-1).endTime),b);
 assert.deepEqual(s.blocks.flatMap(x=>x.events),s.events);
 for(let i=0;i<s.blocks.length;i++){
 const x=s.blocks[i];assert.ok(x.durationMinutes>0);if(i)assert.equal(x.startTime,s.blocks[i-1].endTime);
 assert.equal(x.fortuneData.scores.length,12);
 for(const sign of x.fortuneData.scores){assert.equal(Object.keys(sign.categories).length,4);for(const c of Object.values(sign.categories))assert.ok(Number.isFinite(c.influence)&&Number.isFinite(c.favorability));}
 assert.equal(Object.keys(x.fortuneData.signAdvice).length,12);
 assert.equal(x.fortuneData.events.length,x.events.filter(e=>e.type==="aspect").length);
 }
 console.log(day,s.blocks.length,"blocks",s.events.length,"events: passed");
}
