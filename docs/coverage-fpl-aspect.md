# FPL-Aspect：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 p.136。すべて Non-core。[既存調査](fpl-execution-analysis.md#fpl-aspectnon-core)と依頼を照合した。原典に例示学習成果の列挙はない。３の子項目と、４の本体・子項目を追う。

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | Non-core | アスペクト | 検証済み | 複数の書き込みの共通記録を、本体のコードから独立した一つの定義へ置く。 |
| 2 | Non-core | ジョインポイント | 検証済み | 読む操作と書く操作を区別し、書くメソッドの実行を適用する節目として選ぶ。 |
| 3a | Non-core | 実行前のアドバイス | 検証済み | 本体を実行する二例で、成功・例外の双方で実行前の記録が出ることを確かめる。 |
| 3b | Non-core | 正常・例外・終了後のアドバイス | 検証済み | 正常後、例外後、両方で実行する終了後の記録を比べる。 |
| 3c | Non-core | 周囲のアドバイス | 検証済み | 周囲から proceed する二例と、内側を呼ばずに保留の値を返す場合を比べる。 |
| 4-本体 | Non-core | ポイントカット | 部分 | 323で選んだ操作の節目に記録を適用。一般の節目の集合と実言語は未評価。 |
| 4a | Non-core | ポイントカット指定子 | 部分 | 323で書込みまたは全操作を選ぶ固定例。実際の指定子や構文は未評価。 |
| 5 | Non-core | 静的・動的ウィービング | 部分 | 1247で準備時・読込み時・実行中の織込みと、既存の処理の有効化を固定模型で比較。実処理系や一般的な実装は未評価。 |
| 6 | Non-core | 注釈や IDE などの代替手段 | 部分 | 1248で手作業と注釈を読む生成ツールの固定模型を比較。実言語の注釈処理や IDE は未評価。 |

323・324は記録が必ず成功し、固定の操作と順序を使う。[AspectJ Programming Guide](https://eclipse.dev/aspectj/doc/latest/progguide/progguide.html)を参考とするが、実際の構文や権限管理の安全性を評価しない。

1247は [AspectJ の読込み時織込みの説明](https://eclipse.dev/aspectj/doc/released/devguide/ltw.html)を参考に、読込み時と、読込み済みの実行中への織込み、あらかじめ組み込んだ処理の有効化を区別する架空の４方式を扱う。`tests/aspect-weaving.test.js` は各段階の組込み状態と２回の更新・途中復元を検査する。実際の AspectJ に実行中の新規織込みが備わると主張せず、実処理系、進行中の呼出し、性能や複数アスペクトの順序は評価しない。

1248は [Oracle の注釈の説明](https://docs.oracle.com/javase/tutorial/java/annotations/)を参考に、目印から記録付きの包みを生成する架空のツールと手作業を比較する。`tests/annotation-ledger.test.js` は生成前・生成後・目印追加後・再生成後の結果と復元を検査する。注釈そのものが直接動作を変更するとは扱わず、実際の言語・注釈処理・IDE・性能は評価しない。

依頼 `workshop-advice-paths` の操作、検証、評価の範囲は[道具を使うときの記録を一か所にまとめる](workshop-advice-paths-audit.md)を参照。
