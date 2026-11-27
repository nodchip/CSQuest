# 台帳の変化を調べ、使える記録を取り戻す

CS2023 の DM-Security を扱う。台帳の設定、記録の読み方、証拠の保管、完全性と復旧を、五つの相談と試行で扱う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 監査の設定 | 記録項目、別権限のコピー、監視、監査記録の保管と閲覧の組合せを判定 | NIST の調査と CSF 2.0 |
| 証拠の解釈と保管 | 拒否・大量取得と、記録保護の三条件を実データなしで比べる | auditEvents と auditProtectionResult、NIST SP 800-86 |
| 完全性・破損・復旧 | 入力制約、取引、権限、独立した控えと試験をリスクに合わせて選ぶ | NIST CSF 2.0、CISA StopRansomware |

監査の設計と手掛かりを選ぶ代替評価。実際の DB や監査システムの書き方、報告要件の判断、証拠としての適格性の判断、実環境での測定と復元手順の実行は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST デジタル調査](https://csrc.nist.gov/pubs/sp/800/86/final)
- [NIST CSF 2.0 と保護・復旧](https://csrc.nist.gov/Projects/cybersecurity-framework/Filters)
- [CISA StopRansomware の予防と対応](https://www.cisa.gov/sites/default/files/2025-03/StopRansomware-Guide%20508.pdf)
