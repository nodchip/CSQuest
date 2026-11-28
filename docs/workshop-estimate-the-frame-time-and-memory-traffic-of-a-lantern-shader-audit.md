# 灯りの絵が次の表示に間に合うか調べよう

CS2023 の GIT-Shading を扱う。ミナは一枚に使える時間を決め、同じ模様の二つの処理を計測することにしました。

## 検証の根拠

- 640×480×60×(4+1)×4=368,640,000 バイト/秒（十進単位）。算術147,456,000 回/秒。60 Hzの周期は約16.67 ms。

固定条件から要求量を求めます。キャッシュの実ヒット、実端末の性能上限、シェーダーの自由な設計は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [CUDA C++ Best Practices Guide: Bandwidth](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html#bandwidth)
- [CSQuest GPU実測の記録](workshop-measure-how-the-many-tiles-move-audit.md)
