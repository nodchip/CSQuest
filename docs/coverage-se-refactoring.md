# SE-Refactoring：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.249–250。[既存調査](se-refactoring.md)と依頼・検査を照合。状態は[追跡方法](coverage-status.md)に従う。「未照合」は未実装の証拠ではなく、「部分」は項目全体の完成を意味しない。原典の細目を分けた場合、親と子は数値上で重複計上しない。実際の開発・協働・自由な説明やコード記述の能力は固定例だけでは直接評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | 暗黙のインターフェース | 検証済み | 一覧の順序と公開された内容に対する使い方を比較 |
| 2a | KA Core | 互換性は提供側と利用側の関係 | 検証済み | ３つの具体的な使い手と提供形式の組合せを確認 |
| 2b | KA Core | 約束と利用方法による互換性 | 検証済み | 文書の約束と実際の期待、旧版を使う検査を選ぶ |
| 3a | KA Core | リファクタリングの型 | 検証済み | 共通の検査を抽出し、窓口ごとの料金・拒否を保つ |
| 3b | KA Core | IDE の整理機能 | 検証済み | 言語サービスで意味のある位置を選び、同名別物と文字を区別 |
| 3c | KA Core | 静的解析による改善 | 検証済み | 静的な型と参照の診断から確認箇所を選び、実行で検査 |
| 3d | KA Core | 技術的負債と整理 | 検証済み | 固定の２案で45分と各8分の差を比較し、変更頻度とリスクを判断 |
| 4a | KA Core | SemVer | 検証済み | 安定版の３種類と0.x・事前公開の方針を区別 |
| 4b | KA Core | トランクベース開発 | 検証済み | 短く統合し試験を共有、互換を壊す変更の範囲を分ける |
| 5a | Non-core | 新旧 API の併存 | 検証済み | 旧の既定2、新の既定1、明示値を各々保つ |
| 5b | Non-core | 振る舞いの変更を小さくする | 検証済み | 案内、併存、確認と変更の順・戻す条件を選択 |
| 5c | Non-core | 見えない利用者の存在 | 検証済み | 手動、低頻度、未観測の利用と、最小限の観測・代替を選択 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 代替と限界 |
|---|---|---|---|---|
| 1 | KA Core | 明示・暗黙の振る舞いとリスクを特定 | ゲーム内の代替評価を検証済み | 番号と時刻、暗黙の先頭への依存と変更時の影響を選ぶ |
| 2 | KA Core | 静的解析や設計原則から改善箇所を特定 | ゲーム内の代替評価を検証済み | 実際の言語サービスの名前変更と診断から候補を見いだす |
| 3 | KA Core | 支持する利用方法を踏まえた後方互換性の判断 | ゲーム内の代替評価を検証済み | 番号参照・厳密読み・先頭依存に対し変更影響と支える範囲を判断 |
| 4 | KA Core | 既存利用者への影響を抑えた実装のリファクタリング | ゲーム内の代替評価を検証済み | 実Nodeの42固定ケースで前後の受付、料金、残りを照合 |
| 5 | KA Core | バージョン付け方針に照らした変更の安全性 | ゲーム内の代替評価を検証済み | 実際の呼び出しと契約に照らし、小さい変更と番号を選ぶ |
| 6 | Non-core | API の既定動作を安全に変える複数段階の計画 | ゲーム内の代替評価を検証済み | 旧・新・保存の３経路と段階、移行の判断を選択 |

依頼の前提・出典・検証と、一般化できない範囲は[既存調査](se-refactoring.md)を参照する。

操作、検証、評価の範囲は[便の一覧を変える前に、書いていない並び順を誰かが使っていないか確かめよう](workshop-find-an-undocumented-ordering-assumption-before-changing-a-list-audit.md)を参照。

操作、検証、評価の範囲は[同じ変更でも、どの旅人の道具が使えなくなるかを確かめよう](workshop-judge-compatibility-by-the-contract-and-the-way-each-client-uses-it-audit.md)を参照。

操作、検証、評価の範囲は[二つの窓口が持つ同じ規則をまとめ、別々の料金はそのまま確かめよう](workshop-refactor-a-shared-reservation-rule-while-preserving-fees-and-results-audit.md)を参照。

操作、検証、評価の範囲は[同じ名前の別物を残して、関数と参照先を揃えよう](workshop-rename-a-bound-symbol-with-editor-support-and-check-static-diagnostics-audit.md)を参照。

操作、検証、評価の範囲は[変更のたびに時間が掛かる箇所を、いつ整理するか考えよう](workshop-decide-when-repeated-change-costs-justify-a-small-refactor-audit.md)を参照。

操作、検証、評価の範囲は[互換性に合う版を選び、小さな変更を本流で確認しよう](workshop-choose-semantic-versions-and-integrate-small-changes-on-the-trunk-audit.md)を参照。

操作、検証、評価の範囲は[一度に変えず、二つの窓口で予約の既定値を移そう](workshop-migrate-an-api-default-in-small-steps-while-old-and-new-entry-points-coexist-audit.md)を参照。

操作、検証、評価の範囲は[古い窓口を誰が使っているか、分からない場合の備えを決めよう](workshop-find-possible-unknown-consumers-before-retiring-a-legacy-interface-audit.md)を参照。
