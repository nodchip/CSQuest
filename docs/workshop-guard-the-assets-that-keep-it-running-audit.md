# 工房を守る分担が決まりました

CS2023 の AR-Security を扱う。工房の計算機の資産ごとに守り方を決め、予防、検出、復旧で確認する証拠を揃えた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 資産とリスクの順位 | 直接 | 四つの資産・事象の組で、起こりやすさと影響に仮の点を付け、比較順の値12、8、6、4を別計算で照合する。 |
| 予防、検出、復旧の設計を振り返る | 代替 | 未承認の更新が拒否される確認、期待構成の検出、復旧用の控えと鍵の管理の要点を選ぶ。 |

リスクの点数と対象は固定の架空事例。実機の安全性、実際の発生率、過去から将来の評価、自由なリスク分析は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST Platform Firmware Resiliency Guidelines](https://csrc.nist.gov/pubs/sp/800/193/final)
- [NIST Guide for Conducting Risk Assessments](https://csrc.nist.gov/pubs/sp/800/30/r1/final)
