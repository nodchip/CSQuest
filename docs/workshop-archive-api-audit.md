# 倉庫の控えを便ごとに台帳に写そう

CS2023 の FPL-Parallel を扱う。

## 検証の根拠

二つの便を配置した架空の倉庫と台帳を使う。同じ番号の書込みを繰り返し、新規・更新・見つからない場合を既存の模型で比較する。読み取りの失敗時は台帳を更新せず、成功した場合は対象の番号と内容を照合する。実ネットワーク、同時更新、任意のサービス実装は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [HTTP Semantics RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html)
- [Node.js HTTP documentation](https://nodejs.org/api/http.html)
