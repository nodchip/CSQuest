# SE-Construction：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.245–246。[既存調査](se-construction.md)と依頼・検査を照合。状態は[追跡方法](coverage-status.md)に従う。「未照合」は未実装の証拠ではなく、「部分」は項目全体の完成を意味しない。原典の細目を分けた場合、親と子は数値上で重複計上しない。実際の開発・協働・自由な説明やコード記述の能力は固定例だけでは直接評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1a | CS Core | 単体試験 | 検証済み | 門の 二つの部品 を分け、初期状態を決めて入力と期待結果の一致を確かめる。[検証記録](workshop-gate-tests-audit.md) |
| 1b | CS Core | テスト駆動開発 | 検証済み | 実Nodeの１失敗から２成功、整理後の２成功を選択でたどる |
| 2a | CS Core | インターフェースの文書化 | 検証済み | 工房で注文の範囲、戻り値、失敗、在庫が変わる条件を利用者向けの契約として組む。[検証記録](archive-style-handoff-audit.md) |
| 2b-i | CS Core | データの流れと計算の説明 | 検証済み | 文庫で初期化、入力の走査、累積、返却の流れを説明し、空の入力の結果も確かめる。[検証記録](archive-style-handoff-audit.md) |
| 2b-ii | CS Core | 複雑な箇所の整理と説明 | 検証済み | 合計の意味が名前で伝わるように直し、空の入力を扱う理由を必要な箇所に残す。[検証記録](archive-style-handoff-audit.md) |
| 3a | KA Core | コーディング規約 | 検証済み | PEP 8 に沿って小文字とアンダースコア、４空白の字下げを選ぶ。Python の構文が決める処理範囲と規約を区別する。[検証記録](archive-style-handoff-audit.md) |
| 3b | KA Core | コメント | 検証済み | 実際の動作に合う説明と、初期化の理由を伝えるコメントを選び、説明と動作のずれを確認する。[検証記録](archive-style-handoff-audit.md) |
| 3c | KA Core | 命名 | 検証済み | 個数と合計重量の名前を区別し、重量の単位を含めて定義と参照をそろえる。[検証記録](archive-style-handoff-audit.md) |
| 4a | KA Core | 防御的なコーディング | 検証済み | 事前の境界確認、拒否時の状態保持と回帰試験を選択 |
| 4b | KA Core | 安全なコーディング | 検証済み | 出力の文字扱い、固定の問い合わせと値、正式な処理の権限を選択 |
| 4c | KA Core | 例外処理 | 検証済み | 成功、予期した拒否、予想外の失敗で後片付けと結果を選ぶ |
| 5 | KA Core | デバッグ | 検証済み | 入力と期待値から不具合を再現し、停止と一手実行で最初のずれを調べ、修正を再試験する。[検証記録](workshop-build-counter-audit.md) |
| 6 | KA Core | ログ | 検証済み | 架空の３行を時刻・処理・結果で照合し、記録内容と権限・保存を選ぶ |
| 7 | KA Core | 外部ライブラリとフレームワーク | ゲーム内の代替評価を検証済み | 既存の数値整形と通知の仕組みを使い、他の港が提供する新版の通知名に合わせて登録・試験する方法を選ぶ。外部パッケージの実導入は直接評価しない。[検証記録](harbor-board-tools-audit.md) |
| 8a | Non-core | テストダブル | 検証済み | スタブ、モック、フェイクを試験の目的で使い分け |
| 8b | Non-core | 依存性注入 | 検証済み | 同じ約束の伝令を外から渡し、試す対象の周りを選ぶ |
| 9a | Non-core | 作業の依存関係 | 検証済み | AからB/C、両方からDという依存と並行の可能性を確認 |
| 9b | Non-core | マイルストーン | 検証済み | 完了した機能のまとまり、渡す証拠と残りを選ぶ |
| 9c | Non-core | リスクへの早期対応 | 検証済み | 遅れの試験を統合前に行い結果で順を調整 |
| 10a | Non-core | バッファ等のオーバーフロー | 検証済み | 固定の収納容量と数の表現を区別し、境界検査と状態の保護を判断 |
| 10b | Non-core | 競合状態 | 検証済み | 残席1の２更新に対し、検査と変更の原子性、確定と拒否の状態を検証 |
| 10c | Non-core | 初期化と権限 | 検証済み | 既知の初期値、権限の範囲、設定の不足時に受付を開始しないことを選ぶ |
| 10d | Non-core | 入力検証 | 検証済み | 型・整数・正数・上限や現在の状態を正式処理で検証 |
| 11 | Non-core | 自動生成文書 | 検証済み | 実pydocで署名と説明を抽出し、生成元と結果・実装の確認を選ぶ |
| 12a | Non-core | 変更影響の分析 | 検証済み | 新規と既存、保存・利用先・他の部品・運用の変更影響を判断 |
| 12b | Non-core | 変更の実施 | 検証済み | 変更前の確認、実装、旧記録・新経路の試験、段階的な切替を選択 |
| 13 | Non-core | リリース管理 | 検証済み | 固定された候補と検査済み成果、配布範囲・互換性・以前の状態へ戻る条件を比較 |
| 14 | Non-core | DevOps | 検証済み | 検査、受け渡し、運用の観測、回復と改善を別の役割でつなぐ |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 代替と限界 |
|---|---|---|---|---|
| 1 | CS Core | 単体試験を書く | ゲーム内の代替評価を検証済み | 部品ごとに入力と期待結果を組み、誤った期待値や試験の不足を修正する。自由なテスト記述は直接評価しない。[検証記録](workshop-gate-tests-audit.md) |
| 2 | CS Core | 契約や実装コメントを書く | ゲーム内の代替評価を検証済み | 工房で外から使うときの契約を組み、文庫で計算の流れと理由を残す。自由記述は直接評価しない。[検証記録](archive-style-handoff-audit.md) |
| 3 | KA Core | 品質のための実装技法を説明 | ゲーム内の代替評価を検証済み | 初期値、境界の試験、最小の変更と回帰防止を結びつける |
| 4 | KA Core | 例外を使う堅牢なコードを書く | ゲーム内の代替評価を検証済み | 処理と回復・後片付けの固定された構成を選び、３経路を照合する |
| 5 | KA Core | 安全・防御的な技法を説明 | ゲーム内の代替評価を検証済み | 入力、権限、状態、返事の必要な範囲を固定場面から選択 |
| 6 | KA Core | 規約を選んで使う | ゲーム内の代替評価を検証済み | 小さな部品に名前と字下げ、文書の規約を選ぶ |
| 7 | KA Core | 統合戦略を比較 | ゲーム内の代替評価を検証済み | トップダウン、ボトムアップ、サンドイッチの先に調べる範囲と代役を比較 |
| 8 | KA Core | 既存コードの変更過程を説明 | ゲーム内の代替評価を検証済み | 一つの既存の道具の変更を要望から実装と確認へ追う |
| 9 | KA Core | 大規模既存コードの変更過程を説明 | ゲーム内の代替評価を検証済み | 複数の工房と共有入口・版・所有者・移行を調べる方法を選ぶ |
| 10 | Non-core | 脆弱性を除く修正 | ゲーム内の代替評価を検証済み | 境界確認、状態の更新と最小権限の防御を３ケースで選び、固定の成功・拒否・回復を確かめる |
| 11 | Non-core | 入力・実行時エラーに耐える部品を作る | ゲーム内の代替評価を検証済み | 案内の通常、入力拒否、通信失敗の３経路の構成と検査を選ぶ |

依頼の前提・出典・検証と、一般化できない範囲は[既存調査](se-construction.md)を参照する。

依頼1112は [Google の実装の説明](https://google.github.io/styleguide/go/guide.html) と [読み手に応じた説明](https://developers.google.com/tech-writing/two/sample-code) を参考に、固定された申請数量と在庫の入力、検査、配達、成功後の更新を３場面で追い、説明札と順序の理由を選ぶ。実際のコードや文書の自由な作成、分散配達の実装・障害回復は評価しない。`tests/dataflow-notes.test.js` は３経路、在庫、途中記録と達成を検査する。

操作、検証、評価の範囲は[空の荷物表の試験を先に作り、合計を直してから整理しよう](workshop-add-a-failing-empty-manifest-test-before-fixing-a-total-audit.md)を参照。

操作、検証、評価の範囲は[荷物の数を先に確かめ、受け付けられなければ記録を保とう](workshop-validate-a-pickup-count-before-making-a-persistent-change-audit.md)を参照。

操作、検証、評価の範囲は[旅人から受け取った言葉と、道具を操作する命令を分けよう](workshop-separate-user-text-from-its-interpreter-and-protect-managed-records-audit.md)を参照。

操作、検証、評価の範囲は[受付の処理が途中で止まっても、使った道具を片付けよう](workshop-catch-a-reservation-error-and-release-the-desk-in-every-case-audit.md)を参照。

操作、検証、評価の範囲は[困ったとき調べられる記録を残し、旅人の不要な情報を入れないようにしよう](workshop-keep-a-structured-log-that-helps-diagnosis-without-exposing-user-data-audit.md)を参照。

操作、検証、評価の範囲は[部品を代役に換えて試し、どちらから組み立てるか比べよう](workshop-substitute-workshop-components-and-compare-three-integration-orders-audit.md)を参照。

操作、検証、評価の範囲は[先に要るものを揃え、使えるまとまりと早めの試験を決めよう](workshop-order-dependent-build-work-around-a-useful-milestone-and-risk-check-audit.md)を参照。

操作、検証、評価の範囲は[置ける数と数えられる範囲を先に確かめ、記録を安全に更新しよう](workshop-use-bounded-storage-and-checked-arithmetic-in-a-collection-audit.md)を参照。

操作、検証、評価の範囲は[二人の受付が同じ残席を扱っても、確定するのは一人にしよう](workshop-coordinate-two-legitimate-reservation-requests-with-an-atomic-update-audit.md)を参照。

操作、検証、評価の範囲は[必要な設定を読み終え、適切な権限がある状態で使い始めよう](workshop-start-a-collection-service-in-a-known-state-with-only-required-privileges-audit.md)を参照。

操作、検証、評価の範囲は[規約をそろえ、作った文書が道具の実際の約束を表すか確かめよう](workshop-inspect-generated-documentation-and-apply-a-small-project-style-guide-audit.md)を参照。

操作、検証、評価の範囲は[変更が及ぶ場所を先に調べ、既存の道具を使う人を確かめよう](workshop-trace-and-implement-a-change-with-existing-exports-and-saved-records-audit.md)を参照。

操作、検証、評価の範囲は[確認した成果を渡し、元に戻す条件も揃えよう](workshop-promote-a-tested-build-with-a-versioned-handoff-and-a-recovery-plan-audit.md)を参照。

操作、検証、評価の範囲は[案内が一時止まっても使える道を示し、運用の情報から修正しよう](workshop-use-operational-feedback-to-keep-a-route-information-service-resilient-audit.md)を参照。
