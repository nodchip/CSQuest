# SPD-SEP/Robotics：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.309–312。[既存調査](spd-sep.md)と照合。すべて Non-core。「未照合」は未実装の証拠ではない。固定例は実際の調査・設計・自由な説明能力を直接評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | Non-core | ロボットのアルゴリズムの公平性・透明性・説明責任 | 検証済み | 条件別失敗、判断に使った情報と説明、変更や問い合わせの担当を区別 |
| 2 | Non-core | 判断における偏りの緩和 | 検証済み | 失敗の多い条件を増やし、止める条件と改良の両方を別のデータで再評価 |
| 3 | Non-core | 公共空間における安全 | 検証済み | 歩行者と経路が重なる所、遮蔽・天候・故障と安全側の停止を調べる |
| 4 | Non-core | データ保護法の遵守 | 検証済み | 画像で個人を識別できる場合を考え、目的、案内、限定取得、保護・削除と適用法の確認を選ぶ |
| 5 | Non-core | 医療ロボットと患者の同意・信頼 | 検証済み | 説明・理解・本人の意思、継続の選択、停止と代替、機器と人の役割を区別 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 代替と限界 |
|---|---|---|---|---|
| 1 | Non-core | ロボットの偏りの特定と緩和策 | ゲーム内の代替評価を検証済み | 見落とし率の差と資料の不足を特定し、未確認の動作を止め、条件を増やして再試験 |
| 2 | Non-core | ロボットの倫理・公平性の評価と改善 | ゲーム内の代替評価を検証済み | シャドー試験、条件別の見落とし・不要な停止、残る差と運用を判断 |
| 3 | Non-core | 現実のロボットの偏りの分析と対処 | ゲーム内の代替評価を検証済み | 公刊された実用目的の荷物仕分け方式の偏り監査を読み、観測された差、実験の範囲、保留と独立した評価を選ぶ |
| 4 | Non-core | 公共空間でのリスク評価と安全対策 | ゲーム内の代替評価を検証済み | 決められた停止距離と余裕を比較し、通行制限、表示、係の判断、再評価を選ぶ |
| 5 | Non-core | 医療ロボットへの同意・信頼の影響 | ゲーム内の代替評価を検証済み | 操作を押せるか、同意を撤回した時に何が起きるか、判断と相談先を比較 |

各依頼の前提・出典・検証と限界は[既存調査](spd-sep.md)を参照。部分は例示範囲であり、項目全体の完成を意味しない。

操作、検証、評価の範囲は[荷車の見落としを条件別に数え、判断の理由を説明しよう](workshop-measure-crossing-detection-fairness-and-publish-a-useful-explanation-audit.md)を参照。

操作、検証、評価の範囲は[荷車を改良した後の記録と、公開されたロボットの調査を読もう](workshop-compare-condition-specific-robot-tests-and-interpret-a-published-bias-audit-audit.md)を参照。

操作、検証、評価の範囲は[見通せない角で、荷車と歩く人が安全に待てるようにしよう](workshop-review-clearances-stopping-margins-and-a-safe-pause-for-a-public-service-cart-audit.md)を参照。

操作、検証、評価の範囲は[動く荷車が見たものから、残す理由のある記録を選ぼう](workshop-inventory-robot-camera-observations-and-delete-data-without-a-defined-purpose-audit.md)を参照。

操作、検証、評価の範囲は[介助の道具を使うか、自分で決めて途中でも止められるようにしよう](workshop-design-a-voluntary-rehabilitation-robot-session-with-a-reachable-stop-control-audit.md)を参照。
