// Final editorial consistency check for overall advice. The dictionary and
// integration rules still determine eligibility; the hint never creates an
// action without evidence. The authored examples are concrete ways to
// practice an already-supported action, not a second interpretation.
// Match ordinary Japanese wording, including conjugated forms. This is a
// conservative editorial approximation, not a semantic or astrological score.
const applications={
  administration:[/事務|手続き|書類/,"事務作業を一つ済ませて"],
  affection:[/愛情|好意|思いやり|感謝を伝/,"大切な人に感謝を伝えて"],
  approach:[/声をかけ|声かけ|誘っ|誘う|働きかけ/,"気になる人に声をかけて"],
  break:[/休憩|体を休|休息|休む|疲れを取|休ませ/,"短い休憩を取って"],
  budget:[/予算|使えるお金/,"使える予算を確かめて"],
  career_planning:[/働き方|キャリア|仕事の今後/,"これからの働き方を整理して"],
  cashflow_review:[/収支|収入と支出|出費|支出/,"最近の収支を振り返って"],
  challenge:[/挑戦|新しいこと|初めて|一歩踏み出|試してみ|小さく試/,"気になっていたことを小さく試して"],
  checking:[/確かめ|確認|見落とし|内容を読み返|書類を読み返|連絡を読み返|点検/,"終わったことを確かめて"],
  cleaning:[/掃除|汚れを|きれいに/,"気になる場所を掃除して"],
  collaboration:[/共同|協力|一緒に.{0,10}(作業|取り組)|分担/,"誰かと作業を分担して"],
  consultation:[/相談|話を聞いてもら|意見を聞|悩みを話/,"信頼できる人に相談して"],
  cooking:[/料理|調理|献立|食事を作|ごはんを作/,"好きな料理を作って"],
  coordination:[/打ち合わせ|すり合わせ|役割分担|仕事の進め方/,"作業の段取りを打ち合わせて"],
  creation:[/創作|作品|形に|表現する|ものづくり/,"思いついたことを作品にして"],
  date:[/デート|気になる人と.{0,8}(会|出かけ|時間)/,"会いたい人とデートを楽しんで"],
  dating_search:[/恋活|出会い|交流の場/,"興味のある交流の場を探して"],
  decluttering:[/断捨離|不要な|手放|使っていない物/,"使っていない物を整理して"],
  discussion:[/話し合|話を聞|話したり|会話|意見を.{0,5}(伝|交わ)|言葉にして伝/,"気になることを話し合って"],
  documents:[/書類|手続き|記録をまとめ/,"必要な書類をまとめて"],
  exercise:[/運動|体を動か|身体を動か|体を使/,"無理なく体を動かして"],
  fashion:[/服|装い|ファッション/,"好きな服の組み合わせを考えて"],
  financial_planning:[/資金計画|費用|予算|家計|お金の予定/,"必要な費用の予定を整理して"],
  goal_setting:[/目標|目指|これから.{0,5}(したい|やりたい)|達成/,"次の小さな目標を決めて"],
  hobby:[/趣味|好きな(こと|活動|もの|作品|本)|楽しみたいこと|興味のあること|楽しみを|楽しむ時間/,"好きなことに時間を使って"],
  household_finance:[/家計|お金の管理|支出|出費|収支/,"家計の記録を見直して"],
  household_ledger:[/家計簿|家計の記録|収支の記録/,"家計簿を確認して"],
  housework:[/家事|日々の作業|身の回りのこと|いつもの生活/,"いつもの家事を一つ進めて"],
  ideation:[/アイデア|発想|思いついた|工夫を考|改善点|新しい方法/,"思いついたアイデアを書き留めて"],
  line:[/LINE|メッセージ|連絡/,"必要な連絡をして"],
  materials:[/資料|説明.{0,8}まとめ/,"使う資料をまとめて"],
  meal:[/食事|ごはん|食べ|料理を楽し/,"好きな食事をゆっくり楽しんで"],
  meeting:[/会議|みんなで.{0,6}話し合/,"必要な会議で考えを伝えて"],
  outing:[/外出|出かけ|場所に行|訪れ|足を運/,"気になる場所に出かけて"],
  planning:[/予定|計画|段取り|順番|時間を分け|時間配分/,"これからの予定を整理して"],
  planning_concept:[/企画|案を.{0,5}(考|まとめ|形)/,"思いついた企画をまとめて"],
  preparation:[/準備|段取り|取りかかる前|次に使う|必要なものを整/,"次に使うものを準備して"],
  presentation:[/プレゼン|発表|説明する|考えを伝/,"伝えたい内容をまとめて発表して"],
  price_comparison:[/比較|価格|条件を比べ/,"価格や条件を比べて"],
  process_improvement:[/業務改善|効率|手順|作業を.{0,5}(工夫|楽)|進め方|方法を変/,"いつもの作業の進め方を工夫して"],
  reading:[/読書|本を|本や|本に|本を読|本を読み返|作品に触|気になる本/,"気になっていた本を読んで"],
  redecorating:[/模様替え|配置|家具|部屋を整/,"身の回りの配置を少し変えて"],
  reflection:[/振り返|思い返|これまでの.{0,8}(経験|記録|気持ち)|気持ちを.{0,4}(書|整理)|気になっていることを.{0,4}書|出来事を|記録を見直/,"心に残ったことを振り返って"],
  relaxation:[/休息|くつろ|リラックス|気持ちを(ほぐ|ゆる|休め|落ち着)|心を休|心が落ち着|心地よく|気分転換|気分を切り替/,"心が落ち着くことに時間を使って"],
  research:[/情報収集|調べ|情報を|情報や|探して|下調べ/,"気になっていることを調べて"],
  review:[/復習|学んだ|覚えた|以前.{0,6}(勉強|学)|知識を.{0,4}(確かめ|振り返|整理)|経験を(振り返|見直)/,"以前覚えたことを復習して"],
  self_analysis:[/自己分析|自分について|自分の(強み|価値観|得意|気持ち|希望)|自分が(何|どう|大切)|自分に(必要|合う)/,"自分が大切にしたいことを振り返って"],
  self_care:[/セルフケア|自分のケア|自分をいたわ|心身|自分.*休|体をいたわ|体調|自分の体/,"自分のケアに時間を使って"],
  self_expression:[/自己表現|表現|言葉に|文章(?:やメモ)?に|メモに|気持ちを書|思いを書|考えを伝|思いを伝/,"自分の思いを文章にして"],
  skill:[/スキル|練習|技術|身につけ|できることを増|できるよう|覚えた方法|やり方を試/,"覚えた方法を少し練習して"],
  socializing:[/交流|人と関わ|人との関わ|人と過ご|人との時間|人の話|誰かと.{0,8}(過ご|楽し)|親しい人|会話/,"親しい人と交流を楽しんで"],
  stretch:[/ストレッチ|体を伸ば|身体を伸ば|軽く体を/,"軽く体を伸ばして"],
  study:[/勉強|学ぶ|学び|学習|知識を増|知識を深/,"興味のあることを勉強して"],
  task:[/作業|課題|取り組み|やること|身の回りのこと|続けていること/,"身近な作業を一つ進めて"],
  tidying:[/片付け|身の回り|持ち物|物を整理|物や|物を整|整理整頓/,"身の回りを軽く片付けて"],
  training:[/研修|学ぶ|技術を学/,"必要な研修で知識を深めて"],
  travel:[/旅行|旅|遠くへ|遠出/,"気になる旅先を考えて"],
  walk:[/散歩|歩く|歩い|外の空気|体を動か|身体を動か/,"無理のない範囲で散歩して"]
};
export function overallHintSupportsAction(hint,id){
  const application=applications[id];
  return !!application&&application[0].test(hint);
}
// Keep directly related tags. If a hint is abstract, make its practical
// application explicit with one example. When combining influences, keep
// independently supported actions for every source that had action evidence.
// Do not append a long list to reach an arbitrary number of recommendations.
export function alignOverallHint(plan){
  const actionPool=plan.actions;
  let hint=plan.hint;
  const matched=actionPool.filter(a=>overallHintSupportsAction(hint,a.id));
  let selected=[...matched];
  const needed=new Set(actionPool.flatMap(a=>a.evidenceIds));
  const cover=()=>new Set(selected.flatMap(a=>a.evidenceIds));
  const additions=[];
  const applicable=actionPool.filter(a=>applications[a.id]);
  // Prefer daily-life actions if the existing hint gives no specific context.
  const ranked=[...applicable].sort((a,b)=>Number(b.categories.includes("overall"))-Number(a.categories.includes("overall")));
  for(const id of needed){
    if(cover().has(id))continue;
    const a=ranked.find(a=>a.evidenceIds.includes(id)&&!selected.some(s=>s.id===a.id));
    if(a){selected.push(a);additions.push(a);}
  }
  if(additions.length){
    const phrases=additions.map(a=>applications[a.id][1]);
    const example=phrases.length===1?phrases[0]+"みましょう。":phrases.map(p=>p.slice(0,-1)+(p.endsWith("で")?"だり":"たり")).join("、")+"してみましょう。";
    hint+="例えば、"+example;
  }
  if(!selected.length)throw Error("総合運のヒントに対応する行動がありません");
  return {...plan,hint,actions:actionPool.filter(a=>selected.some(s=>s.id===a.id))};
}
