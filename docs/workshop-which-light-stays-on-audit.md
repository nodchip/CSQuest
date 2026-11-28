# 必要な間、灯台の灯りが消えないか調べる

CS2023 の SF-Reliability を扱う。観測記録は108番の灯台を使う。修理と独立確率の数は別の模型であり、十二刻の観測から推定した数ではない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 観測と航海 | 直接 | 既存模型で可用時間が等しく、四刻中断のない数が0と6で異なることを照合する。 |
| 修理の影響 | 代替 | 停止までを固定して修理の時間を変え、可用な割合だけが増えること、連続確率の独立仮定を選ぶ。 |

短い記録は一般の確率や将来の保証を与えない。実機の障害率、修理時間の推定や相関を扱う確率モデルの構築は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST CSRC Reliability glossary](https://csrc.nist.gov/glossary/term/reliability)
