# FPL-Constructs：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 p.144。すべて Non-core。[既存調査](fpl-constructs-pragmatics.md)と教材を照合した。状態は[追跡方法](coverage-status.md)を参照。各項目の行に列挙例の対応と不足を記し、一例があるだけでは項目全体の達成とは扱わない。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | Non-core | カプセル化 | 検証済み | 名前付きのモジュール公開と、閉じ込めた状態を操作からのみ使える仕組みを確認する。 |
| 2 | Non-core | 遅延評価と無限列 | 検証済み | 有限列の生成数を比べ、無限列では必要時に作って先頭３個を取り出す。 |
| 3 | Non-core | 遅延と先行の比較 | 検証済み | 値呼び・名前呼び・必要呼びの回数と時点、有限・無限の列を先に作る場合と必要時に作る場合を比べる。 |
| 4 | Non-core | 単一化・表明・式評価 | 検証済み | 束縛、条件失敗、評価結果を同じ印や式で区別する。 |
| 5 | Non-core | 例外・継続・モナド | 検証済み | 片付け、継続の再開、Optionで値を次へ渡す条件を比べる。 |
| 6 | Non-core | 多重継承・ミックスイン・トレイト・多重メソッド | 検証済み | PythonとRustの共用の仕組み、Clojureで二つの引数から処理を選ぶ仕組みを比べる。 |
| 7 | Non-core | マクロ・生成・モデルに基づく開発 | 検証済み | 条件構文の展開、状態表からの処理生成、模型と実行結果の照合を区別する。 |
| 8 | Non-core | 正規表現による文字列処理 | 検証済み | 札の全体一致、部分の抜き出し、置換を適合例と失敗例で比較する。 |
| 9 | Non-core | 動的なコード評価 | 検証済み | 同じ文字の表示と実行時の評価を比較。あらかじめ決めた計算との関係を選ぶ。 |
| 10 | Non-core | 表明・不変条件・事前事後条件の検査 | 検証済み | 要求の範囲、指定した減少、非負を別々に確かめ、違反した更新を記録しない。 |
| 11 | Non-core | 領域固有言語 | 検証済み | 問合せ、分析、機器の入出力、同期処理の初期値と前の値、回路の記述を使い分ける。 |
| 12 | Non-core | 大規模並列計算のモデルと言語 | 検証済み | 共有メモリーとメッセージ方式を区別し、同じ集約の段階数と性能を比較する条件を選ぶ。 |

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | Non-core | 高度な構成と慣用法を正しく使う | ゲーム内の代替評価を検証済み | 制御、抽象化、構文と規則、記録の条件、領域向けの操作、並列集約で、目的に合う仕組みと結果を選ぶ。 |
| 2 | Non-core | 構造・品質・生産性への効果を論じる | ゲーム内の代替評価を検証済み | 規則と動作生成の分離、共通の試験、生成器の誤りの影響と作業量を比較する。 |
| 3 | Non-core | 他の言語機能との相互作用を論じる | ゲーム内の代替評価を検証済み | 例外や継続による片付けと記録の変化、Optionによる次の処理の副作用を比べる。 |

778・780 の実言語との限定的な照合および模型の制約は [FPL-OOP 台帳](coverage-fpl-oop.md)を参照。779 は定義済みの操作情報を使用し、任意のコード生成を評価しない。

依頼1245は [IBM Research の領域固有言語の研究](https://research.ibm.com/publications/software-design-using-uml-for-empowering-end-users-with-an-external-domain-specific-language)を参考に、配達用の命令が４つの操作に展開される固定例を扱う。細かい操作でのみ途中の点検を挟み、表現できる範囲を比較する。`tests/delivery-language.test.js` は手順の展開、誤配達、２依頼・両方式・途中復元を検査する。実言語の設計、構文解析、一般の表現力や実測性能は評価しない。

依頼1246は [MDN の動的評価](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/eval)を参考に、３つの固定された文字を表示・指示として実行・許可した計算だけ実行する模型を比較する。`tests/dynamic-scroll.test.js` は３文字・３方式・２入力、復元と達成を検査する。実際の JavaScript 評価、任意の文字列の構文解析、一般のサンドボックスの安全性は評価しない。

依頼513の継続の追加模型は [Racket Guide の継続](https://docs.racket-lang.org/guide/conts.html)を手がかりに、値を受け取った後の固定された２処理を保存し、異なる値で再開する。副作用のない限定例であり、実言語の継続の取得・制限・環境や例外からの自動復帰は再現しない。`tests/continuation-lab.test.js` は２処理順と２値の結果、旧記録の復元を検査する。

依頼513の Maybe の模型は [Typeclassopedia の Maybe と Monad](https://www.haskell.org/wikiupload/e/e9/Typeclassopedia.pdf) を手がかりに、値ありの場合は残数から１を引く処理を続け、値なしの場合は次の処理を呼ばない例を扱う。値ありの０と値なしを区別する。さらに [Haskell の Either](https://downloads.haskell.org/ghc/8.8.1/docs/html/libraries/base-4.13.0.0/Data-Either.html) を手がかりに、在庫不足と傷みの失敗理由を保持する例と比較する。実在庫の変更、例外の送出、一般のモナド則や実言語の実装は扱わない。`tests/maybe-lab.test.js` は３残数、４条件、失敗の伝播と理由、旧記録の復元を検査する。

既存依頼の原典との照合と再検証は[関数の名前、引数、評価の順](functional-models-audit.md)を参照。

依頼 `workshop-module-boundaries` の操作、検証、評価の範囲は[工房の道具を貸せるようにする](workshop-module-boundaries-audit.md)を参照。

操作、検証、評価の範囲は[印を合わせる・条件を確かめる・値を出す](workshop-three-rule-actions-audit.md)を参照。

操作、検証、評価の範囲は[途中で止まった仕事の続きを確かめる](workshop-restarted-routes-audit.md)を参照。

操作、検証、評価の範囲は[品と台の組合せで道具を選ぶ](workshop-two-character-tools-audit.md)を参照。

操作、検証、評価の範囲は[扉と橋の決まりから道具を組み立てる](workshop-modelled-machines-audit.md)を参照。

操作、検証、評価の範囲は[札の文字を取り出す・処理として動かす](workshop-writing-as-pattern-or-rule-audit.md)を参照。

操作、検証、評価の範囲は[在庫を更新する前と後の約束を守る](workshop-checked-stock-rules-audit.md)を参照。

操作、検証、評価の範囲は[仕事に合う指示の書き方を選ぶ](workshop-task-languages-audit.md)を参照。

操作、検証、評価の範囲は[いくつもの作業台から答えを集める](workshop-parallel-workrooms-audit.md)を参照。

操作、検証、評価の範囲は[高度な構成の操作を原典に対応づける](workshop-advanced-constructs-usage-audit.md)を参照。
