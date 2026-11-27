# 配達窓口の台帳を必要な人にだけ開く

CS2023 の DM-Security を扱う。配達の受付を変え、扱う情報の目的、照会の構文と値、窓口の権限を区別する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 安全性とプライバシー | 権限外の閲覧、権限内の不要な収集、必要な情報の意図しない開示を区別する | NIST RMF、NIST SP 800-122 |
| 入力と権限 | 決められた形への値の渡し方と順序の選択を分け、四つの保護を満たす組合せを実行 | OWASP SQL Injection Prevention |
| 個人の情報と倫理 | 照合で特定につながる場合や別目的、訂正の方法、公開する項目を選ぶ | NIST SP 800-122 |

選択で固定条件の保護を組み合わせる代替評価。実システムでのコード記述、入力処理・DB の安全性の実証、実際の情報の識別可能性、適法性、自由な説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST リスク管理とプライバシー](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-37r2.pdf)
- [NIST 個人を識別できる情報の保護](https://csrc.nist.gov/pubs/sp/800/122/final)
- [OWASP 照会の防御](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
