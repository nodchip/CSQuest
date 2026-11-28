# 見る側と光の側の道をつなぎ、同じ光を数え直した

CS2023 の GIT-Shading を扱う。カメラと光源から経路を構成し、接続できる条件と重みを選ぶ。

## 検証の根拠

- 二標本戦略を同じ光路測度、各１標本とし、密度 .2,.3 の balance heuristic 重みは .4,.6。その点の経路が実際に発生する確率は密度に従う。固定例では寄与の全積分は求めない。

二方法と固定の密度のみ。実照明での経路密度や遮蔽の計算、連続空間での手法の実装・分散測定は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Veach の光輸送論文](https://graphics.stanford.edu/papers/veach_thesis/)
