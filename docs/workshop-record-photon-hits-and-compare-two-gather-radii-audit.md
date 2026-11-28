# 光の記録を近くで集め、漏れた明かりを見積もった

CS2023 の GIT-Shading を扱う。光源からの記録と近傍の集約を組み、範囲による推定の違いを評価する。

## 検証の根拠

- 均一円核の近似で光の和3/πと5/(4π)。これは放射照度に関係する局所量の教材で、実際の方向やBRDFへの変換は省略。

固定の光子記録、平らな面。光子追跡や数値の正規化、実画像のレンダリング、一般の収束は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Henrik Wann Jensen のフォトンマッピング](https://graphics.ucsd.edu/~henrik/papers/photon_map/)
