// Generate static, crawlable sign links and one page per sign from a single template.
import {mkdir,readFile,writeFile} from "node:fs/promises";
// CSS is maintained independently; never write assets from this generator.
const check=process.argv.includes("--check");
const mismatches=[];
async function emit(url,content){
  if(check){
    const actual=await readFile(url,"utf8").catch(e=>{if(e.code==="ENOENT")return null;throw e;});
    if(actual!==content)mismatches.push(url.pathname);
  }else{
    await mkdir(new URL("./",url),{recursive:true});
    await writeFile(url,content);
  }
}
const signs=[
  ["aries","♈","おひつじ座"],["taurus","♉","おうし座"],["gemini","♊","ふたご座"],
  ["cancer","♋","かに座"],["leo","♌","しし座"],["virgo","♍","おとめ座"],
  ["libra","♎","てんびん座"],["scorpio","♏","さそり座"],["sagittarius","♐","いて座"],
  ["capricorn","♑","やぎ座"],["aquarius","♒","みずがめ座"],["pisces","♓","うお座"]
];
const title="今日の星占い"; // 個別ページの名称はトップページ確認後に統一する。
const homeName="今日の星暦";
const contactUrl="https://docs.google.com/forms/d/e/1FAIpQLSf4oqso0CBTu6oHB3b-g7Dwg9-cSUGjDglanIxSbTuHGSmj1A/viewform?usp=publish-editor";
const homeTitle=homeName+"｜星の動きから今日の運勢を時間別に読み解く無料12星座占い";
const homeDescription="今日の星暦は、星の動きから今日の運勢を時間別に読み解く無料の12星座占いです。総合運・恋愛対人運・金運・仕事運から、星の流れを味方につける過ごし方や、一日の予定を立てるヒントをお届けします。";
const art=i=>`<span class="art" aria-hidden="true" style="--x:${i%4*100/3}%;--y:${Math.floor(i/4)*20}%"></span>`;
const grid=(base,current=-1)=>`<nav class="zodiac-list" aria-label="12星座一覧">${signs.map(([slug,,name],i)=>`<a class="zodiac-card" data-sign-link href="${base}${slug}.html"${i===current?' aria-current="page"':''}>${art(i)}<span>${name}</span></a>`).join("\n")}</nav>`;
const sparkles='<div class="scene-sparkles" aria-hidden="true">'+Array.from({length:10},()=>'<span class="scene-sparkle"></span>').join("")+'</div>';
const ornament='<div class="ornament" aria-hidden="true">✧</div>';
const footer=base=>`<footer class="site-footer">
      <nav class="footer-links" aria-label="フッターナビゲーション"><a href="${base}index.html">HOME</a><span aria-hidden="true">｜</span><a href="${base}privacy.html">プライバシーポリシー</a><span aria-hidden="true">｜</span><a href="${contactUrl}">お問合せ</a></nav>
      <p class="footer-copyright">© ${homeName}</p>
      <img class="footer-clouds" src="${base}assets/footer-clouds.webp" alt="" aria-hidden="true" width="1200" height="240"></footer>`;
const head=(base,pageTitle,description)=>`<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#faf0df">
  <title>${pageTitle}</title>
  <meta name="description" content="${description}">
  <link rel="stylesheet" href="${base}css/common.css">
</head>`;
const home=`${head("./",homeTitle,homeDescription)}
<body>
  <main class="paper">
    <header class="home-hero">
      ${ornament}
      <h1>${homeName}</h1>
      <p class="hero-copy">星の流れを味方に、<br>より豊かな一日を。</p>
      <div class="hero-illustration" aria-hidden="true">${sparkles}${art(22)}</div>
      <p>今日の星暦は、運の良し悪しを伝えるのではなく、星の動きから時間帯ごとの特徴や過ごし方を読み解く占いサイトです。</p>
      <p style="margin-top: 0.9em;">星の流れをヒントに、あなた自身で一日の予定を考え、日々の暮らしに活かしてみましょう。</p>
    </header>
    <section id="sign-list" aria-labelledby="signListTitle">
      <h2 id="signListTitle" class="section-rule">12星座から選ぶ</h2>
      ${grid("./")}
    </section>
    ${footer("./")}
  </main>
  <script type="module">
    const sign=new URLSearchParams(location.search).get("sign");
    const link=[...document.querySelectorAll("[data-sign-link]")].find(a=>a.getAttribute("href")==="./"+sign+".html");
    if(link){const url=new URL(link.href);const date=new URLSearchParams(location.search).get("date");if(date)url.searchParams.set("date",date);location.replace(url.href);}
  </script>
</body>
</html>\n`;
await emit(new URL("../index.html",import.meta.url),home);
for(const [i,[slug,symbol,name]] of signs.entries()){
  const page=`${head("./",name+"の運勢｜"+title,name+"の今の運勢と時間別の運勢。星の動き、過ごし方のヒント、おすすめの行動から一日の予定を考えましょう。")}
<body data-sign="${slug}">
  <a class="skip-link" href="#main">運勢へ移動</a>
  <main class="paper" id="main">
    <nav class="site-nav" aria-label="ページナビゲーション"><a href="./index.html">‹ ホーム</a></nav>
    <header class="sign-heading">
      <span class="sign-symbol" aria-hidden="true">${symbol}︎</span>
      <h1>${name}</h1>
      <p class="latin-name">${slug[0].toUpperCase()+slug.slice(1)}</p>
    </header>
    <nav class="date-nav" aria-label="日付を選ぶ">
      <button class="date-prev" id="prevDay" type="button">‹ 昨日</button>
      <time id="viewDate" aria-live="polite">日付を確認中</time>
      <button class="date-next" id="nextDay" type="button">明日 ›</button>
    </nav>
    <button id="returnToday" class="today-link" type="button" hidden>今日に戻る</button>
    <div id="currentIntro" class="current-intro">
      <div class="planet-scene" aria-hidden="true"><div id="planetArt" class="planet-art"></div>${sparkles}</div>
      <h2 id="currentTitle">今の運勢</h2>
      <p id="currentRange" class="current-range"></p>
    </div>
    <div class="category-nav" aria-label="運勢のカテゴリー">
      <div class="category-switch" role="group" aria-label="今の運勢と時間別の運勢のカテゴリー">
        <button type="button" id="overallCategory" aria-pressed="true">総合運</button>
        <button type="button" id="loveCategory" aria-pressed="false">恋愛対人運</button>
        <button type="button" id="moneyCategory" aria-pressed="false">金運</button>
        <button type="button" id="workCategory" aria-pressed="false">仕事運</button>
      </div>
      <p id="moneyNote" class="category-note" hidden>お金との向き合い方のヒントです。売買・契約・投資は実際の金額や条件をもとに判断し、必要な支払いや返済は期限通りに。</p>
    </div>
    <section id="currentSection" class="current-content" aria-labelledby="currentTitle">
      <div id="currentTimeFortune" aria-live="polite"><p class="status">運勢を読み込んでいます…</p></div>
    </section>
    <section class="timeline" aria-labelledby="timelineTitle">
      <div class="timeline-divider" aria-hidden="true">${art(23)}</div>
      <div class="timeline-heading">
        <h2 id="timelineTitle">時間別の運勢</h2>
        <div class="text-controls">
          <button id="openAll" class="text-button" type="button" disabled>すべて開く</button><span class="control-sep" aria-hidden="true">|</span><button id="closeAll" class="text-button" type="button" disabled>すべて閉じる</button>
        </div>
      </div>
      <div id="timeSchedule" aria-live="polite"><p class="status">時間別の運勢を読み込んでいます…</p></div>
      <noscript><p>運勢の表示にはJavaScriptを有効にしてください。</p></noscript>
    </section>
    <section id="sign-list" class="sign-footer" aria-labelledby="signListTitle">
      <h2 id="signListTitle" class="section-rule">12星座一覧</h2>
      ${grid("./",i)}
    </section>
    ${footer("./")}
  </main>
  <script defer src="./engine/ephemeris-store.js"></script>
  <script type="module" src="./engine/fortune-page.js"></script>
</body>
</html>\n`;
  await emit(new URL("../"+slug+".html",import.meta.url),page);
}

// Privacy policy content is provisional until the owner confirms it.
for(const [slug,name] of [["privacy","プライバシーポリシー"]]){
  const infoHead=head("./",name+"｜"+homeName,name+"のご案内。").replace("</head>",'  <meta name="robots" content="noindex">\n</head>');
  const infoPage=`${infoHead}
<body>
  <main class="paper">
    <nav class="site-nav" aria-label="ページナビゲーション"><a href="./index.html">‹ ホーム</a></nav>
    <header class="sign-heading">
      <h1>${name}</h1>
    </header>
    <section class="info-content" aria-label="${name}">
      <p>公開準備中です。</p>
    </section>
    ${footer("./")}
  </main>
</body>
</html>\n`;
  await emit(new URL("../"+slug+".html",import.meta.url),infoPage);
}

if(mismatches.length){console.error("Generated HTML differs:\n"+mismatches.join("\n"));process.exitCode=1;}
else if(check)console.log("PASS: all 14 generated HTML pages match the template.");
