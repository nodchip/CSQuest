# ギルドの窓口で注文を少しずつ引き受けよう

CS2023 の PDC-Evaluation を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 入力と認可 | 固定の注文の型、範囲、係を別に確認する。 |
| 受付 | 一列の八件を、先着だけと各送り先二件の上限で再生する。 |
| 表示範囲 | 公開、本人、他者の記録の扱いを比較する。 |

固定の模型。実在の受付への負荷試験、自動ツールによる接続、安全性や個人情報の監査は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST Access Enforcement](https://csrc.nist.gov/glossary/term/access_enforcement)
- [RFC 6585 additional HTTP status codes](https://www.rfc-editor.org/rfc/rfc6585.html)
