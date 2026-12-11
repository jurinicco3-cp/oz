# DEVELOPMENT PROGRESS

最終更新: 2026-12-11

## 全体状況
既存の12星座占いアプリと複数の計算・解釈モジュールがリポジトリに存在する。アプリの中心体験は「今日のポイント」と「時間ごとの運勢」からなる時間帯別予報である。天体位置の基礎検証は実施済みだが、逆行・順行の切り替わり時刻、とくに外惑星の高精度検証は継続中。アプリ全体の統合・完成には未完了作業がある。

## 実装済み・コードで確認できるもの
- 12星座を選択するトップ画面（index.html）。
- Astronomy Engineを使う天体位置計算（engine/position-calculator.js）。
- 太陽・月・水星・金星・火星・木星・土星・天王星・海王星・冥王星の位置計算対象。
- 8惑星の逆行・順行検出（engine/retrograde-detector.js）。
- アスペクト検出と成立時刻探索（engine/aspect-detector.js）。
- 月のボイドタイム検出（engine/moon-void-detector.js）。
- 太陽星座基準のWhole Sign Solar Houses（engine/house-calculator.js）。
- イベント構築、状態構築、スコア計算、解釈、助言データ・文章生成などのモジュール。
- 設定JSON（config/）と複数のテストページ／検証レポート（engine/、validation/）。

## 検証済みの範囲
- 天体位置について、JPL基準との比較検証レポートが存在する。
- 過去の検証では3つの基準日時で経度27件・緯度18件、合計45件の位置チェックが合格。最大差は概ね黄経約12秒角、黄緯約10秒角の範囲と報告されている。
- これは選択した日時・天体の位置比較結果であり、全期間・全天体の誤差保証ではない。
- 水星の逆行による星座境界の再通過を検出するテストと、その前後方向の検証レポートがある。
- 各惑星の星座移動テストレポートがある。ただし全期間・全イベントの網羅を意味しない。
- 海王星2027年の留時刻について、Astrodienst参照値とpyswisseph 2.10.03のMoshier方式を追加比較した。Moshierの地心見かけ黄経の速度ゼロ点は、逆行開始が2027-07-09 22:41:01.813 UTC、順行開始が2027-12-15 09:06:20.722 UTCとなり、Astrodienst掲載値（それぞれ22:41:15、09:06:21 UTC）に約13秒・約0.3秒差で一致した。
- この結果はMoshier方式による追加照合であり、JPL DE441等の独立高精度暦との照合や全惑星・全期間の精度保証ではない。Astrodienstが当該表でMoshierを使ったと断定もしない。
- 追加調査で、Astronomy EngineのGeoVector(..., true)とEcliptic(...)は、光行時間・光行差・歳差・章動を含む見かけの地心真黄道座標を意図していることを公式資料で確認。したがって、約37分差を単純な補正の欠落だけで説明することはできない。
- Astrodienstは2026年5月以降のSwiss EphemerisがJPL DE441を基礎とすると案内している。参照した海王星PDFは2026年5月31日付の版だが、当該表が実際に使用した暦ファイル・フラグは未確定。Moshierの一致をAstrodienstの計算方式の証明とは扱わない。
- Astronomy Engine公式の一般的な位置精度説明（概ね±1分角）は、ステーション時刻1分以内の保証ではない。黄経そのものの差だけでなく、ステーション付近での黄経速度の差を同一時刻で比較する必要がある。

- 同一UTC時刻におけるMoshierの地心見かけ黄経・黄緯・黄経速度を追加計算した。Astronomy Engineの2027年順行開始候補（09:42:40.747 UTC）では、Moshier速度は+1.4236e-5度/日でゼロではなく、Moshier自身のゼロ点（09:06:20.722 UTC）との違いを確認。逆行開始候補でも同様に速度差を確認した。
- Moshierの順行開始候補とAstronomy Engine候補の間の黄経差は約0.00063秒角と極小だが、留付近では黄経がほぼ停滞するため、位置差の小ささだけでは時刻精度を判断できない。速度関数とその時間変化を直接比較する必要がある。
- これにより二分探索の探索幅ではなく、各方式の速度関数のゼロ点が異なることを確認。ただし、位置理論・補正・座標変換のどれが主因かは未特定。

- JPL Horizons公式マニュアルを確認し、DE441が惑星系重心ID 0〜10に適用され、海王星系重心はID 8、惑星中心はID 899と区別されることを確認。既存診断ページの対象ID 899をDE441照合用のID 8に修正した。quantity 31は地心見かけ黄経・黄緯（光行時間・重力光偏向・恒星光行差を含む）であることも公式マニュアルで確認。ブラウザー実行による取得・解析は未確認。

- ユーザー提供の診断JSONを再評価。VSOP87A apparentとAstronomy Engine apparentの留時刻差は逆行開始1分36.569秒、順行開始5分41.126秒。周辺黄経差は約9.5〜9.65秒角。ただし両者は同一VSOP87系を基礎とし、DE441との独立照合にはならない。JPL APIのブラウザー直接fetchがFailed to fetchとなったため、診断ページをJPL公式APIへの直接リンク方式に変更し、ID 8（海王星系重心）とID 899（海王星中心）の両方を取得できるようにした。JPL実データの取得・解析は未完了。本番コード変更なし。

- JPL Horizonsの実データ（DE441、海王星系重心ID 8、地心、2027-07-09 21:30〜23:30 UT、1分間隔、quantity 31）を受領。黄経は7桁丸めのため22:23〜23:00 UTに同じ最大表示値が続き、当該データ単独では留時刻を1分精度で確定できない。ヘッダー上のEOP予測は2027-03-01までで、2027-07-09は予測範囲外という注意点も確認。診断ページのJPLリンクをquantity 2,3,31 + EXTRA_PREC=YESに更新し、高精度黄経の再取得を準備。12月の順行開始窓は未取得。本番コード変更なし。

- JPL Horizons DE441生データ（2027-07-09、Neptune Barycenter ID 8）の高精度RA/DEC 121点から黄経を再構成し、二次フィットで留時刻を暫定推定：22:41:29 UTC。フィット窓変更による差は約1秒以内。Astrodienst 22:41:15との差約14秒、Moshier 22:41:01.813との差約27秒。平均黄道傾斜角を使った近似変換のため未確定。真黄道傾斜角・章動を含むフレーム整合と12月順行開始の照合が次の課題。本番コード変更なし。

- 2027-12-15のJPL Horizonsデータ（地心、1分間隔、151点）を追加比較。ID 8（Neptune Barycenter / DE441）とID 899（Neptune physical center / nep098_merged）の黄経差は平均約+0.01172秒角（範囲+0.01152〜+0.01188秒角）、黄緯差は平均約-0.000119秒角（範囲-0.00036〜0秒角）。表示黄経の最小値はID 8で08:45〜09:30、ID 899で08:53〜09:20 UTに平坦化し、7桁表示から留時刻を確定できない。ターゲット定義と暦ソースが同時に異なるため、差を重心・惑星中心の物理的差だけに帰属させない。詳細はvalidation/neptune-horizons-id8-id899-2027-12-15.md。
- JPL Horizonsマニュアルでquantity 31は地心観測者中心のIAU76/80黄道-of-dateにおける見かけの黄経・黄緯（光行時間・重力光偏向・恒星光行差を含む）と確認。quantity 2/3の赤経・赤緯角速度はarcsec/hourであり、黄経速度そのものではない。黄経速度との比較には座標変換およびフレームの時間変化を含める必要がある。
- ID 8/ID 899両ファイルのEOPヘッダーは予測範囲が2027-03-01までと記載し、対象日の2027-12-15は範囲外。将来日時の見かけ座標を評価する際の追加の注意事項として記録。ただし、これだけで今回の差の原因とは断定しない。


- 2026-12-08追加調査：pyswisseph 2.10.03で海王星の地心見かけ黄経速度ゼロ点を再計算し、Moshierでは2027-07-09 22:41:01.922 UTC、2027-12-15 09:06:20.684 UTCを得た。JPLHORフラグを指定した試行も行ったが、この環境にはSwiss Ephemeris用JPL暦ファイルがなく、戻り値はMoshierへのフォールバック（flags 524548）だった。したがってDE441計算ではなく、独立照合として扱わない。詳細はvalidation/neptune-station-followup-2027-12-08.md。quantity 45/46からIAU76/80黄道-of-dateへの完全な時変座標変換は未完了。本番コード変更なし。

## 現在の重点課題
### A. 逆行・順行時刻の精度
- 2027年の複数惑星の留時刻を外部暦と比較中。
- 海王星の2027年順行開始で、現行Astronomy Engineの計算結果がAstrodienstの参照時刻より約37分遅いケースを確認。
- VSOP87Aを用いた試験計算でも同じ順行開始に約31分の差が残った。
- Moshier方式ではAstrodienstの参照時刻とほぼ一致する追加結果を得た。したがって、単純な二分探索の刻みや探索幅ではなく、位置・速度を生成する天文暦モデルや補正定義の差が重要な調査対象となった。
- Moshierの追加結果だけを根拠に本番方式を変更しない。JPL Horizons/DE441等の独立照合、他惑星・複数年の再現性、ライセンス・実装条件を確認する。
- ブラウザーからJPL Horizons APIを直接取得する診断テストはFailed to fetchとなり、独立照合は未完了。原因は未確定であり、CORS等と断定しない。

### B. VSOP87の扱い
- VSOP87A/Cは同一理論の座標表現の違いであり、独立した天文暦同士の照合にはならない。
- VSOP87は現時点で実験・比較用。本番計算への採用は決定していない。
- 再利用前に座標系変換、光行時間、光行差、章動、時刻尺度を精査する。

### C. VOC・時系列統合
- VOCの定義と対象アスペクト、最後の成立イベント、次の星座移動の扱いをテストで網羅する。
- イベント時刻と時間帯ブロック、説明文の整合性を確認する。
- 日付境界、逆行による再通過、重複・欠落のテストを追加する。

### D. アプリ統合・UI
- 現在のindex.htmlは星座選択の基本画面であり、完成目標の運勢・時間帯表示まで統合された状態ではない。
- エンジン各モジュールをアプリの画面に接続し、「今日のポイント」と時間ごとの運勢、全体運・恋愛／人間関係・金運・仕事運を時系列で表示する。
- 実ブラウザーで操作・表示・エラーを確認する。

## 次の作業順
1. 海王星の留時刻差について、JPL Horizons（可能ならDE441）またはSwiss Ephemeris SWIEPH（DE441データ）を用い、同一時刻の黄経と速度を直接比較する。
2. Moshier方式とAstronomy Engineの差を複数惑星・複数年で検証し、採用可能な計算基盤と1分以内目標の達成可否を評価する。
3. 月のVOCの定義・境界・開始終了時刻を網羅的に検証する。
4. イベント時刻と時間帯・文章の整合性をテストする。
5. 既存エンジンをUIへ統合し、「今日のポイント」と時間ごとの運勢、4カテゴリの予報を完成させる。
6. 回帰テスト、ドキュメント、公開状態を確認する。

## 未完了・未保証
- 逆行・順行時刻の1分以内精度は未達・未保証。
- VOCの開始・終了1分以内精度は未達・未保証。
- 全天体・全期間の位置精度は未保証。
- Moshier方式の追加照合結果は得られたが、本番採用は未決定。
- 完成目標と同等のアプリ画面・時間帯別予報の統合は未完了。
- 外部APIによる独立照合の通信失敗は未解決。

- 2026-12-08: 2027-12-15の高精度Horizons quantity 45/46を151行で再監査。quantity 45位置の30分中央差分とquantity 46速度の間に、安定した約0.01481秒角/時の差を検出。大きさ・方向は年周光行差の時間変化と整合するが、Horizonsマニュアルのquantity 46定義とは未解決の不一致があるため、quantity 46をquantity 45位置の時間微分として扱わない。quantity 47はquantity 46と内部整合。quantity 31の最小表示値は08:51–09:21 UTCの31行で平坦。1分精度の留時刻は未検証。


- 2026-12-08追加：2027-07-09のHorizons quantity 2/3/31/45/46/47（地心・Neptune 899・1分間隔）を受領し、22:41 UTCでquantity 2の位置を22:40–22:42の中央差分から速度化してquantity 3と比較。東西成分は位置差分+0.0536612、quantity 3は+0.038067秒角/時（差+0.0155942）、南北成分は位置差分-0.1243080、quantity 3は-0.130840秒角/時（差+0.0065320）、残差ベクトル約0.0169070秒角/時。quantity 45/46で12月データに見られた約0.0148秒角/時の不一致と同規模。quantity 3をquantity 2の直接時間微分として扱わず、定義・補正規約の確認を継続する。quantity 31は22:34〜22:53 UTC付近で小数第7位の最大値が平坦となり、1分精度の留時刻は未検証。12月15日データにはquantity 2/3が含まれないため、同じ検査は未実施。本番コード変更なし。詳細はvalidation/neptune-station-followup-2027-12-08.md。


- 2026-12-08追加：2027-12-15 08:30〜10:30 UTCのHorizons quantity 2/3/31/45/46/47（地心・Neptune 899・1分間隔）を受領。09:06 UTCを中心にquantity 2の09:04〜09:08位置差分から速度を計算し、quantity 3平均値と比較。東西は位置差分-0.0423897、quantity 3 -0.0410780秒角/時（差-0.0013117）、南北は位置差分+0.0981180、quantity 3 +0.0986710秒角/時（差-0.0005530）、残差ベクトル約0.0014235秒角/時。2〜30分窓でも約0.00135〜0.00143で安定し、同じ12月のquantity 45/46残差約0.01481の約10分の1。7月9日のquantity 2/3残差約0.01691とは大きく異なるため、日付・フレーム・速度規約等に依存する可能性があり、quantity 3の一律な不一致とは結論しない。Swiss Ephemerisの真黄道傾斜角による簡易変換ではquantity 2からの黄経3.852626927°、黄緯-1.432630648°、quantity 31との差は約+0.1153秒角・+0.3101秒角。ただしEOP予測範囲外のため完全な座標変換検証ではない。quantity 31の7桁丸めも1分精度の留時刻検証には不足。本番コード変更なし。詳細はvalidation/neptune-station-followup-2027-12-08.md。


- 2026-12-09: JPL Horizons現行マニュアル（Version 4.98d, 2025-11-21）でquantity 2/3/31/45/46の定義を再確認。quantity 2はEOP補正付きIAU76/80真赤道・真春分点-of-dateの見かけRA/DEC、quantity 3は非慣性の同日付座標系に対する見かけRA/DEC角速度（arcsec/hour、RA成分はcos(DEC)倍）、quantity 31は見かけ黄道-of-date経度・緯度。quantity 45/46はICRF等の慣性座標系であり、2/3と区別する。7月9日と12月15日のquantity 2/3残差（約0.01691対約0.00142秒角/時）の差の原因は未解決。公式定義の確認だけで原因を断定せず、Horizons不具合とも結論しない。本番コード変更なし。詳細はvalidation/neptune-station-followup-2027-12-08.md。


- 2026-12-09: 2027-12-15の元Horizons 121行データを再解析し、09:06 UTC中心の同一4/10/20/30分窓でquantity 2/3と45/46を比較。Q2/3残差は約0.00142秒角/時で安定、Q45/46残差は約0.01481秒角/時で安定。Q3とQ46の速度出力自体はほぼ同値だが、Q2位置系列とQ45位置系列の時間微分は約(+0.01226,+0.00540)秒角/時異なる。日付依存座標フレームの時間変化が比較に大きく影響することを示す。7月のQ45/46値は別時間幅の概算であり厳密比較ではない。Swiss Ephemerisのnutation角速度は7月と12月で大きく異なり、east成分の季節差と同程度のスケールを示すため、IAU76/80歳差・章動フレームの瞬間角速度を有力仮説として調査継続。ただし完全な行列微分による検証前で、原因確定ではない。両日とも同一EOPファイルの予測範囲外で、Horizonsは最後の予測値を定数使用。本番コード変更なし。詳細はvalidation/neptune-station-followup-2027-12-08.md。


- 2026-12-09追加：2027-07-09 21:30〜23:30 UTCのHorizons元データ121行（地心・Neptune 899・1分間隔、quantity 2/3/31/45/46/47）を再解析。22:41 UTC中心の同一2/4/10/20/30分窓で位置差分と速度列を比較。Q2位置−Q3残差は各窓で約0.01681〜0.01687秒角/時、Q45位置−Q46残差は約0.01391〜0.01397秒角/時と安定し、差分幅が主因ではないことを確認。4分窓の残差ベクトルはQ2/3が(+0.015540,+0.006536)、Q45/46が(+0.012862,+0.005444)秒角/時。7月Q45/46残差は12月の約0.01481と近い一方、Q2/3残差は12月の約0.00142より大きい。したがって季節差は主にQ2/3ペアに現れ、両ペア共通の季節変化とは言えない。7月データのEOP予測は2027-03-05までで観測日より前。IAU76/80フレーム行列の時間微分とEOP処理の再現が次の検証課題。原因未確定、Horizons不具合とは結論しない。quantity 31の7桁丸めでは1分精度の留時刻は未検証。本番コード変更なし。詳細はvalidation/neptune-station-followup-2027-12-08.md。


- 2026-12-09追加：2027-07-09と2027-12-15のHorizons元データ各121行を用い、SOFA/ERFA準拠のIAU1976歳差行列PとIAU1980章動行列NからPN=N×Pを構成。各時刻のQ45 apparent ICRF RA/DEC単位ベクトルを時変PN行列で真赤道・真春分点-of-dateへ変換し、Q2位置列と同一2/4/10/20/30分窓で微分比較した。変換後のQ45とQ2の速度差ベクトル大きさは7月で0.0000037〜0.0000955、12月で0.0000114〜0.0000518秒角/時。4分窓では7月0.0000262、12月0.0000114秒角/時。Q2−変換後Q45の位置差は各121行でほぼ一定（7月平均(-0.10500472,-0.04646312)、12月(-0.10528793,-0.04626642)秒角、各成分の標準偏差は約0.0014〜0.0016ミリ秒角）。時変IAU76/80フレーム変換がQ2/Q45の季節的な速度差を高精度に説明する強い結果。行列時間微分は10〜600秒の数値差分幅で安定。なおHorizonsがEOP予測範囲外で保持する最終dPsi/dEpsilon等の定数補正、および明示的なICRF-J2000フレームバイアスは今回の行列に含めておらず、約0.115秒角の定常位置オフセットは未解明。原因をHorizons不具合とは結論しない。quantity 31の1分精度の留時刻は未検証。本番コード変更なし。次は真黄道-of-dateへの時変回転・真黄道傾斜角の時間微分を加え、quantity 31黄経速度のゼロ点を検証する。詳細はvalidation/neptune-station-followup-2027-12-08.md。


- 2026-12-09追加：quantity 31再構成の初回検証。Horizonsのquantity 2（EOP補正IAU76/80真赤道・真春分点-of-date）RA/DEC位置を、各時刻のIAU80平均黄道傾斜角（TT）で黄道座標へ変換。quantity 31との差は2時間121行でほぼ定数（7月：黄経+0.144395秒角、黄緯+0.682563秒角；12月：黄経+0.114063秒角、黄緯+0.307086秒角）。真黄道傾斜角より平均黄道傾斜角のほうがquantity 31位置と良好に一致。変換後quantity 2黄経位置列を±30/45/60分の二次フィットで微分ゼロ点推定すると、7月約22:43:15 UTC、12月約09:05:37 UTCで窓幅間のばらつきは1秒未満。ただしMoshier/Astrodienst既知値（7月22:41:02/22:41:15、12月09:06:21）と約+2分/-43秒ずれ、現段階では暫定再構成にすぎない。quantity 31の7桁黄経は7月22:22–23:05、12月08:51–09:21で同じ極値表示が続き、1分精度を直接検証できない。Q3速度列を黄経速度に変換した値は、Q2位置微分と7月約0.01686、12月約0.00142秒角/時ずれ、既知のQ2/Q3不整合を再確認。原因はEOP保持補正・黄道/春分点フレームの再現不足、見かけ位置規約差など未特定。次はHorizonsのEOP最終定数を含む正確な黄道-of-date基底を再現し、Q2とPN変換Q45双方でゼロ点を照合。本番コード変更なし。詳細はvalidation/neptune-station-followup-2027-12-08.md。


- 2026-12-09追加：Horizonsの将来日時EOP処理について、JPL Horizonsマニュアルの説明（EOP予測期間外では最後の予測値を定数として使用）を次回検証の前提として整理。JPL EOP2公開アーカイブを確認し、2026-12-08公開候補 `261208_190003-marge_eop2.long` を発見。ただし、Horizonsヘッダーの内部ファイル名 `eop.261208.p270306` と公開EOP2ファイルが同一形式・同一内容であることは未確認。ファイル名の日付が一致することだけで同一性を断定しない。Swiss EphemerisのJPLHORA/JPLHOR関連機能とIERS EOPデータも、Horizonsとの比較に使える候補として調査対象に追加したが、実環境での動作・必要ファイル・フラグの効果は未検証。次回は公式仕様とデータ形式を確認し、JPL EOP2とIERSデータを区別して必要な補正量を抽出できるか調べる。本番コード変更なし。

- 2026-12-11: Swiss Ephemeris公式ソース（aloistr/swisseph commit e28c265）を確認。真正のSEFLG_JPLHOR再現にはJPLバイナリ暦に加え、IERS EOP C04 IAU1980を`eop_1962_today.txt`、USNO finals.allを`eop_finals.txt`としてephemeris pathに置く必要がある。EOP補正がない場合やJPLバイナリ暦でない場合、JPLHORは近似モードへフォールバックする。ローカルpyswisseph 2.10.03でJPLHORを要求した試行は戻り値flags 524548（Moshier + JPLHOR_APPROX）となり、DE441/JPLHOR結果ではないことを確認。公式Swiss Ephemeris README（2026-04-14更新）は圧縮`.se1`惑星ファイルがDE441から再構築されたと説明。これを使ったSWIEPH対Moshier比較を別ブランチ`validation/swisseph-de441-station`に準備。検証スクリプトと手動実行GitHub Actions workflowを追加したが、workflowは未実行であり数値結果は未取得。JPLHORとDE441由来圧縮SWIEPHを混同しない。詳細はvalidation/swisseph-jplhor-eop-requirements-2026-12-11.md。main・本番コードは変更なし。

- 2026-12-11追加：GitHub Actions run 2（commit `bffae65705b89286c825c17cd2be5767b9303dfa`）が成功。pyswisseph 2.10.3.2で公式 `aloistr/swisseph` の `sepl_18.se1` を読み込み、SWIEPHフラグ（速度込み258）とアクティブファイル名を検証。Swiss EphemerisはDE番号441、ファイル範囲JD 2378496.5〜2597651.3591467496を報告。DE441由来圧縮SWIEPHの地心見かけ黄経速度ゼロ点は2027-07-09 22:41:13.792 UTC、2027-12-15 09:06:20.320 UTC。Moshierは22:41:01.685、09:06:20.298 UTCで、差はそれぞれ+12.107秒、+0.022秒。Astrodienst参照時刻との差はSWIEPHで-1.208秒、-0.680秒。ただしSwissの標準SWIEPH計算でありJPLHORではない。Horizonsと対象中心・見かけ位置補正・座標規約を揃えた独立比較は未完了。1分精度達成とは結論しない。本番コード変更なし。詳細はvalidation/neptune-station-followup-2027-12-08.md。

- 2026-12-11追加：GitHub Actions run 8（run ID `48684834135`）で3方式の同時刻比較が成功。成果物は `neptune-station.json` と `three-way-neptune-comparison.json`。DE441由来SWIEPH留時刻におけるSWIEPH−Moshier黄経差は7月+0.396467″、12月+0.380959″で、各12時間窓内でもほぼ一定。一方、留時刻での速度差は7月+0.000011613″/h、12月−0.0000000786″/h。AE−SWIEPH黄経差はそれぞれ約+11.230″、+11.080″で、黄緯差も約+9.31″、+9.17″規模。ほぼ一定の位置差だけでは留時刻差を説明できず、速度差と留付近の非常に浅い速度勾配が重要。AEの速度差は7月約+0.000495″/h、12月約−0.002151″/h（AE−SWIEPH）で、AEの留時刻を直接高精度で再計算する必要あり。フレーム原因は未確定、JPLHOR比較ではない。本番コード変更なし。詳細はvalidationレポート。


- 2026-12-11追加：EQJ位置・速度比較スクリプトの監査で、Swissの`swe.calc`呼び出しに`FLG_SPEED`が欠け、解析速度がゼロで返っていた不具合を発見。run 29の速度比較結果は無効として扱い、`FLG_SPEED`を追加して修正。修正版run 30（ID `48690191076`、commit `4da1423dc3dd63f7e4b1484a01c75af0f838204f`）成功。AEとSwissのEQJ位置差は中央サンプルで約14.56秒角（7月）、14.36秒角（12月）。AE−Swiss 15分数値微分の接線速度差は約0.000156、0.000181秒角/時で小さい一方、Swiss解析速度−15分数値微分にも約0.000766、0.000197秒角/時の残差が残る。15分差分の収束未確認のため、速度差の物理解釈は保留。次は差分幅1/2/5/10/15/30/60分でSwiss速度の収束を確認し、その後Swiss EQJベクトルにAEと同一の時変黄道変換を適用する。今回の修正診断でも座標変換の差し替え実験自体は未実施。run 29の速度残差はFLG_SPEED欠落のため破棄。main・本番コード変更なし。詳細はvalidationレポート。


- 2026-12-11追加：Swiss DE441 EQJベクトルにAEの時変`Rotation_EQJ_ECT(time)`を適用する検証を追加。Run 48692576309成功。Swiss計算はUTCではなくTTを使用。AEの`RotateVector`実装を確認し、行列の転置を使う列ベクトル規約で変換。Swiss変換後の留は7/9 22:48:54.060 UTC、12/15 09:37:48.321 UTC。AE留（22:49:58.348 / 09:42:40.686）との差はそれぞれ-64.288秒、-292.365秒。Swiss標準黄道留からは+7分40秒、+31分28秒移動しており、時変黄道変換が大きく寄与する証拠。ただし残差があるため単独原因ではない。行列は10秒間隔で補間、黄経速度は1分5点差分。行列補間の根精度とAE自身の同一変換自己比較は未確認。main・本番コード変更なし。詳細はvalidationレポート。


## Matched-frame AE / Swiss comparison preparation — 2026-12-11

A follow-up validation experiment was prepared on this branch. The previous Swiss-with-AE-ECT script was reviewed and a time-scale defect was found: `swe.utc_to_jd(...)` returns `(JD_ET, JD_UT1)`, but the script passed element `[1]` (UT1) to `swe.calc` while its comments claimed TT. The revised script now passes element `[0]` (TT/ET). This correction is important because Swiss planetary calculations expect ET/TT.

The AE rotation-grid exporter was also extended to emit Astronomy Engine's own apparent geocentric Neptune EQJ vector at every one-second sample, alongside the corresponding `Rotation_EQJ_ECT` matrix. The revised comparison script is designed to:

- transform both AE and Swiss DE441-derived EQJ vectors with the identical time-dependent AE ECT matrix;
- evaluate Swiss vectors at TT instants;
- use the same five-point numerical longitude derivative for both engines;
- test derivative steps of 0.5, 1, 2, 5, 10, and 15 minutes;
- report the root for each engine and the Swiss-minus-AE root-time difference.

The code changes were committed on `validation/swisseph-de441-station` (commits `2ec644666fe2adaa9e78c6d05cedc2fcf3721d41` and `3e06b1d4de68d00124c942b7bbca44ab16a76711`). **The workflow has not yet been confirmed to have run, and no numerical result from this revised experiment is available yet.** Do not treat the earlier 64-second / 292-second residuals as final: the earlier comparison used the wrong Swiss time-scale element and did not run AE's own vector through the exact same numerical pipeline.

This is validation-only. No production code or `main` branch was changed. The one-minute station-time target remains unvalidated.


- 2026-12-11追加：修正済みの同一座標変換・同一速度差分によるAE/Swiss比較をGitHub Actions run 55（ID `48697121476`、branch head `28578692daa0098d5f1a1e9c7ca412685fff4b35`）で実行し成功。Swissの時刻はUTC→TT（`swe.utc_to_jd(...)[0]`）に修正、AEとSwiss双方のEQJベクトルに同じAE `Rotation_EQJ_ECT` 時変変換を適用、同じ5点差分を使用、行列グリッドは1秒間隔。AE自身の変換自己照合は浮動小数点丸め誤差レベル（位置差は概ね1e-11秒角以下）で、行列の向き・再現性を確認。5分差分でAE留は7/9 22:49:58.348 UTC・12/15 09:42:40.690 UTC、Swiss DE441由来ベクトルの変換後留はそれぞれ22:47:45.363 UTC・09:36:38.507 UTC。差（Swiss−AE）は約-132.985秒・-362.183秒。差分幅0.5〜15分でも7月約-132.4〜-133.1秒、12月約-362.1〜-362.3秒で安定。以前の-64.288秒/-292.365秒はSwissにUT1を渡した旧実験の結果なので置き換える。今回の結果はAE座標変換の再現性を支持するが、AEの物理的正しさを証明しない。Swissの見かけ位置規約・光行時間・光行差・重力偏向・EQJ/ICRS基準系等の差は未分離で、Horizons JPLHORとの直接比較でもない。1分精度は未達成・未検証。本番コード・main変更なし。次は見かけ位置補正と基準系を一つずつ切り分ける。詳細はvalidation/neptune-station-followup-2027-12-08.md。


- 2026-12-11: Added a validation-only matched-frame Swiss convention matrix. It calculates Swiss apparent geocentric EQJ Neptune vectors with selected apparent-place flags, transforms every variant through the same one-second Astronomy Engine EQJ-to-ECT rotation grid, and solves longitude-rate zero crossings with the same five-point derivative. Initial CI run succeeded, reproducing baseline offsets near -133 s (July) and -362 s (December). Enabling gravitational deflection instead of the baseline no-deflection setting moved the roots by only about +2.4 s (July) and -2.5 s (December). The first search window was only +/-3 h and therefore returned no root for no-aberration / true-geometric variants; the search window was widened to +/-12 h in a follow-up validation commit, but that widened run's result is not yet confirmed. No-nutation in a J2000 frame is expected to have no meaningful effect. These are convention-sensitivity diagnostics, not proof of the correct Horizons convention. No production code or main changes.


- 2026-12-11: Completed the bounded matched-frame aberration control (Actions run 48700617100, success). Expanded the AE EQJ-to-ECT 1-second grid to +/-22,000 seconds and added explicit guards forbidding interpolation/extrapolation outside the grid; root search is limited to +/-5 h 30 min so the full +/-30-minute derivative stencil remains inside bounds. Compared AE GeoVector aberration on/off and Swiss FLG_NOABERR/FLG_TRUEPOS under the same AE transform and five-point derivative. At the 5-minute stencil, AE's aberration-off root is 18:43:33.025 UTC (July) and 05:32:45.387 UTC (December); Swiss no-aberration roots are 18:41:27.497 and 05:26:37.766 UTC. Thus Swiss-minus-AE residual remains -125.53 s (July) and -367.62 s (December) even with aberration disabled in both engines. Aberration shifts the station by about 4.1 hours in both engines, but the size of that shift agrees within ~7.5 s (July) / ~5.4 s (December). Swiss TRUEPOS vs NOABERR differs by only ~0.65 s / ~0.60 s, suggesting light-time's isolated root-time effect is sub-second in this setup. Enabling gravitational deflection shifts roots by +2.38 s / -2.55 s. The earlier +/-12 h run's roots outside the original +/-3 h AE grid are invalid due to matrix extrapolation and must not be used. No production code or main changes.


- 2026-12-11: Reviewed the same-run EQJ vector diagnostics from the successful bounded run. At the AE station instants, Swiss DE441-derived vs AE apparent EQJ vectors differ by about 14.56 arcsec (July) and 14.36 arcsec (December) in total angular separation; tangent-plane position differences are about 14.56 and 14.36 arcsec. The mismatch remains essentially the same when both engines have aberration disabled, so it is not explained by aberration. Comparing AE finite-difference velocity with Swiss finite-difference velocity gives tangent differences around 0.000156 arcsec/hour (July) and 0.000181 arcsec/hour (December); comparing with Swiss analytic speed is less clean because Swiss analytic-vs-FD derivative discrepancies are larger. Next: compare Swiss SWIEPH and Moshier EQJ vectors against AE at identical TT instants, then isolate planetary theory/vector pipeline and frame-bias conventions. No production/main changes.


- 2026-12-11: Extended EQJ vector diagnostics to include Swiss Moshier alongside SWIEPH DE441-derived vectors; Actions run 48701283619 succeeded. At matched instants near the July/December AE stations, SWIEPH-vs-Moshier tangent-position differences are ~0.463 / ~0.446 arcsec, while AE-vs-SWIEPH are ~14.56 / ~14.36 arcsec and AE-vs-Moshier are ~14.72 / ~14.51 arcsec. Both Swiss ephemeris modes therefore cluster closely, with the much larger residual consistently between AE and Swiss. This points toward Astronomy Engine's underlying planetary vector theory or a remaining vector/frame pipeline convention, rather than the DE441-derived file itself. Next compare with JPL Horizons vectors using explicitly matched target, observer, time scale, reference frame and aberration correction. No production/main changes.


- 2026-12-11: Independent Horizons vector reference workflow added; it requests Neptune geocentric ICRF state vectors from NASA/JPL Horizons for the exact sample instants, with LT+S and LT correction branches. First CI attempt exposed a TLIST quoting error (Horizons requires each calendar entry individually quote-wrapped); fixed by encoding each entry separately. The corrected run is still in progress and no Horizons comparison result is claimed yet.


- 2026-12-11: JPL Horizons vector reference completed successfully (Actions run 48701744789). For geocentric Neptune ICRF vectors with LT+S, at July/December AE roots the SWIEPH DE441-derived tangent-position residuals vs Horizons are only ~0.0287 / ~0.0281 arcsec; Moshier residuals are ~0.436 / ~0.420 arcsec; AE residuals are ~14.56 / ~14.36 arcsec. With aberration off (LT), AE remains ~14.59 / ~14.34 arcsec from Horizons while SWIEPH remains ~0.0287 / ~0.0281 arcsec. This independently confirms that Swiss SWIEPH is closest to Horizons at these samples and that the ~14.5 arcsec discrepancy is on the AE side, not a DE441-file issue. Horizons time inputs were UT, so sub-second UT-vs-UTC/EOP differences remain; next solve station roots directly from dense Horizons vector samples transformed by the same AE ECT matrix. No production/main changes.


- 2026-12-11: Dense independent JPL Horizons station-root workflow completed successfully (Actions run 48702133998). It samples geocentric Neptune ICRF LT+S vectors at ~10-second cadence across each station neighborhood, transforms them with the same AE EQJ-to-ECT rotation grid, and solves the same five-point longitude-rate zero. Horizons roots: 2027-07-09 22:49:28.915 UTC and 2027-12-15 09:35:22.085 UTC. Relative to matched-frame Swiss roots, Horizons is +103.552 s (July) and -76.421 s (December); relative to AE roots, -29.437 s and -438.604 s. Thus July is closer to AE and December closer to Swiss; the root cross-check does not support one uniform winner. The ~10-second sample/interpolation and Horizons UT time convention must be considered; millisecond digits are not ephemeris accuracy. One-minute accuracy is not yet demonstrated for both events. Next compare dense rate curves and frame/time-derivative conventions. Validation-only; no production/main changes.


- 2026-12-11: Completed a common-grid dense longitude-rate comparison (Actions run 48703772287, success). Horizons LT+S, Swiss SWIEPH, and exact AE apparent EQJ vectors were evaluated at the same 121 epochs (~10 s cadence), transformed through the same AE EQJ-to-ECT matrix grid, and differentiated with the same five-point stencil. July roots: Horizons 22:49:28.914, Swiss 22:47:46.722, AE 22:49:58.366 UTC; 20-minute rate-curve RMS vs Horizons is Swiss 0.00009769 and AE 0.00002793 arcsec/hour (AE closer). December roots: Horizons 09:35:22.084, Swiss 09:36:38.561, AE 09:42:40.574 UTC; RMS is Swiss 0.00007548 and AE 0.00043279 arcsec/hour (Swiss closer). At the Horizons root, signed Swiss/AE speed residuals are -0.0000978521/+0.0000277685 arcsec/hour in July and -0.0000755448/-0.0004326748 in December. This confirms a seasonal reversal; neither engine is uniformly closer. One-minute accuracy remains unproven. A missing SWEPH_PATH in the first version of the new helper was corrected before this successful run. Validation-only; no production/main changes.


- 2026-12-11: Independently checked the AE EQJ-to-ECT rotation against Horizons observer quantity 31 using Horizons geocentric ICRF LT+S vectors at 121 common epochs per event (Actions run 48706286658, run 112, success). Horizons vectors transformed through the AE matrix agree with Horizons q31 at RMS 0.07244 arcsec longitude / 0.00483 arcsec latitude (July) and 0.05794 / 0.00283 arcsec (December). AE's own apparent vectors, through the same matrix, remain ~11.28 / 9.30 arcsec (July) and ~11.13 / 9.15 arcsec (December) away in longitude / latitude. This strongly argues against a gross AE ECT matrix error as the cause of the ~14.5 arcsec vector residual; investigate AE's underlying apparent planetary vector/frame conventions next. The small ~0.06–0.07 arcsec Horizons-vector vs q31 longitude offset is not explained by q31 decimal quantization alone and remains a frame/apparent-place convention caveat. Position-only check; matrix time derivative and one-minute station accuracy remain unvalidated. Validation-only; no production/main changes.


- 2026-12-11: Added validation-only `validation/neptune-vector-component-comparison.py`. It requests 121 common geocentric Neptune epochs from JPL Horizons (target 899, Earth geocenter 500@399, ICRF, LT+S), evaluates Swiss SWIEPH vectors at the same UTC instants converted to TT, and reuses the dense Astronomy Engine EQJ vectors. Every position vector is transformed through the same interpolated AE EQJ-to-ECT matrix before reporting X/Y/Z residuals. Position-derived X/Y/Z velocities are computed with the same five-point stencil on the shared 10-second grid. Horizons native vector velocity is retained as metadata only and is not treated as the derivative of the apparent position series. Added this diagnostic to the validation Actions workflow. The script and workflow wiring are committed, but the new Actions run/result has not yet been verified. Coordinate-frame realization (ICRF vs EQJ) and Horizons UT convention remain explicit caveats; no production code or main changes. One-minute station accuracy remains unproven.


- 2026-12-11: Component-wise vector comparison completed successfully in GitHub Actions run 119 (ID 48709382637; artifact `swisseph-neptune-station-comparison`). For 121 common 10-second epochs per event, Swiss SWIEPH vs Horizons position tangent-RMS is 0.03048 arcsec (July) / 0.03036 arcsec (December); component RMS residuals (X/Y/Z, AU) are July (-1.84e-6, +2.37e-6, -3.20e-6), December (-1.90e-6, +2.45e-6, -3.07e-6). AE vs Horizons tangent-RMS is 28.15 arcsec (July) / 22.20 arcsec (December); component RMS residuals are July (+0.003287, +0.002007, +0.001250) AU and December (-0.002504, +0.001428, +0.001376) AU. At the selected central epochs AE-minus-Swiss is approximately (+0.003289,+0.002004,+0.001254) AU (July) and (-0.002502,+0.001425,+0.001379) AU (December), showing a seasonal X-sign reversal. Position-derived velocity component RMS residuals vs Horizons are AE X/Y/Z = (1.140e-5,2.140e-6,1.636e-7) AU/day (July) and (1.097e-5,1.318e-6,4.057e-7) (December); Swiss vector RMS is ~5.31e-7 AU/day in both windows. Important caveat: Horizons vectors are requested in ICRF, whereas Swiss/AE inputs are EQJ; the script currently applies the AE EQJ-to-ECT matrix directly to the Horizons ICRF vector without an explicit ICRF-to-EQJ frame-bias step. This is a small but real frame inconsistency and must be corrected before treating sub-arcsecond Swiss/Horizons residuals as a fully frame-matched result. Horizons TIME_TYPE=UT vs UTC/EOP is another caveat. The large AE residual and seasonal X sign change are robust observations in this current pipeline, but their precise physical attribution remains open. No production/main changes; one-minute station accuracy remains unproven.
