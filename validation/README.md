# 天文データの検証記録

このフォルダは公開画面の実行には使われない開発・品質検証用の資料である。Skyfield + JPL DE440sによる事前計算の検証を継続し、過去の比較結果・調査過程を保持する。

- 現行の年別品質回帰検証：`scripts/check_ephemeris.py`、`scripts/compare_candidate_events.py`、`scripts/check_launch_data.py`、`scripts/test_voc_boundaries.py`。これらが参照する `results/skyfield-stations-2026-2028.json`、`results/spice-stations-comparison.json` と `skyfield-event-validation.py` は必須。
- 独立比較および採用判断の記録：`results/`、`skyfield-adoption.md` 等。検証に使った時点の条件・制限を含む。
- Astronomy Engine / VSOP87 / Swiss Ephemeris に関する既存レポートは過去の調査記録。現在の運勢生成方式ではない。旧テスト画面と旧実行コードは整理前のコミット `a38e19ef3d400d22f5355d28839df5207c689f94` から参照可能。

公開物には検証用スクリプト、レポート、天文暦バイナリ、Python依存関係を含めない。
