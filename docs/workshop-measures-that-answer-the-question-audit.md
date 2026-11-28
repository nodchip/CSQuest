# 旅人の待ちと、受付がさばける件数を測る

CS2023 の SF-Evaluation を扱う。平均と待ち時間の百分位、成功件数と失敗率を別々に算出する。百分位は小さい方から ceil(割合×件数) 番目の観測値を使う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 遅延と分布 | 直接 | 既存の受付モデルの平均を比較し、20件ずつの平均が同じでも95%・99%で値が違うことを検査する。 |
| 処理量と選び方 | 代替 | 同じ観測時間に成功48件の二方式で失敗率が違うことを調べ、工房の問いに応じた指標を選ぶ。 |

20件の固定例から将来の分布やサービス目標の遵守を保証しない。プレイヤーは指標と説明の候補を選び、自由記述での実験計画は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Google SRE Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)
