# CHANGELOG

このファイルには、利用者に影響する機能変更と、開発・検証方針に関わる重要な変更を新しい順に記録する。

## [Unreleased]
- 2026-12-11: Corrected matched-frame AE / Swiss DE441-derived Neptune station comparison completed successfully (GitHub Actions run 48697121476, run 55). Swiss time input fixed to TT; both engines' EQJ vectors passed through the same 1-second-grid AE ECT transform and same five-point derivative. AE transform self-check agrees to floating-point roundoff. Swiss-minus-AE station roots are -132.985 s (July) and -362.183 s (December), stable across 0.5–15 minute derivative steps. This supersedes the earlier -64.288 s / -292.365 s result, which used UT1 for Swiss and was not a matched AE self-comparison. The residual remains unexplained; no one-minute accuracy claim, no production/main changes. See validation report.
- 2026-12-11: Prepared a matched-frame AE / Swiss DE441 Neptune station comparison on `validation/swisseph-de441-station`. Corrected a time-scale defect in the prior transform script: use `utc_to_jd(...)[0]` (TT/ET), not `[1]` (UT1), for `swe.calc`. Extended the AE one-second rotation grid to include AE's own EQJ Neptune vectors and updated the comparison to transform AE and Swiss vectors with the same matrix and identical numerical derivative steps (0.5–15 minutes). Commits: `2ec6446`, `3e06b1d`. Workflow execution and numerical results are still pending; previous 64 s / 292 s residuals are not final because the old script used the wrong time-scale element and lacked a matched AE self-comparison. Validation-only; no production code or main changes.
- 2026-12-09: Horizons quantity 2 apparent RA/DEC位置からIAU80平均黄道傾斜角を用いてquantity 31黄道-of-date座標を再構成。位置差は各2時間サンプルでほぼ一定だが、二次フィットによる暫定ゼロ点（7月22:43:15、12月09:05:37 UTC）はMoshier/Astrodienst基準と約+2分/-43秒ずれたため、正確なフレーム/EOP再現は未完了。quantity 31の7桁丸めは極値付近で長いplateauとなり、1分精度の直接検証には不足。原因未確定、本番コード変更なし。詳細はvalidation/neptune-station-followup-2027-12-08.md。
- 2026-12-09: 2027-07-09と2027-12-15のHorizons Q45 apparent ICRF位置列を、SOFA/ERFA準拠IAU1976/1980の時変PN行列でQ2の真赤道・真春分点-of-dateへ変換し、Q2位置微分と比較。2〜30分窓で速度残差は概ね0.000004〜0.000096秒角/時まで縮小し、季節的なQ2/Q45速度差を座標フレームの時間変化で説明できる強い結果を得た。保持EOP補正とICRF-J2000バイアスは未適用で定常位置オフセットは残る。次は真黄道-of-dateへの時変変換を実施。製品コード変更なし。詳細はvalidation/neptune-station-followup-2027-12-08.md。
- 2026-12-09: 2027-07-09のHorizons 121行データを用い、22:41 UTC中心の同一2〜30分窓でquantity 2/3と45/46を再比較。Q2/3残差は約0.01681〜0.01687、Q45/46残差は約0.01391〜0.01397秒角/時で安定。7月Q45/46残差は12月値と近い一方、Q2/3残差は12月より大きく、季節差が主にQ2/3ペアに現れることを記録。IAU76/80フレーム行列の時間微分とEOP処理の再現が次の課題。原因未確定、製品コード変更なし。詳細はvalidation/neptune-station-followup-2027-12-08.md。
- 2026-12-09: 2027-12-15のHorizons quantity 2/3と45/46を同一4〜30分窓で再解析。残差がそれぞれ約0.00142と0.01481秒角/時で安定すること、位置系列の微分差から日付依存フレームの時間変化が重要と考えられることを検証レポート・進捗に記録。季節的なnutation角速度との関連は仮説段階。7月データの同一窓比較とIAU76/80フレーム行列微分が次の課題。製品コード変更なし。
- 2026-12-09: JPL Horizons現行マニュアルでquantity 2/3/31/45/46の座標系・速度定義を照合。quantity 2/3はEOP補正付き日付依存真赤道系の位置・速度、quantity 31は日付依存黄道の見かけ位置、45/46は慣性ICRF等と整理。7月と12月のquantity 2/3残差差の原因は未解決として検証レポート・進捗に追記。製品コード変更なし。
- 2026-12-08: 2027-12-15のHorizons quantity 2/3を追加監査。09:06 UTC付近の位置差分とquantity 3の残差は約0.00142秒角/時で、7月9日のquantity 2/3残差約0.01691とは大きく異なること、簡易黄道変換はEOP未検証であることを記録。原因未確定、製品コード変更なし。

- 2026-12-08: 2027-07-09のHorizons quantity 2/3/31/45/46/47を追加監査。quantity 2の位置差分とquantity 3速度に約0.01691秒角/時の残差を確認し、12月のquantity 45/46で見られた不一致と同規模であることを検証レポートと進捗に記録。原因は未確定、製品コード変更なし。
- 2026-12-08: 海王星の留時刻をpyswisseph 2.10.03で再計算。JPLHOR指定はJPL暦ファイル不在によりMoshierへフォールバックしたため、DE441照合とは扱わないこと、quantity 45/46のIAU76/80黄道-of-date時変変換が未完了であることを検証レポートに記録。製品コード変更なし。
- 2027-12-15のJPL Horizons ID 8（DE441 Neptune Barycenter）とID 899（Neptune physical center / nep098_merged）の地心見かけ黄道座標151点を比較し、差分・丸めによる停滞区間・EOP予測範囲の注意点を検証レポートに記録。位置の近似一致を留時刻精度の証明として扱わない方針を明記。
- JPL Horizonsマニュアルでquantity 31（apparent ecliptic-of-date position）とquantity 2/3（apparent RA/Dec rates）の定義・単位を再確認。RA/Dec ratesを黄経速度として直接使用しないことを検証記録に追加。
- DE441海王星系重心の高精度RA/DECから黄経速度ゼロ点を推定する初回解析を記録。2027-07-09逆行開始は暫定22:41:29 UTC（平均黄道傾斜角による近似変換）。
- JPL Horizons診断リンクをquantity 2,3,31およびEXTRA_PREC=YESに更新し、DE441黄経の高精度再取得と角速度の補助確認に対応。
- 2027-07-09のDE441生データを検証記録に追加。7桁丸めで黄経最大表示が22:23〜23:00に平坦化するため、現データだけでは留時刻を確定できないと記録。
- 海王星診断ページのJPL Horizons自動fetchを廃止し、ID 8（DE441海王星系重心）とID 899（海王星中心）の公式API直接リンクを表示する方式に変更。
- DE441照合に向け、JPL Horizons診断の対象を海王星惑星中心ID 899からDE441基盤の海王星系重心ID 8へ修正。quantity 31の見かけ地心黄経データを取得する設定とし、惑星中心・系重心の違いを検証記録に明記。
- 海王星のMoshier同一時刻サンプルを追加。Astronomy Engineの留時刻候補におけるMoshier速度を計算し、両方式の速度ゼロ点自体が異なることを確認。黄経差が極小でも留時刻は一致しないため、速度関数の比較が必要と記録。
- 海王星の留時刻差の原因調査で、Astronomy Engineの光行時間・光行差・真黄道座標変換が既に有効であること、Astrodienst側のSwiss Ephemerisが2026年5月以降DE441を基礎とすることを公式資料で確認。Moshierの一致をAstrodienstの計算方式の証明としないよう検証レポートと進捗を補足。
- プロジェクトの中心体験を「今日のポイント」と「時間ごとの運勢」からなる時間帯別予報としてPROJECT_OVERVIEW.mdに明記。
- 海王星2027年の留時刻について、pyswisseph 2.10.03のMoshier方式による追加照合結果をvalidation/neptune-station-moshier-crosscheck-2027.mdに記録。Astrodienst掲載時刻と約13秒・約0.3秒差で一致したが、独立したJPL DE441等との照合は未完了で、本番計算方式は変更していない。
- 上記の追加検証結果と残課題をPROGRESS.mdに反映。
- プロジェクトの目的・世界観・基本方針をPROJECT_OVERVIEW.mdに整理。
- 現行実装と完成目標を区別した仕様をSPECIFICATIONS.mdに整理。
- 実装済み項目、検証結果、未解決課題、次の作業をPROGRESS.mdに整理。
- 変更履歴の記録場所としてCHANGELOG.mdを追加。

## 既存実装の主な履歴（記録可能な範囲）
- Astronomy Engineを使うブラウザー向け天体位置計算モジュールを整備。
- 8惑星の逆行・順行検出、アスペクト検出、月のボイドタイム検出を実装。
- 太陽星座基準のWhole Sign Solar Houses、運勢スコア、解釈・助言生成モジュールを整備。
- 天体位置・星座移動・逆行再通過等の検証ページとJSONレポートを追加。
- VSOP87Aを使った比較実験を実施。現時点では本番採用を決定していない。
- 2027年海王星の順行開始時刻について、参照暦との差が残ることを確認し、原因調査を継続中。

注: 既存実装の正確なコミット日時・変更単位を完全には再構成していないため、上記は機能の概要であり、網羅的なコミット履歴ではない。正確な変更日時・差分はGitのコミット履歴を参照する。

- 2026-12-08: 高精度Horizons quantity 45/46の位置・速度整合性を追加監査。2027-12-15の151行について、quantity 45位置の30分差分とquantity 46速度に約0.01481秒角/時の系統差を確認。年周光行差の時間変化と整合する診断結果だが、公式マニュアルの説明との不一致は未解決。quantity 47はquantity 46と整合。quantity 31の最小表示値は08:51–09:21 UTCで平坦。製品コード変更なし。
- 2026-12-11: Added validation-only `swiss-ae-frame-flag-matrix.py` and wired it into the Neptune Actions workflow. Swiss EQJ apparent vectors are transformed through the same AE EQJ-to-ECT matrix grid and differentiated with the same five-point stencil across flag variants. Initial CI run reproduced baseline residuals (-132.98 s July, -362.18 s December); enabling gravitational deflection shifted roots by only about +2.4 s / -2.5 s. No-aberration and true-geometric roots fell outside the initial +/-3 h search, so the search was widened to +/-12 h; follow-up result remains unverified. Validation-only; no production/main changes.
- 2026-12-11: Completed bounded matched-frame aberration/light-time controls (Actions run 48700617100, success). AE's 1-second EQJ-to-ECT grid widened to +/-22,000 s with hard no-extrapolation guards; station search +/-5 h 30 min keeps the derivative stencil in bounds. AE aberration-on/off roots shift by about 4.1 h; Swiss no-aberration vs AE no-aberration residual remains -125.53 s (July) / -367.62 s (December), so aberration does not explain the multi-minute residual. Swiss TRUEPOS vs NOABERR shifts roots by only ~0.65 s / ~0.60 s; gravitational deflection contributes ~+2.38 s / -2.55 s. Prior +/-12 h results outside the smaller AE grid are invalidated due to extrapolation. Validation-only; no production/main changes.
- 2026-12-11: Same-run EQJ diagnostics show AE-vs-Swiss DE441-derived tangent position differences ~14.56 arcsec (July) / ~14.36 arcsec (December), essentially unchanged with aberration off. Matched-FD tangent-velocity differences are ~0.000156 / ~0.000181 arcsec/hour. Next isolate Swiss SWIEPH vs Moshier EQJ vectors and frame-bias/vector-theory differences. Validation-only; no production/main changes.
- 2026-12-11: Added Swiss Moshier EQJ vector comparison alongside SWIEPH DE441-derived vectors (Actions run 48701283619, success). SWIEPH-vs-Moshier tangent-position differences are ~0.463 arcsec (July) / ~0.446 arcsec (December), while AE differs from both by ~14.5 arcsec. This points toward AE's vector theory or a remaining vector/frame pipeline convention, not the DE441-derived file itself. Next: independent JPL Horizons vector comparison. Validation-only; no production/main changes.
- 2026-12-11: Added JPL Horizons independent Neptune vector reference (geocentric ICRF; LT+S and LT branches). Fixed TLIST calendar input after first API attempt rejected combined quoting; corrected CI run pending. No Horizons comparison numbers claimed yet.
- 2026-12-11: JPL Horizons geocentric ICRF vectors independently confirm SWIEPH is closest at sampled instants (tangent position residual ~0.028 arcsec) while AE differs ~14.5 arcsec; Moshier differs ~0.42 arcsec. Same pattern in LT+S and LT branches. Horizons time inputs use UT, leaving sub-second UT-vs-UTC limitations. Next derive station roots from dense Horizons vectors. Validation-only; no production/main changes.

- 2026-12-11: Completed dense JPL Horizons Neptune station-root cross-check (Actions run 48702133998). LT+S geocentric ICRF vectors sampled every ~10 s and transformed through the same AE ECT matrix grid yield roots at 22:49:28.915 UTC (July) and 09:35:22.085 UTC (December). Horizons-minus-Swiss offsets are +103.552 s / -76.421 s; Horizons-minus-AE offsets are -29.437 s / -438.604 s. July is closer to AE, December to Swiss; no uniform winner. The one-minute target is not yet demonstrated for both events. Validation branch only; no production/main changes.

- 2026-12-11: Added and completed common-grid dense Horizons / Swiss SWIEPH / Astronomy Engine longitude-rate comparison (Actions run 48703772287). All three vectors use identical 10-second epochs, the same AE EQJ-to-ECT transform and the same five-point derivative. July RMS rate-curve differences vs Horizons: AE 0.00002793, Swiss 0.00009769 arcsec/hour; December: Swiss 0.00007548, AE 0.00043279 arcsec/hour. AE is closer in July; Swiss is closer in December. This confirms a seasonal reversal, not a uniform winner. One-minute accuracy remains unproven; validation branch only, no production/main changes.

- 2026-12-11: Completed independent AE EQJ-to-ECT frame check against Horizons observer quantity 31 (Actions run 48706286658, success). Horizons LT+S ICRF vectors transformed with AE's matrix agree with Horizons q31 to ~0.058–0.072 arcsec longitude and ~0.003–0.005 arcsec latitude RMS. AE's own apparent vectors remain ~11.1–11.3 arcsec longitude and ~9.1–9.3 arcsec latitude from q31. The matrix is therefore unlikely to explain the ~14.5 arcsec AE/Horizons vector mismatch; investigate AE vector model/apparent-place conventions. A small ~0.06–0.07 arcsec longitude offset in the Horizons-vector control remains unexplained beyond printed-angle rounding. Position-only validation; derivative and one-minute station-time accuracy not proven. Validation branch only; no production/main changes.
