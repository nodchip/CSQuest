# 工房で通行証と持ち場を確かめる

CS2023 の OS-Protection を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 方針と名簿・通行証 | 既存の門番模型で記録係と配達係に必要な庫を対応させる。名簿と通行証の両方で、許す組と拒む組を同じにする。 |
| 読み書き | 同じ人でも、読み取りだけなら書く依頼は通らない。読み書きの許しを選んだときに書けることを模型で確かめる。 |
| 証・許し・控え | 証を確かめる前、証があっても担当外の台帳を頼んだとき、許可された注文を書くときの返事を別々に記録する。 |
| 配置替え | 古い許しを返し、新しい持ち場で読めることと前の庫では読めないことを試す。臨時に借りた読取りの許しも、期限後に残らないことを確かめる。 |

参考にしたWindowsの例はメモリ内のセキュリティ記述子の判定。ゲームでは模型を操作し、ファイルやアカウントの実際の変更、認証処理の実装、OS全体の権限監査は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Win32 AccessCheck](https://learn.microsoft.com/en-us/windows/win32/api/securitybaseapi/nf-securitybaseapi-accesscheck)
- [Win32 Access Control Lists](https://learn.microsoft.com/en-us/windows/win32/secauthz/access-control-lists)
- [Win32 Access Tokens](https://learn.microsoft.com/en-us/windows/win32/secauthz/access-tokens)
