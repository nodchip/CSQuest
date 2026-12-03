# 予想を外しても正しい道の札を残そう

CS2023 の AR-Performance-Energy を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 予測 | 既存の2ビットの模型を六回動かし、強い状態で二回外れると方向が変わり、四回当たることを確認する。 |
| 投機 | 右の5を先に書いた場合、取り消す場合、左の2だけを確定する場合を試す。 |
| タグ | T3に相当する数9を誤って先に使うと10、必要なT1の6を待つと7になる。 |
| 確定 | 計算が済む順と見える値を確定する順を変えて、最後に見える棚の値を比較する。 |

決まった結果列と三命令の模型。実機の予測器、例外、タイミング、Tomasulo法を含む全ハードウェアや自由設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Tomasulo 1967](https://doi.org/10.1147/rd.111.0025)
- [MIT 6.004 Instruction-Level Parallelism](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c21/c21s1/)
