# FPL-Semantics：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.141–142。すべて Non-core。[既存調査](fpl-syntax.md)と教材を照合した。4 の子は個別に追跡する。自由なプログラムの作成や説明は直接評価しない。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | Non-core | 抽象構文木と具体構文 | 検証済み | if の括弧・区切りなどから、意味を評価するASTの根・条件・二つの枝を組む。 |
| 2 | Non-core | 高水準の表現の定義・走査・変更 | 検証済み | 定数、名前、二項演算のASTを、子から走査して定数のみの部分を置換する。 |
| 3 | Non-core | スコープと束縛の解決 | 検証済み | 入れ子ブロックの宣言を使って参照位置から実際の宣言行を決める。 |
| 4 | Non-core | 静的意味解析 | 部分 | 型検査、使用前の定義、注釈と検査は子項目を参照。一般の静的意味解析は未評価。 |
| 4a | Non-core | 型検査 | 検証済み | 名前の宣言と子の型を照合し、未定義名とInt・Bool混在の診断を比べる。 |
| 4b | Non-core | 使用前の定義 | 検証済み | 定義前の参照を診断する固定の解析手順を選び、後から宣言した名前との違いを確かめる。 |
| 4c | Non-core | 注釈と拡張静的検査の枠組み | 検証済み | Nullable参照と分岐の状態、NotNullWhenの条件付き注釈、警告が出ない不整合の実行時挙動を比較する。 |
| 5 | Non-core | 左辺値と右辺値 | 検証済み | 加算の値、同じ場所を使う二つの名前、書き換えられない場所への代入を区別する。 |
| 6 | Non-core | 呼出しの意味 | 検証済み | 仮引数と呼び出し元の値の対応、順序、正常終了後の書き戻し、例外の経路を調べる。 |
| 7 | Non-core | 値・参照・値結果・名前・必要呼び等 | 検証済み | 参照の値渡し、別名の値結果の順序、名前呼びと必要呼びの違いを固定の評価回数と値で比べる。 |
| 8 | Non-core | 属性文法等による宣言的な仕様 | 検証済み | 宣言と式の生成規則に属性方程式を対応づけ、環境の継承と型の合成で限られた文脈依存の確認を行う。 |

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | Non-core | 小さな言語の抽象構文木を描く | ゲーム内の代替評価を検証済み | 条件と真偽の枝を順に組み、具体構文の記号と抽象構文木に残る構造を照合する。 |
| 2 | Non-core | 型検査や識別子の宣言位置への束縛解決などの文脈依存の静的解析を実装 | ゲーム内の代替評価を検証済み | ブロック環境の作成、宣言の記録、参照の解決を組んで静的解析の診断と参照先を確かめる。 |
| 3 | Non-core | 属性文法を使って意味解析を記述 | ゲーム内の代替評価を検証済み | 型と環境を計算する規則と依存順を選び、三つの宣言と入れ子の式の結果を比較する。 |

308・791 は名前の対応を理解する固定例であり、実際のコンパイラによる一般の束縛解決を実装・検査した証拠ではない。[FPL-Abstraction 台帳](coverage-fpl-abstraction.md)も参照。

依頼1186は [Java 言語仕様の確実な代入](https://docs.oracle.com/javase/specs/jls/se25/html/jls-16.html)を参考に、２経路で代入済みの集合を比較し、205の到達する定義と対比する。`tests/assignment-path-repair.test.js` は全追加組合せ、各経路の共通部分、最少修正と保存・達成を検査。固定２経路・２変数であり、ループ・到達不能経路・言語固有の規則全体は扱わない。

依頼315の追加例では、数と真偽値の葉の型から足し算の親の結果を求める。数どうしなら数、そうでなければ型エラーを記録する。合成属性と、親から子へ名前の型の環境を渡す継承属性の固定例であり、循環依存・一般の言語の意味解析を扱わない。参考：[Cornell の属性文法](https://www.cs.cornell.edu/courses/cs412/2008sp/lectures/lec14.pdf)。

依頼510の追加例は、参照の注釈、確認の有無、実際の値の８条件を操作し、静的な警告と仮の実行を区別する。「空ではない」約束に反する値を与える場合も明示する。局所変数の固定模型で、実際の Checker Framework の全規則、注釈の検証や別名の変更は扱わない。参考：[Checker Framework の型の絞込み](https://checkerframework.org/releases/3.41.0/manual/checker-framework-manual.pdf)。

依頼779は４種類の固定された整数式の木について、根だけの変換と子から先にたどる変換を比較し、変換後の節数と値を調べる。`tests/meta-tree.test.js` は固定例の変換と保存を検査する。副作用、例外、束縛や実言語全般の変換は扱わない。参考：[Python の構文木変換](https://docs.python.org/3/library/ast.html#ast.NodeTransformer)。

依頼306の追加例は [Rice University の値結果渡し](https://www.cs.rice.edu/~javaplt/411/11-fall/Lectures/16.pdf)を参考に、２引数を別々の箱か同じ箱に渡し、値・参照・値結果を比較する。書き戻し順は模型で指定し、例外や実言語ごとの規則は評価しない。`tests/value-result.test.js` は12条件、書き戻し前後の各段階と旧記録の復元を検査する。

依頼 `workshop-program-tools` の操作、検証、評価の範囲は[一枚の巻物から計算と説明書を作る](workshop-program-tools-audit.md)を参照。

依頼 `workshop-name-boxes` の操作、検証、評価の範囲は[札の名前が指す箱を確かめる](workshop-name-boxes-audit.md)を参照。

依頼 `workshop-binding-paths` の操作、検証、評価の範囲は[名前が通じる部屋と値が残る時間を調べる](workshop-binding-paths-audit.md)を参照。

依頼 `workshop-passing-lanterns` の操作、検証、評価の範囲は[精霊へ渡した箱がどう戻るか確かめる](workshop-passing-lanterns-audit.md)を参照。

依頼 `workshop-lantern-meanings` の操作、検証、評価の範囲は[灯りの巻物が何をするか四つの見方で調べる](workshop-lantern-meanings-audit.md)を参照。

依頼 `workshop-attribute-trees` の操作、検証、評価の範囲は[木の枝に名前の情報を渡して型を調べる](workshop-attribute-trees-audit.md)を参照。

依頼 `workshop-nullable-lanterns` の操作、検証、評価の範囲は[空の灯りを読まないよう約束を添える](workshop-nullable-lanterns-audit.md)を参照。
