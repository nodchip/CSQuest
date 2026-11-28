# 灯りの絵が次の表示に間に合うか調べよう

CS2023 の GIT-Shading を扱う。ミナは一枚に使える時間を決め、同じ模様の二つの処理を計測することにしました。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 6 | 4 | 0 | × | 4 | 8 | 0 | × | 6 | 0 | × | ( | 4 | + | 1 | ) | × | 4 | = | 3 | 6 | 8 | , | 6 | 4 | 0 | , | 0 | 0 | 0 |   | バ | イ | ト | / | 秒 | （ | 十 | 進 | 単 | 位 | ） | 。 | 算 | 術 | 1 | 4 | 7 | , | 4 | 5 | 6 | , | 0 | 0 | 0 |   | 回 | / | 秒 | 。 | 6 | 0 |   | H | z | の | 周 | 期 | は | 約 | 1 | 6 | . | 6 | 7 |   | m | s | 。 |

固定条件から要求量を求めます。キャッシュの実ヒット、実端末の性能上限、シェーダーの自由な設計は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [CUDA C++ Best Practices Guide: Bandwidth](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html#bandwidth)
- [CSQuest GPU実測の記録](workshop-measure-how-the-many-tiles-move-audit.md)
