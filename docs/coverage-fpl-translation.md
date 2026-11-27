# FPL-Translation：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp. 139–140。[追跡方法](coverage-status.md)に従い、10トピックと７例示学習成果を記録する。固定例の操作は実言語での文法記述や一般的な説明・実装能力を示さない。[関連する構文・翻訳の一覧](fpl-syntax.md)も参照。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | CS Core | JIT・コンパイラ・インタプリタの実行モデル | 検証済み | 先に翻訳する実行、読み解く実行、稼働中に翻訳する実行の時点・出力・動作を比較する。 |
| 2 | CS Core | 中間コードの利用 | 検証済み | ASTをバイトコードに変換し、最適化前後を同じスタックVMで実行する。 |
| 3 | CS Core | 各方式の利点と限界 | 検証済み | 初回の負担・繰り返し・対象への配布、翻訳コードの記憶と前提の違いを比較する。 |
| 4 | CS Core | クロスコンパイラ・トランスパイラ | 検証済み | Windowsホストからx86-64 COFFとAArch64 ELFを作る指定、CからPythonのソースを出す変換、値の上限での意味の保存を比べる。 |
| 5 | CS Core | BNF・拡張 BNF と文脈自由文法 | 検証済み | 式をBNFの再帰と拡張BNFの反復で記述する規則を比較し、木を作るときの左累積を確かめる。 |
| 6 | CS Core | 簡単な文や式の構文木 | 検証済み | 括弧付きの式について、具体構文木の規則と抽象構文木の形を比べる。 |
| 7 | CS Core | ネイティブコード・仮想機械上の実行 | 検証済み | 同じCの関数をWindowsのCPU命令とWebAssemblyに翻訳し、異なる処理から同じ32ビット結果を求める。 |
| 8 | CS Core | 字句・構文・型・生成・最適化・リンク・読込み・実行の段階 | 検証済み | `forge-link-and-load` で式の字句・構文・型の検査、命令生成と最適化、リンク、読込み、実行の順番と結果を確かめる。 |
| 9 | KA Core | メソッド表やクロージャの実行時表現 | 検証済み | 実物が使うメソッド表の欄、クロージャの処理の参照と環境、返した関数を引数で呼ぶ場合、状態の共有とコピーを比較する。 |
| 10 | KA Core | 安全なコンパイラ開発 | 検証済み | 構文と範囲の確認、拒否と状態保持を含む意味の保存、提供元の検証とビルド分離・成果物の照合を比べる。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | CS Core | コンパイル・JIT・解釈の違いと利点・限界 | ゲーム内の代替評価を検証済み | 同じ仮の費用の設定で三方式の短・長の負担を照合し、実行時の前提が外れたときの動作を選ぶ。 |
| 2 | CS Core | 構文解析と意味・評価の区別 | ゲーム内の代替評価を検証済み | 文法不成立、型不一致、ゼロ除算をそれぞれの段階で区別する。 |
| 3 | CS Core | 実在言語の構文を BNF・拡張 BNF で指定 | ゲーム内の代替評価を検証済み | C11のifとelse、int・longの宣言、whileの小部分について、構文を表すBNFと拡張BNFの規則を選ぶ。 |
| 4 | CS Core | 文・算術式の構文木を例示 | ゲーム内の代替評価を検証済み | 算術式の具体構文木の抜粋と抽象構文木を見て、引き算のまとまりを確かめる。 |
| 5 | CS Core | 構文図から BNF・拡張 BNF への変換 | ゲーム内の代替評価を検証済み | 矢印と分岐から、省略可能な組と必須の札を保つ規則を選び、実例の受理と拒否で確かめる。 |
| 6 | CS Core | 曖昧な構文解析と優先順位による解消 | ゲーム内の代替評価を検証済み | 引き算の結合、足し算と掛け算の優先順位によって、読み方と値が一つになる規則を選ぶ。 |
| 7 | KA Core | 到達可能性を含む GC の利点と限界 | ゲーム内の代替評価を検証済み | 根からの到達と参照数の違い、循環、回収の停止や追加作業、届く不要な箱を例で選ぶ。 |

依頼787は [GCC のホスト・対象](https://gcc.gnu.org/install/configure.html) と [Oracle のバイトコードの説明](https://docs.oracle.com/javase/tutorial/getStarted/intro/definition.html)を参考に、Ａ上でＡまたはＢ向け機械語、仮想機械１向け中間コードを作る固定模型。機械語は対象が一致すると直接動き、中間コードは対応する仮想機械が必要とする。互換性はあらかじめ定めた仮定で、一般の VM の版や実機の互換性を主張しない。`tests/cross-target.test.js` は全12組合せと生成前・誤答・保存復元を検査する。実際のコンパイラや成果物の実行は含まない。

依頼788は [Cambridge の EBNF の説明](https://www.cl.cam.ac.uk/~mgk25/iso-ebnf.html)を参考に、１つの構文図について省略・繰り返し・順序を規則札に写し、６種類の巻物で図と規則を比較する。`tests/syntax-rail.test.js` は長さ５までの列を独立した正規表現と比較し、18通りの候補を６例で区別できること、途中記録を検査する。固定の記法・図であり、６例が任意の文法の等価性を証明するわけではない。

依頼789は [Rust の折り返し加算](https://doc.rust-lang.org/core/primitive.i8.html#method.wrapping_add) と [CompCert の意味保存](https://compcert.org/doc/)を参考に、符号付き８ビットの折り返し算術を持つ固定の門の条件を比較する。常に開く翻訳は127で元の条件と異なり、最大値だけ閉じる候補はこの模型の全256入力で一致する。`tests/compiler-wrap.test.js` は全入力の結果と誤予想・途中記録を検査する。実言語ごとにオーバーフロー規則は異なり、検査は一般のコンパイラの正しさ・安全性の証明ではない。

依頼790は [GNU ld のオブジェクトとシンボル](https://www.sourceware.org/binutils/docs/ld/Basic-Script-Concepts.html)を参考に、未定義・一つの定義・強い定義の重複を比較し、相対位置に開始位置を足す簡略模型で２つの配置と呼出し・復帰を操作する。`tests/link-load.test.js` は２配置・全４組合せ、誤操作、復元を検査する。実際の形式や弱い定義、動的リンク、再配置方式全般は評価しない。

依頼788はさらに [C11 委員会草案の条件文](https://port70.net/~nsz/c/c11/n1570.html#6.8.4.1)を参考に、条件を `x`、文を空文に限る `if` の規則を選び、５断片を試す。`tests/c-if-subset.test.js` は３規則と５断片の判定・旧記録の復元を検査する。波括弧の複合文は選んだ部分文法に合わないが、C 全体で無効という意味ではない。型検査・実行・自由な文法記述は扱わない。

依頼788では入れ子の `if` と `else` について、波括弧なしでは最も近い対応可能な `if` に結び付き、外側を波括弧で囲むと外側に結び付く２つの固定例も比較する。`tests/dangling-else.test.js` は各４通りの結果と旧記録の復元を検査する。任意の C プログラムの構文解析や実行は扱わない。

依頼788は [C11 委員会草案の繰り返し文](https://port70.net/~nsz/c/c11/n1570.html#6.8.5)を参考に、条件を `x`、文を空文に限る `while` と `do ... while` の規則札を選び、６断片を照合する。`tests/c-loop-grammar.test.js` は候補の規則と固定例、旧記録の復元を検査する。対象は限定された２規則であり、C 全体、実行、停止性や自由な記述は評価しない。

依頼 `forge-link-and-load` の操作、検証、評価の範囲は[別々の巻物をつないで灯りをともす](forge-link-and-load-audit.md)を参照。

依頼 `workshop-grammar-trees` の操作、検証、評価の範囲は[呪文の枝を組んで意味を確かめる](workshop-grammar-trees-audit.md)を参照。

依頼 `workshop-grammar-routes` の操作、検証、評価の範囲は[構文図をたどって文法を作る](workshop-grammar-routes-audit.md)を参照。

依頼 `workshop-program-tools` の操作、検証、評価の範囲は[一枚の巻物から計算と説明書を作る](workshop-program-tools-audit.md)を参照。

依頼 `workshop-machine-runes` の操作、検証、評価の範囲は[同じ灯りを二種類の機械でともす](workshop-machine-runes-audit.md)を参照。

依頼 `workshop-execution-plans` の操作、検証、評価の範囲は[巻物をいつ機械の命令に直すか選ぶ](workshop-execution-plans-audit.md)を参照。

依頼 `workshop-cross-targets` の操作、検証、評価の範囲は[別の工房にも届く形に巻物を直す](workshop-cross-targets-audit.md)を参照。

依頼 `workshop-runtime-holders` の操作、検証、評価の範囲は[機械が呼ぶ手順と覚えている値を調べる](workshop-runtime-holders-audit.md)を参照。

依頼 `workshop-compiler-checks` の操作、検証、評価の範囲は[灯りを翻訳する道具の約束を守る](workshop-compiler-checks-audit.md)を参照。

依頼 `workshop-collection-tradeoffs` の操作、検証、評価の範囲は[使わなくなった箱をいつ片付けるか決める](workshop-collection-tradeoffs-audit.md)を参照。
