# Neptune 2027 station cross-check (Moshier)

最終更新: 2026-12-07

## 目的
2027年の海王星の逆行開始・順行開始について、Astronomy Engine / VSOP87A の計算結果と Astrodienst 公開資料の差を調べる。数値探索の誤差と、天体位置モデル・補正条件の差を切り分ける。

## Astrodienst の参照時刻
Astrodienst「Planetary Phenomena of Neptune from 1600 through 2102 (UT)」の2027年欄:
- 逆行開始: 2027-07-09 22:41:15 UTC
- 順行開始: 2027-12-15 09:06:21 UTC

参照: https://www.astro.com/swisseph/ae/neptune1600.pdf?nhor=17#page=41

## 追加照合方式
Pythonバインディング pyswisseph 2.10.03 を使用。明示的に `FLG_MOSEPH | FLG_SPEED` を指定し、Moshier ephemeris による地心・見かけ黄経の解析的速度を取得して、速度の符号がゼロになる時刻を二分探索した。

返却フラグは 260 (= FLG_MOSEPH 4 + FLG_SPEED 256)。Swiss Ephemeris の説明では、Moshier は JPL DE404 を近似する半解析的理論で、惑星位置の偏差は通常1秒角未満とされる。ただし、ここで得たステーション時刻が現代のJPL DE441等と同等の精度であるとはまだ確認していない。

## 結果

| 条件 | 逆行開始 UTC | 順行開始 UTC |
|---|---|---|
| Astrodienst 参照 | 2027-07-09 22:41:15 | 2027-12-15 09:06:21 |
| Moshier apparent (default corrections) | 2027-07-09 22:41:01.813 | 2027-12-15 09:06:20.722 |
| Moshier without nutation | 2027-07-09 23:31:25.190 | 2027-12-15 11:14:07.394 |
| Moshier without annual aberration | 2027-07-09 18:31:58.599 | 2027-12-15 04:54:55.349 |
| Moshier without gravitational deflection | 2027-07-09 22:40:59.594 | 2027-12-15 09:06:23.228 |

Moshier apparent と Astrodienst の差:
- 逆行開始: 約 -13.2 秒
- 順行開始: 約 -0.3 秒

補正を外したテストでは、特に年周光行差と章動がステーション時刻に大きく影響した。重力偏向の有無による差はこの事例では数秒程度だった。

## 既存計算との比較

前回の診断ページで得られた結果:
- Astronomy Engine apparent: 2027-07-09 22:49:58.222 / 2027-12-15 09:42:40.747 UTC
- Astronomy Engine without aberration: 2027-07-09 18:43:33.152 / 2027-12-15 05:32:45.398 UTC
- VSOP87A + light time + first-order annual aberration: 2027-07-09 22:48:21.653 / 2027-12-15 09:36:59.621 UTC

Moshier apparent は Astrodienst にほぼ一致する一方、Astronomy Engine と VSOP87A は同じ方向に遅い。Astronomy Engine と VSOP87A はどちらも VSOP87 系を基礎にするため、互いに近い結果であっても独立した理論による裏付けとはならない。

## 追加調査: 座標系と参照暦の確認（2026-12-07）

- Astronomy Engine公式JavaScriptリファレンスでは、GeoVectorは地心ベクトルに光行時間補正を適用し、aberration=trueで光行差を補正すると説明されている。EclipticはJ2000平均赤道座標を、歳差・章動を含む当日の真黄道座標（ECT）へ変換する。
- Astronomy Engineのプロジェクト説明では、全般的な位置精度の設計目標をNOVAS等に対して概ね±1分角としている。この一般精度説明だけでは、黄経速度がゼロになるステーション時刻を1分以内で求められる保証にはならない。
- Swiss Ephemerisの公式説明では、通常のswe_calcは地心の見かけ位置を当日の真分点基準の黄道座標で返す。2026年5月以降のSwiss EphemerisはJPL DE441を基礎とするとのAstrodienst案内がある。
- 今回参照したAstrodienst PDFは2026年5月31日付の版であるため、DE441ベースのSwiss Ephemerisで作成された可能性が高い。ただし、当該PDFの個々の表の計算フラグや実際に使われた暦ファイルまでは資料から確定できていない。
- したがって、Moshier結果がAstrodienst表と数秒以内で一致した事実は有力な照合結果ではあるが、AstrodienstがMoshierを使った証拠でも、MoshierがDE441と同等である証明でもない。
- Astronomy Engineの現行診断コードはGeoVector(..., true)とEcliptic(...)を使用しており、光行時間・光行差・真黄道座標への変換をすでに要求している。差の原因を「補正が丸ごと欠けている」とは説明できない。

## 現時点の判断
1. 既存の二分探索（1秒幅）や5点差分の刻み幅だけが約30〜37分差の原因とは考えにくい。根の探索精度を上げても、元の黄経・速度モデルの差は解消しない。
2. 章動・年周光行差を含む apparent position の条件を揃えることは必須。補正を省くとステーション時刻が大きく変わる。
3. Moshier が Astrodienst の公開時刻に非常によく一致したが、Astrodienst資料がこのケースでMoshierを使用したと断定はできない。また、MoshierはJPL DE404近似であり、これだけで本番採用や1分精度達成を判断しない。
4. 次の決定的な照合は、JPL Horizons（可能なら DE441）から同じ観測条件の地心見かけ黄経を取得し、黄経速度のゼロ点を独立に求めること。ブラウザーからのAPI取得失敗は未解決のまま。

## 同一UTC時刻でのMoshier位置・速度サンプル（追加計算）

pyswisseph 2.10.03のcalc_utにFLG_MOSEPH | FLG_SPEED（返却フラグ260）を指定し、Moshierの地心見かけ黄経・黄緯・黄経速度を、Moshier自身の留時刻とAstronomy Engineの留時刻で評価した。日時はUTCからUTのユリウス日へ変換している。

| 評価時刻 UTC | Moshier黄経 | Moshier黄緯 | Moshier黄経速度 (度/日) |
|---|---:|---:|---:|
| 2027-07-09 22:41:01.813（Moshier逆行開始） | 6.659440909694° | -1.414965096044° | +0.000000000975 |
| 2027-07-09 22:49:58.222（AE逆行開始） | 6.659440899665° | -1.414970701006° | -0.000003341551 |
| 2027-12-15 09:06:20.722（Moshier順行開始） | 3.852504448580° | -1.432657212933° | +0.000000000571 |
| 2027-12-15 09:42:40.747（AE順行開始） | 3.852504623572° | -1.432639265892° | +0.000014236321 |

この結果から、Moshierの速度ゼロ点とAEの速度ゼロ点の間では、Moshier自身の速度はゼロではない。特に順行開始候補時刻では +1.4236e-5 度/日、逆行開始候補時刻では -3.3416e-6 度/日となる。単に「両方式の黄経値が近い」だけでは留時刻の一致を判断できない。

一方、Moshier黄経の2つの順行候補時刻間の差は約0.000000175度（約0.00063秒角）と極めて小さい。留付近では黄経がほとんど動かないため、非常に小さな位置・速度モデル差でも留時刻が大きく変わり得る。黄経差の小ささだけを根拠に、どちらの留時刻が正しいかは判定できない。

補正切り分けの再確認として、Moshierで章動を除いた場合の順行時刻は11:14:07.394、年周光行差を除いた場合は04:54:55.349となる。補正の定義が結果に大きく影響することは確認できたが、AEとMoshierの差の直接原因を特定したわけではない。

### この追加計算から言えること
- 留時刻差は二分探索の表示精度だけでは説明できない。別方式で計算した速度関数のゼロ点そのものが異なる。
- 留付近では黄経の値がほぼ一定なので、黄経の小さな差だけでなく、速度の時間変化（加速度に相当する傾き）も比較する必要がある。
- 位置理論・補正・座標変換のどれが差を作るかはまだ未確定。MoshierとAstrodienstの一致は重要な手がかりだが、DE441との独立照合を省略できない。

## 次の作業
- JPL HorizonsのDE441相当の出力、またはSwiss EphemerisのSWIEPH（DE441データ）を別経路で取得し、同一時刻の黄経・速度を比較する。
- Astrodienst PDFの版・生成日とSwiss EphemerisのDE441移行時期を記録し、Moshier一致を「参照方式の特定」と誤解しない。
- Astronomy Engineの同一時刻の位置・速度を、MoshierおよびDE441系と数時間刻みで比較し、位置差の時間変化と速度差を直接測定する。
- Swiss Ephemeris の SWIEPH（DE441データファイル利用時）と Moshier を分けて比較できる環境があれば追加検証する。
- Neptune だけでなく、他の外惑星の留時刻でも同じモデル差が生じるか検証する。
- 原因が特定できるまでは、本番計算コードに時刻補正を追加しない。

## 参考資料
- Astrodienst Neptune planetary phenomena: https://www.astro.com/swisseph/ae/neptune1600.pdf?nhor=17#page=41
- Swiss Ephemeris programming interface (ephemeris flags / apparent positions): https://www.astro.com/swisseph/swephprg.htm
- Swiss Ephemeris documentation (Moshier ephemeris and accuracy): https://www.astro.com/swisseph/swisseph.htm?lang=j&nho2=302&nhor=301
- JPL Horizons manual, quantity 31 (observer ecliptic longitude/latitude): https://ssd.jpl.nasa.gov/horizons/manual.html

## DE441直接照合の準備（2026-12-07）

JPL Horizons公式マニュアルを確認し、DE441の惑星系重心データを指定する対象IDを確認した。海王星系重心は `COMMAND='8'`、海王星の惑星中心は `COMMAND='899'` であり、両者は同一ではない。Horizonsのマニュアルは、ID 0〜10を惑星系重心、末尾99のIDを惑星中心と説明し、DE441を惑星系重心の基礎暦として明記している。

既存診断ページは従来 `COMMAND='899'` を使用していたため、DE441系の独立照合には不適切だった。今回、診断ページを `COMMAND='8'` に変更し、海王星系重心のDE441ベース出力を取得する設定に修正した。対象は地心（`CENTER='500@399'`）、観測者中心の地心見かけ黄道経度・緯度（quantity 31）、UT時刻、1分間隔。

注意: Swiss Ephemeris/Moshierとの比較では、惑星中心と惑星系重心の違いが混ざる可能性がある。DE441は海王星系重心の基準として使い、惑星中心（899）のHorizons出力も必要に応じて別途比較する。Horizons quantity 31は、光行時間・重力光偏向・恒星光行差を含む当日黄道面上の観測者中心見かけ黄経・黄緯である。したがって、Astronomy Engineとの比較では座標基準・補正条件の差も記録し、完全同条件と誤認しない。

今回の変更は診断ページのみ。本番天体位置・逆行計算コードは変更していない。ブラウザーでJPL Horizons APIからデータを取得できるか、また取得された表の列形式がパーサーの想定と一致するかは、ページ実行による確認が必要。

参考: JPL Horizons API documentation https://ssd-api.jpl.nasa.gov/doc/horizons.html ; Horizons manual https://ssd.jpl.nasa.gov/horizons/manual.html

## 診断出力の再評価とJPL取得経路の修正（2026-12-07）

ユーザー提供の診断JSONを再確認した。VSOP87A light-time + annual aberration と Astronomy Engine apparent のステーション時刻差は、逆行開始で 1分36.569秒、順行開始で 5分41.126秒。両方式の黄経差は周辺サンプルで約9.5〜9.65秒角。これは「両方式の留時刻が数分ずれる」ことを示すが、独立なDE441検証ではない。VSOP87AとAstronomy Engineは同じVSOP87系を基礎とし、独立理論同士の照合ではない点にも注意する。

同JSONのJPL Horizons照合は両窓とも `Failed to fetch`。これはDE441との数値比較が未実施であることを意味し、Horizonsの値として結果を扱ってはならない。既存診断ページはブラウザー内の `fetch()` でJPL APIを直接呼んでいたが、NASA/JPLのAPI利用条件・CORS制約により一般ウェブページからの直接呼び出しが阻害される可能性があるため、この自動取得方式を取りやめた。

診断ページを修正し、JPL Horizons公式APIの結果を直接開くリンクを表示する方式に変更した。逆行開始・順行開始の2つの時間窓について、海王星系重心ID 8（DE441系）と海王星中心ID 899の両方を取得できるようにした。これにより系重心と惑星中心の違いも切り分けられる。API出力はユーザーが開いて取得する方式であり、ページが自動でデータを取り込むものではない。

未完了事項: JPL公式出力の実データをまだ取得・解析していない。quantity 31の出力形式と黄経列を実データで確認し、時刻・座標系・補正条件を揃えたうえで速度ゼロ点を再計算する必要がある。今回も本番計算コードは変更していない。

## JPL Horizons DE441実データ受領：逆行開始窓（2027-07-09）

ユーザー提供のJPL Horizons API出力ファイルを確認。これは診断ページのJSONではなく、Horizonsが生成した生のObserver Tableである。

ヘッダーから確認できる条件:
- Target: Neptune Barycenter (8), source DE441
- Center: Earth (399), source DE441; GEOCENTRIC
- 2027-07-09 21:30:00〜23:30:00 UT、1分間隔
- 出力列: `ObsEcLon`, `ObsEcLat`（quantity 31）
- 出力黄経は小数点以下7桁（度）
- Relativistic light bend source DE441
- EOP file `eop.261204.p270302`。ヘッダー上のEOP data-based coverageは2026-12-04まで、predictionは2027-03-01までと表示され、今回の2027-07-09は予測範囲外。これは観測者座標変換の品質上の注意として記録するが、留時刻差の原因と断定しない。

この121点の黄経は約6.6595386°から増加し、最大表示値6.6595393°が22:23〜23:00 UTにわたり連続する。これは7桁丸めによる平坦化であり、この出力だけから黄経速度ゼロ点を1分精度で決めることはできない。実際の留はこの平坦部のどこか近傍だが、表示値の最大時刻をそのまま留時刻として採用してはならない。

このファイルはDE441の海王星系重心の有効な独立データ取得である。一方、現在の出力はquantity 31のみで、黄経の高精度値・速度列を含まない。診断ページのJPLリンクを更新し、次回取得ではquantity 2, 3, 31と `EXTRA_PREC='YES'` を指定する。quantity 3は赤経・赤緯の角速度（arcsec/hour）であり、quantity 31の黄経速度そのものではない。異なる座標フレームの取り扱いに注意し、黄経の高精度時系列を主に使い、角速度列は座標変換後の独立チェックに用いる。

2027-12-15の順行開始窓は今回のファイルには含まれていないため、未照合。今回も本番天文計算コードは変更していない。

## DE441生データからの留時刻推定（2027-07-09逆行開始）

2026-12-07に取得されたJPL Horizonsの高精度Observer Table（Neptune Barycenter ID 8, DE441）を解析。出力は121サンプル、1分間隔。RA/DEC列は小数点以下9桁以上で出力され、ObsEcLon列（quantity 31）は7桁に丸められている。

quantity 31の黄経だけでは最大値が複数分にわたり同じ表示となるため、留時刻の直接決定には不十分。そこで高精度の見かけ赤経・赤緯から単位ベクトルを再構成し、2027年7月9日の平均黄道傾斜角（IAU 2006平均傾斜角の近似値 23.435699°）で黄道座標へ回転。時刻に対する相対黄経を計算し、21:30〜23:30 UTのデータから22:42付近を中心に二次最小二乗フィットを行い、黄経速度ゼロ点を推定した。

結果: DE441-derived preliminary station estimate = **2027-07-09 22:41:29 UTC**。フィット窓を±30、±45、±60分に変えた場合も推定値の差は約1秒以内。これは生データからの有力な独立推定だが、JPL RA/DECはIAU76/80の真赤道・真春分点（EOP補正を含む）であり、今回の変換は平均黄道傾斜角を使ったため、厳密な同一フレーム変換ではない。真黄道傾斜角・章動を含むフレーム整合と、JPL出力のUTC/TDB変換上の注意を残すため、22:41:29を確定値として採用せず、暫定値として扱う。

比較:
- Astrodienst reference: 2027-07-09 22:41:15 UTC
- pyswisseph Moshier: 2027-07-09 22:41:01.813 UTC
- DE441-derived preliminary estimate: 2027-07-09 22:41:29 UTC

暫定DE441推定はAstrodienstとの差約14秒、Moshierとの差約27秒であり、従来の「約36分差」とは異なり、逆行開始時刻については三者が1分以内に集まる。これは非常に重要な進展だが、フレーム変換を厳密化するまでは最終的な精度達成の証明とはしない。2027-12-15順行開始窓は未照合。本番計算コードは変更していない。
