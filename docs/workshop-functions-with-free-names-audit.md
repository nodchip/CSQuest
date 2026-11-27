# 名前の結び付きを守り、式を最後まで簡約する

CS2023 の FPL-Formalism を扱う。関数の抽象、適用、自由な変数の捕捉を避ける置換、正規形への簡約を組み合わせる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 捕捉 | 自由なyを保ち、内側をzに変える | 名前の集合を調べる置換を実際に実行 |
| 構築 | 二度fを適用する関数を選び、恒等関数を渡す | 変数・抽象・適用の構文木で表現 |
| 評価 | 4回の簡約でaが残る | 固定の式を左外側から簡約して全て表示 |

固定の構文木と正規化する式を扱う。自由な構文の作成、停止しない全ての式の判断、一般の正規化の証明は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Software Foundations, Simply Typed Lambda Calculus](https://softwarefoundations.cis.upenn.edu/plf-current/Stlc.html)
