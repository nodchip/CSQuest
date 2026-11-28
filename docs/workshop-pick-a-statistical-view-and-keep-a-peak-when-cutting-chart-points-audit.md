# 水位の山を見逃さない図を選んだ

CS2023 の GIT-Visualization を扱う。基本の図の目的と度数集計を使い、同じ系列で表示する点数と重要な値の保持を比較する。

## 検証の根拠

- 固定の６値2,2,3,4,5,8で区間を３件ずつ。８刻系列3,3,3,8,3,3,3,3は奇数だけなら４点・最大3、隣接２刻ごとに極値を残せば山8を保持。不必要な重複を除く場合は５点。表は同じ数値。

短い固定データ。自由なライブラリ利用、実時間の測定、異なる分布や大規模な図の性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Visualization 対応表](coverage-git-visualization.md)
