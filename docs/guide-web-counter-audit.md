# 薬草の受付と旅のしおりをつなぐ

旅人の案内所の依頼 `guide-web-counter` は「旅に合う案内道具を選ぶ」「案内道具の反応を確かめる」の達成後に受けられる。

| CS2023 原典 | 体験と判定 |
| --- | --- |
| SPD-Common CS Core 学習成果3（印字302頁） | 表示・規則の適用・在庫の保存を三つの役割に対応づける。２個あるときの１個と３個の申込みについて、処理の順と結果を検査する。表示の変更を別の役割に閉じ込める判断も行う。 |
| SPD-Common CS Core 学習成果4（印字303頁） | Ａが１件申し込んだあとにＢとは別の状態で再訪する。Cookie とサーバーの記録の対応、端末での消去とサーバーの失効を区別する。端末の表示設定と端末間で読む予約をどこに保存するか選ぶ。 |
| SPD-Web KA Core 学習成果3（印字303頁） | 同じ区間の値から合計を出す処理と、画面から遠隔の在庫を予約する処理を比較する。圏外でも合計を計算し、返事のない予約を未確認とする。入力や応答と処理を分けて説明する。 |

代替評価には、役割の割当て、処理の並べ替え、状態の保存先と失敗時の動きの選択を使う。任意の Web 構成の設計、自由な比較と説明は評価外。在庫は同時に更新されない例とする。しおりの番号は架空の値で、本人認証・安全なセッションの構築・実運用は扱わない。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)、[Microsoft の３層モデル](https://learn.microsoft.com/en-us/windows/win32/cossdk/using-a-three-tier-architecture-model)、[HTTP の性質](https://www.rfc-editor.org/rfc/rfc9110.html)、[HTTP の状態管理](https://www.rfc-editor.org/rfc/rfc6265.html)、[HTML 標準の Web Storage](https://html.spec.whatwg.org/multipage/webstorage.html)。
- `tests/guide-web-counter.test.js` は在庫の許可と不足、誤順、二人の記録、端末消去と受付失効、圏外と接続中の結果を検査した。既存の３層とセッションのテストも確認した。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。画面からの直接更新、旅人の記録を混ぜる案を差し戻し、全８段階を進めた。手順の途中保存、達成ダイアログ、結末絵、再開を検査した。ローカルで作った試験用応答を使い、Edge が再訪で Cookie を送り、ページの JavaScript から読み出せず、消去後は送らないことも確かめた。 `scripts/guide-web-counter.playwright.js`
