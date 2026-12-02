# 袖の丸みを残して腕をひねろう

CS2023 の GIT-Animation を扱う。

## 検証の根拠

- 単位円を±60°または±30°回し、変換した位置の重み付き平均を求める。半々で±60°なら半径0.5、片側だけなら1、半々で±30°なら約0.866。
- 同軸・並進なしの変換について、単位クォータニオンの二成分を混ぜて正規化し点に適用する。±60°を半々にすると角度0°、片側のみなら+60°で、半径はともに1。布の物理や一般の拡大縮小は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Kavan et al.: Geometric Skinning with Approximate Dual Quaternion Blending](https://dcgi.fel.cvut.cz/wp-content/wpallimport-dist/publications/pdf/publications-2008-kavan-tog-adqb-paper.pdf)
