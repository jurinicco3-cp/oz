const assert=require("node:assert/strict"),fs=require("node:fs/promises");
global.location={href:"https://example.test/oz/index.html"};
require("../engine/ephemeris-store.js");
const fetcher=async url=>{try{return new Response(await fs.readFile("."+url.pathname.replace(/^\/oz/,"")));}catch{return new Response("",{status:404});}};
(async()=>{
const s=EphemerisStore.create("./data/ephemeris/",fetcher);
await s.prepare("2026-12-31T15:00:00Z","2027-01-01T15:00:00Z");
const p=s.calculatePositions("2027-01-01T00:00:00Z");
assert.equal(Object.keys(p.planets).length,10);
const e=JSON.parse(await fs.readFile("data/ephemeris/2027/events.json","utf8"));
for(const x of e.events.filter(x=>x.type==="station")){
 const t=Date.parse(x.utc);assert.equal(s.retrograde(x.body,t),x.retrograde);assert.equal(s.retrograde(x.body,t-1),!x.retrograde);
}
for(const x of e.events.filter(x=>x.type==="ingress")){
 const t=Date.parse(x.utc);assert.equal(s.position(x.body,t).sign_index,x.to_sign);assert.equal(s.position(x.body,t-1).sign_index,x.from_sign);
}
assert.deepEqual(s.events("2027-01-01","2028-01-01"),e.events);
assert.deepEqual(s.voc("2027-01-01","2028-01-01"),e.voc);
assert.equal(new Set(s.voc("2026-12-31","2027-01-02").map(x=>x.start_utc)).size,s.voc("2026-12-31","2027-01-02").length);
await assert.rejects(s.prepare("2028-01-01","2028-01-02"));
await assert.rejects(EphemerisStore.create("./missing/",fetcher).prepare("2027-01-01","2027-01-02"));
assert.throws(()=>s.position("moon","2025-01-01"));
console.log("Real JSON integration tests passed");
})().catch(e=>{console.error(e);process.exitCode=1;});
