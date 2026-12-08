# Neptune station frame investigation — 2027

最終更新: 2026-12-08

## 目的

2027年の海王星の逆行開始・順行開始時刻を、外部天文暦に対して1分以内で再現するため、JPL Horizonsのquantity 45/46（見かけICRF赤経・赤緯とその角速度）からquantity 31（見かけ黄道-of-date経度・緯度）への座標変換と、留時刻の速度ゼロ点を調査する。

本レポートは検証記録であり、本番コードは変更していない。

## 重要な仕様確認

JPL Horizonsの公式マニュアルによると、Horizonsの「true-of-date」座標系はIAU 1976歳差・IAU 1980章動を基礎とし、現代の期間ではGPS観測に基づく日次の補正を加える。また、observer tableの「ecliptic of date」は時間変化する座標系である。

Swiss Ephemerisの公式資料は、Horizonsの見かけ位置を再現する方式について、IAU 1976/1980に日次の天球極オフセット（delta_psi、delta_epsilon）を加えると説明している。EOPデータがあれば `SEFLG_JPLHOR` で高精度に再現でき、データがない場合は `SEFLG_JPLHORA` の近似方式にフォールバックする。将来日時については、利用可能なEOPデータの最後の値を使う仕様が記載されている。

したがって、quantity 45/46からquantity 31を再構成する際に必要なのは、単純な固定J2000黄道への回転ではない。少なくとも次を一致させる必要がある。

1. IAU 1976歳差とIAU 1980章動。
2. Horizonsが適用するdelta_psi / delta_epsilonのEOP補正。
3. 日付とともに回転する黄道-of-date座標系の時間微分。
4. quantity 45/46の見かけICRF方向・角速度と、quantity 31の座標時刻・定義の整合。

参考:
- [JPL Horizons manual — reference frames and ecliptic of date](https://ssd.jpl.nasa.gov/horizons/manual.html)
- [Swiss Ephemeris programming interface — JPL Horizons positions](https://www.astro.com/swisseph/swephprg.pdf)
- [Swiss Ephemeris general documentation](https://www.astro.com/swisseph/swisseph.htm)

## 2027年データのEOP範囲

ユーザー提供のJPL Horizons出力は、次のEOPファイルを報告している。

- 2027-07-09: `eop.261207.p270305`
- 2027-12-15: `eop.261207.p270305`
- データ実測は2026-12-07まで、予測は2027-03-04付近まで。

両対象日はEOP予測の終端より後にある。Swiss Ephemerisの公開仕様では、将来日時には利用可能なEOPデータの最後の値を使うと説明されている。ただし、Horizonsがこの出力に用いたファイルの最終行のdelta_psi / delta_epsilon値は、今回のユーザー提供表だけからは取得できていない。よって、その数値を用いた完全なフレーム再現はまだ実施できていない。

## Swiss Ephemerisによる補助試験

ローカル環境のpyswisseph 2.10.03で、海王星の地心見かけ黄経速度のゼロ点を再計算した。時刻はUTC。二分探索の数値停止条件は0.01秒未満。

| モード | 2027-07-09 逆行開始 | 2027-12-15 順行開始 |
|---|---:|---:|
| Moshier + SPEED | 22:41:01.922 | 09:06:20.684 |
| JPLHORを要求したがDE441ファイルがなくJPLHORAへフォールバック | 22:41:00.969 | 09:06:19.376 |
| Astrodienst掲載参照時刻 | 22:41:15 | 09:06:21 |

JPLHOR要求時の戻りフラグは `524548` で、実際に返されたフラグは `FLG_JPLHORA + FLG_SPEED + FLG_MOSEPH`。つまり、この試験はDE441を使ったJPLHOR照合ではなく、Moshierを基礎としたJPLHORA近似の試験である。

この比較から言えること:
- JPLHORA近似フレームを要求しても、今回の留時刻はMoshier単独から約1.0秒（7月）・約1.3秒（12月）しか動かなかった。
- したがって、今回観測している数十分単位のAstronomy Engineとの差を、IAU76/80フレーム補正だけで説明する根拠はない。
- MoshierはAstrodienst掲載時刻と約13.1秒・約0.3秒差である。ただし、Astrodienst掲載値の生成に使われた暦・フラグは未確定であり、この近さだけで独立したDE441検証が完了したとは言えない。
- JPLHORAフォールバックはJPLのDE441惑星位置そのものを使っていないため、JPL Horizons station時刻の代替基準にはならない。

## 現時点での結論

1. 以前のJ2000固定黄道への変換値は、Horizons quantity 31のstation判定には直接使えない。座標系の時間変化とEOP補正を含まないためである。
2. quantity 31の7桁表示は留付近で長い平坦区間を生み、1分精度のゼロ点推定には不足する。
3. quantity 45/46を使う場合は、Horizonsと同じ日付フレーム変換を再現してから速度を求める必要がある。
4. 実用上の次の最短ルートは、DE441データと対応するEOPデータを備えたSwiss Ephemerisの`SEFLG_JPLHOR`を基準計算として利用し、同じ時刻の黄経・黄経速度・station rootを比較すること。現環境ではDE441ファイルがないため、まだ実施できていない。
5. 本番のAstronomy Engineを置き換える判断は保留する。

## 次の作業

- HorizonsのEOPファイル `eop.261207.p270305` の実体または最終delta_psi / delta_epsilon値を入手し、2027年対象日の扱いを確定する。
- DE441を使うSwiss Ephemeris JPLHORモード、または同等のIAU76/80 + EOPフレーム変換を用意する。
- quantity 45/46から再構成した黄経・速度が、quantity 31と表示精度・定義の範囲で一致することを確認する。
- その後、JPL基準の速度ゼロ点を2027年7月・12月で求め、Astronomy EngineおよびMoshierと比較する。
- 同じ手順を他惑星・別年にも広げ、逆行・順行時刻1分以内の目標を検証する。

## 精度目標の状態

**逆行・順行時刻の1分以内精度は未達・未保証。** 数値探索の細かさではなく、独立した基準暦と同じ位置・速度・座標系を用いていることを確認してから達成判定する。
