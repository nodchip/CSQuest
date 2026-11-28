# 資格を確かめて、台帳を使ってよいか調べる

CS2023 の OS-Protection を扱う。誰の依頼かを確かめ、対象と求める操作を許可の方針と照合する。認証された同じ利用者にも、操作や対象によって異なる権限を与えられる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| Windowsのアクセスの実測 | 直接 | メモリ内のセキュリティ記述子へAccessCheckを呼び、同じトークンで読み取りのみの設定で読可・書不可、読書きの設定で読可・書可になることを確認。 |
| 方針と権限の見直し | 代替 | 対象の許可と主体の認証、アクセス制御と監査、担当変更で必要な承認と撤回を区別する。 |

Windowsの例では一時的なメモリ内の記述子だけを使い、ファイルやアカウントの実際の変更、認証そのもの、OS全体の権限移譲やアクセスの監査は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Win32 AccessCheck](https://learn.microsoft.com/en-us/windows/win32/api/securitybaseapi/nf-securitybaseapi-accesscheck)
- [Win32 Access Control Lists](https://learn.microsoft.com/en-us/windows/win32/secauthz/access-control-lists)
- [Win32 Access Tokens](https://learn.microsoft.com/en-us/windows/win32/secauthz/access-tokens)
