# 灯りの絵が次の表示に間に合うか調べよう

CS2023 の GIT-Shading を扱う。絵の大きさと更新の間隔から、描画に必要な転送、演算、猶予を見積もる。

## 検証の根拠

- 640×480画素、毎秒60枚、1画素あたり4バイトの読み取り4回と書き込み1回では、368.64 MB/s。縦横を半分にすると92.16 MB/s。
- 1画素あたりの算術8回を固定すると、毎秒60枚では147,456,000回と約16.67 ms、30枚では73,728,000回と約33.33 ms。
- 四つの持ち場で連続した位置から読み出すと1回、別の棚から読むと4回。同じ模様だけなら指図は1回、二つの模様が混在すると2回になる。

固定量からの計算と四つの実行レーンの簡略模型。実機のキャッシュ、同期、転送時間、性能上限は評価範囲外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [CUDA C++ Best Practices Guide: Bandwidth](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html#bandwidth)
- [CSQuest GPU実測の記録](workshop-measure-how-the-many-tiles-move-audit.md)
