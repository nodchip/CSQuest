# 実際の走査点をつなぎ、測れなかった場所を残した

CS2023 の GIT-Modeling を扱う。実走査の一部から見える局所のメッシュを読み、３次元の座標、走査の位置合わせ、見えない領域を確認する。

## 検証の根拠

- Stanford Range Repository の bunny/data/bun000.ply (Cyberware 3030MS)。40,256頂点から０始まりの20128番を中心に、３次元の二乗距離の近い順で12点（20128,19858,20398,20397,20129,20667,19857,19588,20127,19587,20666,19859）を選択。中心を引きxyを1000倍、Delaunator 5.0.1 の実行で外周７点・15三角形。ゲームは座標を小数で丸めた同じつながりを描画し、元の立体全体は含めない。

投影できる小さな領域の選択操作。全体の位置合わせ、重なる面の除去、実物の走査、任意の再構成や自由なコードは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Stanford 3D Scanning Repository](https://graphics.stanford.edu/data/3Dscanrep/)
- [Delaunator](https://github.com/mapbox/delaunator)
