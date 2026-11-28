# SE-Tools：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.241–242。[既存調査](se-tools.md)と依頼・検査を照合。状態は[追跡方法](coverage-status.md)に従う。「未照合」は未実装の証拠ではなく、「部分」は項目全体の完成を意味しない。原典の細目を分けた場合、親と子は数値上で重複計上しない。実際の開発・協働・自由な説明やコード記述の能力は固定例だけでは直接評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1a | CS Core | 構成管理と再現可能なビルド | 検証済み | 入力、実行版・手順、実際の生成とハッシュで一致・不一致を比較 |
| 1b | CS Core | 開発・リリース分岐とトランク | 検証済み | 本流への早い統合と公開済みの保守の対象・変更の流れを比較 |
| 1c | CS Core | マージとリベース | 検証済み | 実Gitで同じ最終ツリー、２親と１親、別の識別子と共有時の判断を比較 |
| 2 | KA Core | リリース管理 | 検証済み | 実Gitの目印と候補を区別し、試験、成果物、復旧と互換性を選択 |
| 3 | KA Core | 静的・動的試験ツール | 検証済み | 実 Node の構文が成功、実行が失敗する例と確認する性質を比較 |
| 4a | KA Core | ビルドシステム・再現性 | 検証済み | 全て作る・差分・入力の隔離・比較を選択 |
| 4b | KA Core | 継続的インテグレーション | 検証済み | 版A/B/Cと自動ビルド・基本試験の状態を照合 |
| 4c | KA Core | 依存関係管理 | 検証済み | npmと同じSemVerライブラリーの範囲照合、直接・間接とロックの役割を確認 |
| 5 | KA Core | 設計・意思疎通の道具 | 検証済み | 要件台帳、やりとりを示す図、文書と試験を比較 |
| 6 | KA Core | 道具の統合 | 検証済み | ID、ファイルやCLI、API、機械が読める結果と失敗を照合 |
| 7 | KA Core | IDE のデバッグ・検索等 | 検証済み | 実 Node Inspector の停止値、検索、名前の変更、支援の検査を区別 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 代替と限界 |
|---|---|---|---|---|
| 1 | CS Core | 集中型と分散型の構成管理の違いを説明 | ゲーム内の代替評価を検証済み | 共有先と手元の履歴、切断中の記録・統合を比較 |
| 2 | CS Core | リリース管理への版管理の利用を説明 | 部分 | 依頼655で固定した目印と先端の版・試験結果を比較。実際のリリースや自由な説明は未対応 |
| 3 | CS Core | チームで構成項目を特定し版管理ツールを使う | ゲーム内の代替評価を検証済み | 構成項目と参照版を選び、再生成と結果の照合を操作で追う |
| 4 | KA Core | 静的・動的試験ツールの開発環境への統合 | ゲーム内の代替評価を検証済み | 変更時、共有前、CIでの静的・動的な検査と合否を組み合わせ |
| 5 | KA Core | 共有コードの状態を把握する CI | ゲーム内の代替評価を検証済み | 結果を対象版に結び、未実行・組み立て成功・テスト合格を区別 |
| 6 | KA Core | プロジェクト向けのツール選択を検討 | ゲーム内の代替評価を検証済み | 要件・設計・実装・ビルド・試験に必要な道具・保守・参加の条件を比較 |
| 7 | KA Core | 中規模製品の開発にツールを使う | ゲーム内の代替評価を検証済み | 固定の共有プロジェクトで調査、変更候補、試験、版の確認をたどる |

依頼の前提・出典・検証と、一般化できない範囲は[既存調査](se-tools.md)を参照する。

依頼1014は版 A から本流 B と保守の修正 R を分岐し、２親の統合 M、v1.0 と v1.1 の目印、試験対象の R を追跡する。[Git の分岐と統合](https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging) と [タグ](https://git-scm.com/docs/git-tag) を参考とし、目印を動かさないのは模型の運用方針である。実際の Git では明示的にタグを変更できる。競合、リベース、実際の公開とチームでの運用は未評価。`tests/release-branches.test.js` で祖先関係、試験・目印、途中記録を検査する。

依頼1014の A・B・R・M の内容、M の２親、v1.0・v1.1 の参照先は、分離した一時 Git リポジトリでコミット・分岐・統合・タグを作り照合した。特定の４版に限り、一般の競合解決や配信は検証していない。

操作、検証、評価の範囲は[同じ道案内を、別の工房でも同じ材料から作ろう](workshop-reproduce-a-build-from-a-versioned-recipe-and-declared-inputs-audit.md)を参照。

操作、検証、評価の範囲は[別の場所で変更を記録し、本流と保守の枝を使い分けよう](workshop-choose-a-branching-strategy-and-compare-centralized-and-distributed-work-audit.md)を参照。

操作、検証、評価の範囲は[出来上がった案内が同じでも、マージとリベースで履歴がどう違うか調べよう](workshop-compare-git-merge-and-rebase-with-the-same-final-tree-audit.md)を参照。

操作、検証、評価の範囲は[試験を通った版に目印を付け、戻る版も分かるようにしよう](workshop-identify-a-tested-release-by-tag-and-keep-a-rollback-version-audit.md)を参照。

操作、検証、評価の範囲は[文法の検査が通っても、動かした試験が失敗する例を調べよう](workshop-compare-a-static-syntax-check-with-a-failed-runtime-test-audit.md)を参照。

操作、検証、評価の範囲は[組み立てと試験が、どの版を確かめた結果か調べよう](workshop-match-a-build-and-continuous-integration-report-to-its-revision-audit.md)を参照。

操作、検証、評価の範囲は[材料の版を選ぶ範囲と、いま使っている版を調べよう](workshop-check-a-version-range-and-a-lockfile-before-updating-a-component-audit.md)を参照。

操作、検証、評価の範囲は[要件と図、その動作を確かめる試験をつなごう](workshop-link-a-requirement-a-design-diagram-and-a-test-result-audit.md)を参照。

操作、検証、評価の範囲は[動きを止めて予約の値を見て、直したあとに確かめよう](workshop-inspect-a-running-reservation-and-retest-after-an-ide-refactor-audit.md)を参照。
