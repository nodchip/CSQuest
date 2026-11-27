# 畑の集計を直し、元の記録をたどる

CS2023 の DM-SEP を扱う。既存の二畑の報告を使い、版と集計手順、測定の信頼性、データベースの保護と集中の影響を追う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 報告の訂正 | 既存模型の15かごの報告と12かごの報告を、使った版を示しながら別々に確認 | data-lineage と W3C PROV-DM |
| 来歴と信頼性 | メタデータを選び、出所と処理を追い、元の測定の正しさは別資料で照合する | W3C PROV-DM と既存の訂正例 |
| 台帳の保護と集中 | 制約・取引・権限・監査・復元で守る条件と、権限や複数の記録が集まる危険を比較 | NIST CSF 2.0 |

資料と処理のつながりを選ぶ代替評価。実際に収集や監査を行うこと、実データの信頼性の真値、すべての系譜の自由な記述、実 DB 構築や安全性の実証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [W3C のデータ来歴モデル](https://www.w3.org/TR/prov-dm/)
- [NIST サイバーセキュリティの枠組み](https://www.nist.gov/publications/nist-cybersecurity-framework-csf-20)
