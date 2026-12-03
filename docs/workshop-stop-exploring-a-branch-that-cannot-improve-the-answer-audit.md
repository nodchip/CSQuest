# 間に合う道だけを開いて調べよう

CS2023 の AL-Strategies を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 容量 | 荷を入れるかどうかで木を探索し、有効な組と訪問数を照合。 |
| 下界 | 今までの時間と残りの下限で探索を止め、最良到着時刻を確認。 |
| 順序 | 既に歩いた時間と、残りを合わせた推定で並べ直す。 |

固定の小さな木で安全な打切りを比較する。一般の下界の設計、完全性の証明、探索の性能評価は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Hart, Nilsson, Raphael A Formal Basis for the Heuristic Determination of Minimum Cost Paths](https://doi.org/10.1109/TSSC.1968.300136)
