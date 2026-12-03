# 何度も使う作業の札を用意する

巻物を読む台と札を使う台で、完了までに掛かる仮の時間を計算する。同じ形を繰り返すときの札の作成と、違う形に元の数え方で対処する様子も試す。

CS2023 の FPL-Translation を扱う。事前コンパイル・解釈・実行時コンパイルの時点と資源を比べ、V8で実際に観測した最適化と取り消しで結果を照合する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 実行モデル | 事前翻訳の出力、バイトコードを解釈し続ける場合、実行中にコードを作る場合を分ける | Clang Toolchain、V8 Sparkplug と Maglev |
| 費用 | 教示用に固定した単位で、翻訳込み・翻訳済み・実行時翻訳の1回・20回を比較 | 固定コストを計算する関数 |
| 特殊化と取り消し | NodeのV8 14.6.202.34-node.40でデバッグ操作により最適化を要求。形が違う入力でwrong mapにより取り消し、15と35を確認 | V8 Maglev、固定のローカルトレース |

加算した費用は説明用の数で、実測の性能値ではない。V8のトレースは最適化を明示的に要求した固定例。処理系一般の性能、別の処理系の最適化方針、自由なコンパイラ実装は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [V8 Maglev](https://v8.dev/blog/maglev)
- [V8 Sparkplug](https://v8.dev/blog/sparkplug)
- [Clang Toolchain](https://clang.llvm.org/docs/Toolchain.html)
