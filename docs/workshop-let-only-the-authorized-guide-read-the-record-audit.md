# 案内係に旅の記録を預ける

CS2023 の PDC-Communication を扱う。

## 検証の根拠

封をした記録を送る際、送り先を確認してから扱う。到着後は名前不明、制限された役割、閲覧を許された役割を判定し、保管する状態も確認する。操作するのは閉じたファンタジーの模型。実環境での証明書や認証情報の管理、端末の保護は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 接続と役割のローカル実行 | 代替 | テスト用固定認証情報と自己署名証明書の閉じた Node HTTPS を作り、信頼しない証明書を拒否。TLS 1.3 の正しい接続で身元なし401、見学者403、案内役200を確認した。 |

ローカルの固定設定。製品で使う認証情報や証明書の管理、端末と保管後の対策、侵入再現、一般の用途への評価は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [TLS 1.3 RFC 8446](https://www.rfc-editor.org/rfc/rfc8446.html)
- [HTTP Semantics 401 and 403](https://www.rfc-editor.org/rfc/rfc9110.html#name-client-error-4xx)
