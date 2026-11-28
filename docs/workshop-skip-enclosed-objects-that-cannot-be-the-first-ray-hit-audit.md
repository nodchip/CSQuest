# 大きな箱で光が通らない候補を先に省いた

CS2023 の GIT-Rendering を扱う。境界の階層で形の候補を絞り、正しい交点と費用の違いを説明する操作。

## 検証の根拠

- 原点からx正・y=0。北箱はy∈[2,3]なので不交差。中央箱の近側[2,4]で実形とt=3、遠側最短t=5を省ける。境界は全形を覆う条件。

決めた箱と一軸レイ。任意の境界体積階層の構築、数値安定性、実性能の測定は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Rendering 対応表](coverage-git-rendering.md)
