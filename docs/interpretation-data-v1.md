# 解釈データ v1（試作仕様）
config/aspect-interpretations.json は試作5件。公開用生成処理には未接続。

## データ契約
schema_version は1。entries は一意の id（既存 planet-combinations の順序のペア + ":" + aspect ID）、bodies（2天体）、aspect、meaning、guidance、hint、hint_label、theme_ids、direction_ids、action_ids、quiet_action_ids を持つ。テーマと方向性は暫定の管理語彙。行動IDは actions.json に存在し、quiet_action_ids は action_ids の部分集合。カテゴリーは行動カタログの分類と星・ハウスの関連性を合わせて選ぶ。深夜候補は必須行動ではなく、生活時間に応じた候補。文章自体も深夜に不適切なら別文または適切な構成を選ぶ必要がある。
hint_label は試作で「星と上手に付き合うヒント」を統一採用。従来の「星の力を活かすヒント」との使い分けは実表示確認時に再検討可能。
太陽・月5件の既承認文章を保持。ルーティンワークは未登録IDのため今回の行動候補から省略した。深夜候補とテーマ・方向性は設計上の暫定選定。

## 拡張設計
継続逆行、順行・逆行開始、星座移動、星座滞在、VOCも同じ意味・方向性・行動の共通属性を利用する。個別の天体・星座・イベント種別の識別子を持つ別データとして設計し、実際の天文状態に照合する。正確な時刻・期間・ハウスは解釈JSONに固定せず実行時に根拠データから付与する。
統合は共通テーマ、方向性の両立、実際のハウス・カテゴリー関連性を検討し、単なるタグ一致を文章統合の十分条件としない。注意条件・時間帯条件・統合文の構造は次段階で確定する。
文章の修正と天文計算を分離し、公開後の更新時もID参照・重複・欠損・カテゴリー・時間帯の検証を行う。
全件作成前に物理的に成立可能なアスペクトと採用オーブの範囲を確認する。成立しない組み合わせを実データとして捏造しない。
既存 config-loader は新ファイルと actions.json を未読込。接続・スキーマ検証・統合テストは未実施。今回の登録時に5件の行動IDとテーマ・方向性の参照存在を確認した。


## 状態解釈データの拡張（試作）
config/state-interpretations.json に7種の試作を登録。schema_version=1、vocabulary_source=aspect-interpretations.json の共通 theme_ids / direction_ids を参照する。各 entry は既存アスペクト解釈と同じ meaning, guidance, hint, hint_label, theme_ids, direction_ids, action_ids, quiet_action_ids を持ち、match で対象を識別する。

| kind | match の必須属性 | 候補化の根拠 |
|---|---|---|
| retrograde | body | block.retrograde[body] が true |
| station | body, retrograde (boolean) | block.events の station と一致 |
| residence | body, sign | block.positions.planets[body].sign_index を signs.json のIDに変換 |
| ingress | body, sign | block.events の ingress の to_sign を星座IDに変換 |
| voc | なし | block.vocActive と実際のVOC区間 |
| voc_end | なし | block.events の voc_end |

アスペクトは既存 bodies + aspect の識別を維持。内部の共通候補に変換する段階で kind を付与する。IDは種別・天体・星座・状態の組み合わせで一意とし、未知の状態を別状態の文章で代用しない。
- 太陽・月には逆行・留の解釈を作らない。8天体の逆行継続と開始・終了は別種。星座移動は順行・逆行いずれも実イベントに基づき、移動方向を根拠に保持する。今回の移動文は方向中立であり、逆行移動専用文は未作成。
- 切替イベントは正確なイベント時刻を持つ点事象。ブロックに属することと、状態の影響期間を同一視しない。継続状態は実際に有効な区間で候補化する。日境界で状態をリセットしない。現行storeで完全な滞在開始・終了を取得できない場合は不明または観測範囲内の区間とし、推定時刻を作らない。
- 逆行継続と開始イベント、星座滞在と移動イベント、VOC継続と開始は同一状態の根拠として関連付け、独立の強さとして二重加算しない。VOC終了と継続は半開区間に従う。
- 継続状態は選定候補に保持し、説明は関連性の高い場合に限る。切替イベントは説明候補であり全カテゴリーへの強制掲載ではない。ハウス・カテゴリー・時刻は実行時に付与する。
- 月の滞在は短期、外惑星の滞在は長期になり得る。種別だけで期間を固定しない。状態とアスペクトの統合にはテーマ・方向性・生活分野の一致と、意味の両立を確認する。
- 深夜向け行動IDは部分集合であり、文章自体の時間帯適合を保証しない。注意条件の構造化、深夜用文章、行動選定・統合規則は次段階で設計する。
- 試作は土星3件、月の牡牛座滞在・移動2件、VOCと終了2件。全状態網羅ではない。共通語彙と行動IDの存在・深夜候補の部分集合を登録時に確認。コード接続、全件検証、生成テストは未実施。
