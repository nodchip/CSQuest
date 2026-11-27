# 倉庫の荷物を別の帳面に写して確かめる

CS2023 の FPL-Parallel を扱う。倉庫リストを読み、台帳の既知 ID へ同じ内容を書き、応答状態と実際の記録を確認する。再送と404を分けて検証する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 二つの資源 | 一覧の GET 200 と別の台帳の PUT、GET を行う | Node.js のローカル HTTP サーバーと実 fetch を使用 |
| 再送 | 201・200で応答は異なるが、同じ L1 の記録は一つ | RFC 9110 の冪等性、二度の PUT を実行 |
| 照合 | 保存した L1 は200で内容を返す。保存しなかった L2 は404 | ローカル HTTP と固定記録 |

固定のローカル資源と同期処理に限定。認証、外部ネットワーク、ページ送り、同時更新や再試行の一般則、自由なコード記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [HTTP Semantics RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html)
- [Node.js HTTP documentation](https://nodejs.org/api/http.html)
