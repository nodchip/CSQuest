# 袖をひねっても筒の丸みが残る方法を選ぼう

CS2023 の GIT-Animation を扱う。工房は腕のひねりで丸みを残せる例を確かめ、別に布の変形を試せるようにしました。

## 検証の根拠

- cos60°=.5、sin60°≈.866。２点平均の半径0.5。単位クォータニオンの回転側は平均・正規化すると恒等。移動成分は0。

同軸・並進なしの固定断面です。複数関節の連続面、一般の重み付け、体積の保証、拡大縮小は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Kavan et al.: Geometric Skinning with Approximate Dual Quaternion Blending](https://dcgi.fel.cvut.cz/wp-content/wpallimport-dist/publications/pdf/publications-2008-kavan-tog-adqb-paper.pdf)
