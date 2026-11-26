# 中継塔の応用層プロトコル

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)の印字199頁、NC-Applications の CS Core トピック4を対象とする。原典が例に挙げる HTTP と、名前解決に使う DNS を中継塔で扱う。どちらも要求に対応する応答を操作し、HTTP の資源の取得と DNS のレコードの問い合わせを別々に体験する。

| 依頼 | 操作と確認した意味 |
| --- | --- |
| 記録を頼んで返事を読む／二つの頼み方を比べる／返事の違いを調べ直す | 道とメソッドを選んで 200 と 404 の応答を読み、GET と HEAD で本文が届くかを比べる。状態が 200 でも目的の記録と本文が一致するかを点検する。[RFC 9110 §§9.3.1–2、15.3.1、15.5.5](https://www.rfc-editor.org/rfc/rfc9110.html) |
| 地図の版を確かめる３依頼 | ETag を控えて次の GET の If-None-Match で照合する。変わっていれば 200 の本文を保存し直し、変わっていなければ 304 で控えを使う。本文量と通信の有無を区別する。[RFC 9110 §§13.1.2、15.4.5](https://www.rfc-editor.org/rfc/rfc9110.html) |
| 名前から宛先を調べる | DNS のレコード型を選び、サーバーの紹介をたどり、権威サーバーの答えを端末へ返す。取得したレコードを TTL に沿って再利用する。[RFC 1034 §§4.3、5.3](https://www.rfc-editor.org/rfc/rfc1034.html) |

HTTP の複数の依頼と DNS をまとめて、原典のトピック１件に対応づけた。各模型は固定例であり、実パケットの読解、任意の HTTP・DNS サーバーの設定、個々のプロトコルの全機能は評価しない。分散アプリケーションの構成を扱うトピック2も、HTTP の依頼だけではクライアント・サーバーの例に限られる。

正答と履歴は `tests/endgame-http.test.js`、`tests/endgame-etag-map.test.js`、`tests/endgame-names.test.js` で検査した。

ローカルのビルド版を Edge で確認した。新規開始から結末を経て中継塔へ移動し、DNS と HTTP の最初の依頼を実際に達成した。途中でブラウザーを再読み込みして、表示済みの HTTP 応答と進行を再開できた。`scripts/story-climax-journey.playwright.js`。

`scripts/endgame-http.playwright.js` と `scripts/endgame-etag-map.playwright.js` は、結末後の検証用記録から、幅 213・390・1200 px で分類からの到達、誤答、段階開放、途中の再開と達成を確認した。DNS の旧セーブとキーボードの確認は[DNS の検証記録](endgame-dns-trace-audit.md)を参照。
