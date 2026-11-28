# 小さな試験で、測りたい計算が動いたか確かめる

CS2023 の SF-Evaluation を扱う。32ビット整数の同じ固定回数の更新を二関数に置き、一方は結果を返し、もう一方は捨てる。LLVM IRに現れる乗算命令を数える実験は、総実行回数や速度の測定とは区別した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| コンパイラーによる除去 | 直接 | 同じ回数の32ビット演算についてClang 23.1.5でLLVM IRを実際に生成。O0は両方の関数にmulが1行、O2は捨てる側0、戻す側8と照合した。 |
| 計測と適用範囲 | 代替 | 測定費用のある模型と一回の平均を照合する。初回の準備、記憶、取り方や順序が違う場合に揃える条件を選ぶ。 |

特定のコンパイラーとプログラムで除去された例。任意の最適化後の計算量や、実際の利用者の処理時間の保証、自由記述のマイクロベンチマーク設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clang Command Guide](https://clang.llvm.org/docs/CommandGuide/clang.html)
- [SPEC CPU2017 Run and Reporting Rules](https://www.spec.org/cpu2017/docs/runrules.html)
