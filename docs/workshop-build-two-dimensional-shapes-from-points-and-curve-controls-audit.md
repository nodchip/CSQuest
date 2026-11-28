# 頂点と曲線の形を、画面に描く順を組んだ

CS2023 の GIT-Rendering を扱う。モデルの情報を描画に渡し、固定選択で２次元表示を作る順を確認する。

## 検証の根拠

- 二次ベジェの t=1/2 の重み [1/4,1/2,1/4] で (0,0),(1,2),(2,0) から(1,1)。Canvas は2Dパスを構築し、閉じた図形を塗る。

自由なコード、任意の曲線への描画、曲線の最適な分割は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Rendering 対応表](coverage-git-rendering.md)
