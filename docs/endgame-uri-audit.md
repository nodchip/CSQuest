# 書庫の地図を開く URL

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字199頁、NC-Applications の CS Core トピック1と学習成果1を対象とする。空の中継塔の「二つの頼み方を比べる」に URL の５問を追加し、[DNS の依頼](endgame-dns-trace-audit.md)と合わせて、名前・IP アドレス・資源の位置を扱う。旧依頼669の相対参照の例と解決処理を再利用し、同じ範囲を重複計上しない。

| 場面 | 判断 |
| --- | --- |
| DNS の問い合わせ | HTTPS の URL からホスト名 `library.example` を選ぶ。スキームは通信方法に関わり、パスは書庫内の資源を指す。 |
| 接続先の変更 | 同じホスト名と URL でも、新しい DNS の答えが得られた後の新規接続では、新しい IP アドレスを使う。 |
| 相対参照 | `https://library.example/herbs/index.html` から `../maps/forest?season=spring#bridge` を解決し、`https://library.example/maps/forest?season=spring#bridge` を得る。 |
| HTTP/1.1 の要求 | 書庫へ直接送る GET の要求対象は `/maps/forest?season=spring`。ホスト名は Host ヘッダーで伝える。 |
| 受信後の参照 | フラグメント `#bridge` は GET の要求対象に含めず、届いた HTML 内の目印をブラウザーが参照する。 |

URL を URI の例として用いた。相対参照の解決、パス・クエリ・フラグメントの役割、HTTP/1.1 のサーバーへ直接送る要求形式を確認した。 [RFC 3986 §§3・5](https://www.rfc-editor.org/rfc/rfc3986.html) · [RFC 9112 §3.2.1](https://www.rfc-editor.org/rfc/rfc9112.html#section-3.2.1)

原則を自由に定義する代わりに、書庫の固定 URL で使う要素と役割を選ぶ。実通信、任意の URI スキーム、複数の IP アドレスからの選択、DNS 設定は評価しない。

`tests/endgame-http.test.js` と `tests/uri-paths.test.js` で解決結果、要求対象、正誤と履歴を検査した。`scripts/endgame-http.playwright.js` で Edge の 213・390・1200 px 幅から到達、誤答、フォーカス、途中再開、達成後の保存を確認した。1200 px では旧版で GET と HEAD の比較を達成済みの記録から再開して追加設問へ進んだ。`scripts/story-climax-journey.playwright.js` では新規開始から結末を経て追加設問に到達し、達成した。
