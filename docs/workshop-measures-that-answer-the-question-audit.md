# 窓口で何が待たせているか測ろう

CS2023 の SF-Evaluation を扱う。

## 検証の根拠

四人の返事を時刻ごとに進め、平均と最後の完了を分けて見る。20件の例で平均と上位の順位を計算し、失敗を含む返事と成功、利用と列を別々に数える。固定の到着と観測期間の模型で、実サービスの性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Google SRE Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/)
