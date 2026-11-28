# 明るい光の道を多く調べながら、別の道も残した

CS2023 の GIT-Shading を扱う。光路の案を変える確率と滞在の記録を追い、光輸送で集めたい分布を説明する。

## 検証の根拠

- 有限例の寄与1,2,4。対称提案を仮定して採用 min(1,wnew/wold)。A→C=1,C→B=1/2。目標分布は1:2:4で、未採用なら同じ標本を再記録。

有限・対称の固定案。連続な光路と非対称の補正、現実の画像の収束・正規化を実装する力は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Veach・Guibas の Metropolis Light Transport](https://graphics.stanford.edu/papers/metro/metro.pdf)
