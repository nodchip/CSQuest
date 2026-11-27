# FPL-Aspect：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 p.136。すべて Non-core。[既存調査](fpl-execution-analysis.md#fpl-aspectnon-core)と依頼を照合した。原典に例示学習成果の列挙はない。３の子項目と、４の本体・子項目を追う。

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | Non-core | アスペクト | 検証済み | 複数の書き込みの共通記録を、本体のコードから独立した一つの定義へ置く。 |
| 2 | Non-core | ジョインポイント | 検証済み | 読む操作と書く操作を区別し、書くメソッドの実行を適用する節目として選ぶ。 |
| 3a | Non-core | 実行前のアドバイス | 検証済み | 本体を実行する二例で、成功・例外の双方で実行前の記録が出ることを確かめる。 |
| 3b | Non-core | 正常・例外・終了後のアドバイス | 検証済み | 正常後、例外後、両方で実行する終了後の記録を比べる。 |
| 3c | Non-core | 周囲のアドバイス | 検証済み | 周囲から proceed する二例と、内側を呼ばずに保留の値を返す場合を比べる。 |
| 4-本体 | Non-core | ポイントカット | 検証済み | 名前、型、定義場所、call・execution によって適用する実行上の節目を指定する。 |
| 4a | Non-core | ポイントカット指定子 | 検証済み | execution と call、within、メソッド名のパターンを組み合わせ、一つのメソッドで実行を確かめる。 |
| 5 | Non-core | 静的・動的ウィービング | 検証済み | 静的なコンパイル時と動的なクラス読込み時を実際に比較し、すでに入った処理の設定変更と実行中の書換えも区別する。 |
| 6 | Non-core | 注釈や IDE などの代替手段 | 検証済み | 注釈を読み取って共通処理を呼ぶ場合と、明示した関数または IDE による置換を比較する。 |

323・324は記録が必ず成功し、固定の操作と順序を使う。[AspectJ Programming Guide](https://eclipse.dev/aspectj/doc/latest/progguide/progguide.html)を参考とするが、実際の構文や権限管理の安全性を評価しない。

1247は [AspectJ の読込み時織込みの説明](https://eclipse.dev/aspectj/doc/released/devguide/ltw.html)を参考に、読込み時と、読込み済みの実行中への織込み、あらかじめ組み込んだ処理の有効化を区別する架空の４方式を扱う。`tests/aspect-weaving.test.js` は各段階の組込み状態と２回の更新・途中復元を検査する。実際の AspectJ に実行中の新規織込みが備わると主張せず、実処理系、進行中の呼出し、性能や複数アスペクトの順序は評価しない。

1248は [Oracle の注釈の説明](https://docs.oracle.com/javase/tutorial/java/annotations/)を参考に、目印から記録付きの包みを生成する架空のツールと手作業を比較する。`tests/annotation-ledger.test.js` は生成前・生成後・目印追加後・再生成後の結果と復元を検査する。注釈そのものが直接動作を変更するとは扱わず、実際の言語・注釈処理・IDE・性能は評価しない。

依頼 `workshop-advice-paths` の操作、検証、評価の範囲は[道具を使うときの記録を一か所にまとめる](workshop-advice-paths-audit.md)を参照。

依頼 `workshop-woven-records` の操作、検証、評価の範囲は[記録を付ける仕事を型と名前でしぼる](workshop-woven-records-audit.md)を参照。

依頼 `workshop-marked-tools` の操作、検証、評価の範囲は[記録する道具に目印を付け、確認する係を置く](workshop-marked-tools-audit.md)を参照。
