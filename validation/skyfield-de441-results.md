# DE441直接比較結果
2026-12-11 / Actions 48722319612
公式NAIF配布先 https://naif.jpl.nasa.gov/pub/naif/generic_kernels/spk/planets/de441_part-2.bsp から取得成功。
52/52件で元のDE440s候補との差60秒以内、最大0.122175634秒。同一探索法で再計算したDE440sとDE441の最大差0.000484554秒。DE441差分幅変更による最大差0.001642825秒。
冥王星6件の元候補との差最大0.117150260秒。Moshierとの差の原因をDE440s/DE441の違いに帰属できない。
同じSkyfield 1.53による暦比較であり独立実装による精度保証ではない。対象中心・座標規約・時刻尺度・イベント網羅性の独立照合は残る。
生結果: results/skyfield-de441-comparison.json
次はSPICE/ERFA等の独立実装で照合。main変更なし。
