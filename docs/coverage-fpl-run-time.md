# FPL-Run-Time：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.143–144。すべて Non-core。[既存調査](fpl-execution-analysis.md#fpl-run-timenon-core)と依頼を照合した。11 は親の相互運用と子項目をそれぞれ記す。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | Non-core | 呼出し枠・スタック・ヒープ・復帰位置・引数 | 検証済み | 入れ子のCの関数で枠、フレームポインタ、引数と戻り先を追い、呼出し後も使う環境を別の場所へ残す。 |
| 2 | Non-core | ハッシュ表によるメソッド探索 | 検証済み | 入口が衝突する名前を順に照合し、空での終了や親の表から動作を借りる例を追う。 |
| 3 | Non-core | オブジェクトと活性化記録の配置 | 検証済み | アラインメントと余白を含むCのオブジェクトと配列、前の依頼のフレームポインタを使う活性化記録を比べる。 |
| 4 | Non-core | ヒープへのオブジェクト確保 | 検証済み | 関数内で確保したヒープのデータを外に返し、呼出し後に読み終えて解放する例を追う。 |
| 5 | Non-core | 仮想的実体・仮想メソッド表 | 検証済み | 同じメソッド番号が実物の型で異なる処理を表す実装を、二つのC++仮想表と間接呼び出しで照合する。 |
| 6 | Non-core | オブジェクト指向プログラムの実行時動作 | 検証済み | 生成した実物、継承と上書きの探索、メソッドの呼び出し、同じ実物の別名を通じた状態の変化を比較する。 |
| 7 | Non-core | 引数と非局所変数・静的リンクのメモリ確保の比較 | 検証済み | 仮引数を持つ枠と、静的リンクから読む外側の値を、呼び出し元の制御リンクと比べる。 |
| 8 | Non-core | 手動・回収・参照計数・リージョン | 検証済み | 手動の確保と解放、マーク・スイープ、移動と参照更新を伴うコピー、参照計数の循環、リージョンによる一括解放を試す。 |
| 9 | Non-core | JIT・動的再コンパイル | 検証済み | 実行時の観測、1回目の翻訳、前提が外れた時の復帰、観測を追加した再コンパイルの順を試す。 |
| 10 | Non-core | 初期化等の OS とのインターフェース | 検証済み | OS・ローダーとCランタイムの起動、引数・環境・別々の標準ストリーム・終了の受け渡しを追う。 |
| 11 | Non-core | 言語間相互運用・引数とデータ表現 | 検証済み | PythonとC間で配列の参照、行数、戻り値を扱い、共通の配置とバイト順を子項目で確認する。[検証記録](workshop-exchanged-tiles-audit.md) |
| 11a | Non-core | バイト順 | 検証済み | 同じ12 34を異なる順で解釈して4660・13330を得、メモリで使う順と送り先の約束を区別する。 |
| 11b | Non-core | 配列等の複合データ配置 | 検証済み | Cの16ビットの二次元配列をPythonから渡し、行と列の位置・行数と、行間隔6バイトを照合する。 |
| 12 | Non-core | クラスロード・スレッド・セキュリティ検査等の VM 機能 | 検証済み | クラスのロード・リンク・初期化、型やスタックの検証、各スレッドの枠と共有更新を区別する。 |
| 13 | Non-core | サンドボックス | 検証済み | 受け取ったWebAssemblyをホストの操作から分け、一つの許可した外部関数だけを渡す。 |

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | Non-core | 自動メモリ管理の利点と限界 | ゲーム内の代替評価を検証済み | 手動で全ての使用終了時点を決めずに回収する利点と、停止や記憶、自動では回収時点を選べない制約を比べる。 |
| 2 | Non-core | オブジェクトと活性化記録のメタデータの用途 | ゲーム内の代替評価を検証済み | クラスの選択、配列長、戻り先とフレームポインタそれぞれの役割を例で選ぶ。 |
| 3 | Non-core | 静的・スタック・ヒープ割当ての比較 | ゲーム内の代替評価を検証済み | 呼出しの前後で静的・局所・ヒープのデータが作られ、残る期間を比べる。 |
| 4 | Non-core | 復帰時に解放できないデータと回収の必要性 | ゲーム内の代替評価を検証済み | 返された関数から読み続ける捕捉環境を例に、枠の終了と必要な値が届かなくなる時点を区別する。 |
| 5 | Non-core | JIT・動的再コンパイルの利点・欠点 | ゲーム内の代替評価を検証済み | 安定する場合と入力が変わる場合の準備・実行・頻繁な再コンパイルの費用、状態の復元と追加記憶を比較する。 |
| 6 | Non-core | 移動コードのサンドボックス | ゲーム内の代替評価を検証済み | 別の工房から来たコードの内部動作と外部への機能を分け、何も渡さない場合と限定した関数だけを渡す場合を比べる。 |
| 7 | Non-core | 現代の言語実行時システムのサービス | ゲーム内の代替評価を検証済み | 起動・終了、名前の読み込み、記憶と回収、例外、スレッドやタスク、JITを役割で区別する。 |

785 の操作と検査の限界は [FPL-Systems 台帳](coverage-fpl-systems.md)を参照。831は２種類のバイト順の模型であり、実際の相互運用を直接実装していない。

依頼1204は [Itanium C++ ABI の仮想呼出し例](https://itanium-cxx-abi.github.io/cxx-abi/abi-examples.html)を参考に、単一継承の２種類の実体と２つの動作について、実体の表と共通の番号をたどる固定模型。`tests/virtual-dispatch.test.js` は16選択の結果と保存を検査。実 ABI の配置、複数継承、最適化や実行時間は扱わない。

依頼1206は [Crafting Interpreters のメソッド表](https://craftinginterpreters.com/methods-and-initializers.html)と[ハッシュ表](https://craftinginterpreters.com/hash-tables.html)を参考に、同じハッシュ値から線形探索する名前３種を４マスで比較する固定模型。`tests/method-hash-lookup.test.js` は衝突、発見、欠落、誤順序と復元を検査する。削除・再配置・実言語処理系は未評価。

依頼1207は [HTML Standard の iframe sandbox](https://html.spec.whatwg.org/multipage/iframe-embed-object.html#attr-iframe-sandbox)を参考に、固定された同一サイトの srcdoc 内コードについて、不透明オリジンと同一オリジン許可時の親文書アクセスをブラウザで実測する。両者ともスクリプトを許し、後者は信頼済みの固定実験だけに限定。外部コードの読込みはしない。`tests/sandbox-origin-lab.test.js` は観測の記録を検査し、実際の制限はブラウザで検査する。全 API や環境全体の安全性は未評価。

依頼1211は [Princeton の静的リンクと呼出し枠](https://www.cs.princeton.edu/courses/archive/spring15/cos320/lectures/05-ActivationRecords-3x1.pdf)を参考に、直接と仲介経由の呼出しで、内側の引数と非局所変数の探索を比較する。呼出し元の鎖による名前探索は動的スコープの比較用模型。`tests/static-link-lab.test.js` は４経路、誤経路と復元を検査する。再帰・クロージャや実メモリ配置は未評価。

依頼382の追加例では、OS がプログラムと引数・環境を用意し、実行時の初期化後にアプリが値を使い終了を返す。記録名２種と言語２種の４条件を扱う固定模型で、動的リンクや実装ごとの起動・終了処理の詳細は扱わない。参考：[GNU C Library の環境](https://sourceware.org/glibc/manual/latest/html_node/Environment-Variables.html)、[Linux execve](https://man7.org/linux/man-pages/man2/execve.2.html)。

依頼382の追加比較では、Linux の execve を参考に同じプロセスのプログラム置換の成功と、対象ファイルが存在しない場合のエラー返却を区別する。fork やすべての障害・実システムの検査は扱わない。参考：[execve(2)](https://man7.org/linux/man-pages/man2/execve.2.html)。

依頼 `workshop-runtime-holders` の操作、検証、評価の範囲は[機械が呼ぶ手順と覚えている値を調べる](workshop-runtime-holders-audit.md)を参照。

依頼 `workshop-collection-tradeoffs` の操作、検証、評価の範囲は[使わなくなった箱をいつ片付けるか決める](workshop-collection-tradeoffs-audit.md)を参照。

依頼 `workshop-memory-rooms` の操作、検証、評価の範囲は[記憶の棚を置き直し、まとめて返す](workshop-memory-rooms-audit.md)を参照。

依頼 `workshop-call-frames` の操作、検証、評価の範囲は[呼んだ仕事の続きに戻る目印を追う](workshop-call-frames-audit.md)を参照。

依頼 `workshop-machine-shelves` の操作、検証、評価の範囲は[値を置く棚の幅と目印を調べる](workshop-machine-shelves-audit.md)を参照。

依頼 `workshop-named-methods` の操作、検証、評価の範囲は[道具の名前で呼ぶ手順を探す](workshop-named-methods-audit.md)を参照。

依頼 `workshop-starting-tools` の操作、検証、評価の範囲は[工房の道具を起動して結果を受け取る](workshop-starting-tools-audit.md)を参照。

依頼 `workshop-recompiling-tools` の操作、検証、評価の範囲は[よく使う処理を作り直す時を決める](workshop-recompiling-tools-audit.md)を参照。

依頼 `workshop-exchanged-tiles` の操作、検証、評価の範囲は[二つの言語で同じ数の箱を受け渡す](workshop-exchanged-tiles-audit.md)を参照。

依頼 `workshop-guest-machines` の操作、検証、評価の範囲は[届いた道具を囲いの中で試す](workshop-guest-machines-audit.md)を参照。
