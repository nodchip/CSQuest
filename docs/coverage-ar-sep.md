# AR-SEP：持続可能性の項目別対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 p.109。[既存調査](sep-sustainability.md)と照合。すべて Non-core。親項目と子項目の重複は集計時に検討する。架空の負荷点は実機の環境影響ではない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | Non-core | 実装上の判断が及ぼす環境影響 | 部分 | 91・844・858・860で個別の架空比較や推計を扱う。一般の実装判断の環境影響は未評価。 |
| 1a | Non-core | 持続可能性目標・資源・経済性 | 検証済み | 同じサービス期間を基準に、資源、初期費と使用費、製造と使用の排出、条件の変化を比較する。 |
| 1b | Non-core | 炭素排出・電子廃棄物 | 検証済み | 発生・回収・処理と再使用、2022年の集計の解釈、kgとkg CO₂e、再使用時の比較範囲。 |
| 1c | Non-core | データセンターの負荷とエネルギー | 検証済み | 同じ処理量、負荷・待機、保存・通信、PUEによる施設境界と電力量、排出係数。 |
| 1d | Non-core | 持続可能な設計基準 | 検証済み | ENERGY STAR 9.0の机用機器の既定遷移、モード別電力の比較、製品区分・測定条件・認証とライフサイクル範囲。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 代替と限界 |
|---|---|---|---|---|
| 1 | Non-core | プロジェクト配備の環境影響を評価 | ゲーム内の代替評価を検証済み | 三つの異なる配備を負荷・電力量・運転排出で比較し、移行時に製造と運搬等を別途確認する条件を選ぶ。 |

91の費用や単位は実際の機器データではなく、故障しない前提の模型。[既存調査](sep-sustainability.md)と `tests/sustainability.test.js` を参照。

操作、検証、評価の範囲は[三年の仕事に合う修理を選べました](workshop-mend-or-replace-the-guilds-machine-audit.md)を参照。

操作、検証、評価の範囲は[外した部材の行き先が分かりました](workshop-weigh-the-parts-the-guild-takes-back-audit.md)を参照。

操作、検証、評価の範囲は[工房の仕事を置く施設を選べました](workshop-count-all-the-power-used-by-the-computing-hall-audit.md)を参照。

操作、検証、評価の範囲は[計算機の休ませ方を測って選べました](workshop-verify-the-machine-in-each-power-mode-audit.md)を参照。
