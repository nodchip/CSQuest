# 札を読む台の中をのぞこう

CS2023 の AR-Assembly を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 取り出し・解読・実行 | 既存の machineStep に各操作を渡す。操作の順と、どの段で作業皿の値が変わるかを調べる。 |
| 条件分岐 | 入力0で分岐後の位置が4、入力3で位置が2になることを調べる。 |
| 最後までの経路 | 入力0は0・1・4を通って番地6の値が0、入力3は0・1・2・3・4を通って5になる。 |
| 所要時間 | 依存しない三件を使った三段の模型で、段を重ねない場合は9刻、重ねる場合は5刻と計算する。 |

LOAD・JZ・ADD・STORE・HALT を持つ架空機械であり、任意の動作や命令セット、割込み、制御回路の設計、実機のタイミングは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.004 Building the Beta](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c13/c13s1/)
- [MIT 6.004 Pipelining the Beta](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c15/c15s1/)
