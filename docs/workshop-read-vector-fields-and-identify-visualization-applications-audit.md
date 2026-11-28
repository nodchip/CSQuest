# 風の向きをつないで流れを調べた

CS2023 の GIT-Visualization を扱う。矢印と流線の役割を理解し、小さな場を追って、５種類の用途の適切な図を判定する。

## 検証の根拠

- v=(-y,x) で連続の流線は角速度一定の円。Euler刻み１は(1,0)→(1,1)→(0,2)で半径が増える。応用は科学・医療・数学・流れ・空間の固定例。

固定の２次元場と図の選択。数値積分の一般的な誤差解析、実流体や医療診断、自由な可視化設計は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Visualization 対応表](coverage-git-visualization.md)
