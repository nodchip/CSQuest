# 試すべき計算台が絞れました

CS2023 の AR-Heterogeneity を扱う。待ちの分類と時間・エネルギーの予測を別に行い、新しい仕事で誤りを調べて次の構成を選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 待ちを分類するしきい値を照合 | 直接 | Pythonで六つの学習事例に対する三候補の誤り2、0、2を確認。しきい値2を四つの未学習事例で検査すると一件誤り。 |
| 構成の費用を予測し絞る | 直接 | 各構成の近い二件の平均を取り、(14 ms,56 mJ)、(10 ms,80 mJ)、(17 ms,102 mJ)を独立照合した。 |
| 誤差と実行条件を確認する | 代替 | 締切が変わる場合の候補、両指標で劣る候補、予測が締切内でも追加試験が締切を過ぎる場合の対処を選ぶ。 |

特徴・ラベル・費用はいずれも固定の試験値。任意の負荷の特徴量選択、実チップ性能・電力の測定、広い設計空間、自由なモデル実装・記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Williams et al., Roofline model](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2008/EECS-2008-134.html)
- [ArchGym paper](https://arxiv.org/abs/2306.08888)
- [MIT Timeloop and Accelergy](https://accelergy.mit.edu/tutorial.html)
