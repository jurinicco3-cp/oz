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

## 現時点の判断
1. 既存の二分探索（1秒幅）や5点差分の刻み幅だけが約30〜37分差の原因とは考えにくい。根の探索精度を上げても、元の黄経・速度モデルの差は解消しない。
2. 章動・年周光行差を含む apparent position の条件を揃えることは必須。補正を省くとステーション時刻が大きく変わる。
3. Moshier が Astrodienst の公開時刻に非常によく一致したが、Astrodienst資料がこのケースでMoshierを使用したと断定はできない。また、MoshierはJPL DE404近似であり、これだけで本番採用や1分精度達成を判断しない。
4. 次の決定的な照合は、JPL Horizons（可能なら DE441）から同じ観測条件の地心見かけ黄経を取得し、黄経速度のゼロ点を独立に求めること。ブラウザーからのAPI取得失敗は未解決のまま。

## 次の作業
- JPL Horizons の DE441 相当の出力を別経路で取得し、両ステーション周辺の黄経・速度を比較する。
- Swiss Ephemeris の SWIEPH（DE441データファイル利用時）と Moshier を分けて比較できる環境があれば追加検証する。
- Neptune だけでなく、他の外惑星の留時刻でも同じモデル差が生じるか検証する。
- 原因が特定できるまでは、本番計算コードに時刻補正を追加しない。

## 参考資料
- Astrodienst Neptune planetary phenomena: https://www.astro.com/swisseph/ae/neptune1600.pdf?nhor=17#page=41
- Swiss Ephemeris programming interface (ephemeris flags / apparent positions): https://www.astro.com/swisseph/swephprg.htm
- Swiss Ephemeris documentation (Moshier ephemeris and accuracy): https://www.astro.com/swisseph/swisseph.htm?lang=j&nho2=302&nhor=301
- JPL Horizons manual, quantity 31 (observer ecliptic longitude/latitude): https://ssd.jpl.nasa.gov/horizons/manual.html
