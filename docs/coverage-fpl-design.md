# FPL-Design：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.146–147。[既存の調査](fpl-design.md)と依頼を照合した。状態は[追跡方法](coverage-status.md)を参照。1 は子項目で追う。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1a | Non-core | 言語設計の単純さ | 検証済み | 同じ組合せを個別に説明する四規則と、独立して説明する二規則を比較する。 |
| 1b | Non-core | セキュリティ | 検証済み | 範囲外の記憶を使わず、所有の移動を検査する設計をRustの診断・実行と照合し、認可と区別する。 |
| 1c | Non-core | 翻訳の速さ | 検証済み | 同じソースと環境で翻訳とリンクを測り、動かす時間と分けて比較する。 |
| 1d | Non-core | 生成コードの効率 | 検証済み | 同じ出力を確認してから二種類の仕事で実行時間と生成IRを比べる。 |
| 1e | Non-core | 直交性 | 検証済み | 二つの対象と仕上げを独立して選べる四組を確認する。 |
| 1f | Non-core | 可読性 | 検証済み | 数だけの記述と、意味と単位を明示した記述を、読む人が得られる情報で比べる。 |
| 1g | Non-core | 完全性 | 検証済み | 対象の仕事に必要な一回の操作、入力に応じた反復、条件付きの処理を表せるか照合する。 |
| 1h | Non-core | 実装戦略 | 検証済み | 構造の直接解釈、仮想命令、事前の機械語と実行中の翻訳を、変換する時点と使用する実行器で比べる。 |
| 2 | Non-core | 特定領域・問題に適合する言語設計 | 検証済み | 品と村を指定する配達言語を選び、四つの動きの共用と途中に点検を挟む場合の違いを比べる。 |
| 3 | Non-core | 言語間の相互運用性 | 検証済み | JavaScriptとCから翻訳した部品の名前、整数の型、入力の範囲と結果の意味を照合する。 |
| 4 | Non-core | 言語の移植性 | 検証済み | 同じWebAssemblyのバイト列をNode.jsとEdgeで実行し、結果と必要な実行環境を比較する。 |
| 5 | Non-core | プログラミング言語の形式的記述 | 検証済み | 「届ける」・品・村の文法と四つの操作に対応する実行規則を決め、構文と依頼の結果を分ける。 |
| 6 | Non-core | グリーンコンピューティングの原則 | 検証済み | 翻訳と反復実行を含むエネルギー、部品の再利用、運転中の排出量と測定範囲を判断する。 |

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | Non-core | 良い言語設計を理解し実在言語の評価へ適用 | ゲーム内の代替評価を検証済み | 値の表現、表示、処理系、型の境界で、CとJavaScriptの設計がこの仕事に合うかを判断する。 |

依頼1223は [Clang の最適化レベル](https://clang.llvm.org/docs/CommandGuide/clang.html)と [OpenJDK の起動・準備・性能](https://openjdk.org/projects/leyden/slides/leyden-heidinga-devnexus-2024-03.pdf)を参照。４入力に対する２候補と誤った候補、架空の翻訳費用と実行費用の合計を `tests/compile-tradeoff.test.js` で検査する。実際のコンパイラや実行時間は計測しない。依頼1013は [SEC-Coding の検証記録](coverage-sec-coding.md)、787は [FPL-Translation の検証記録](coverage-fpl-translation.md)、1184は [FPL-Code の検証記録](coverage-fpl-code.md)に記す限定例であり、それぞれ言語全体の安全性・移植性・相互運用を保証しない。

依頼355の可読性の比較は [Rust API Guidelines の命名指針](https://rust-lang.github.io/api-guidelines/naming.html)を参考にした固定例で、日本語の名前を理解する初見の旅人が、表示された情報だけから意味を判断する。記号の割当ては札ごとに変わりうる。８通りの判断と既存記録の復元は `tests/readability-lab.test.js` で検査する。

依頼1223のエネルギー比較は [言語実装のエネルギー測定に関する研究](https://arxiv.org/abs/2410.05460)を参考に、２つの仮想の仕事で時間と平均電力を掛けて実行中の消費エネルギーを比較する。これは実測や実在言語の順位ではなく、翻訳・待機や機器の製造・冷却を含まない。`tests/energy-lab.test.js` で値と旧記録の復元を検査する。

操作、検証、評価の範囲は[少ない決まりで、必要な仕事を表せるか比べる](workshop-four-design-questions-audit.md)を参照。

操作、検証、評価の範囲は[箱を使えると判断する条件を決める](workshop-checks-at-the-boundary-audit.md)を参照。

操作、検証、評価の範囲は[道具を早く作ることと、早く仕事を終えることを比べる](workshop-language-translation-costs-audit.md)を参照。

操作、検証、評価の範囲は[配達の仕事に合う言葉と、動く決まりを作る](workshop-design-a-delivery-language-audit.md)を参照。

操作、検証、評価の範囲は[違う言葉の部品を、別々の場所で動かす](workshop-one-binary-two-hosts-audit.md)を参照。

操作、検証、評価の範囲は[作ってから何度も使う道具の電力を考える](workshop-energy-across-a-language-tool-audit.md)を参照。
