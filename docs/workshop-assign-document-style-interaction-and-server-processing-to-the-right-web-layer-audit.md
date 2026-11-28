# 港の案内の見出し、見た目、操作、受付の処理を分担しよう

CS2023 の SPD-Web を扱う。工房は旅人に読める案内を作り、正式な予約は受付と台帳で確定しました。

## 検証の根拠

- ブラウザーで使う材料。HTML／案内を区切る見出しや、ボタンとしての意味を示す、CSS／色、読みやすい行の幅、画面の広さで変わる配置、JavaScript／選んだ便に合わせ、すでに得た情報から画面を更新する。
- 画面と受付。ブラウザー／入力しやすくし、送信して返事を見せる、受付側のプログラム／例えばPHPやサーバー側JavaScriptで、正式な状態と条件を検査する、台帳／利用できる空きと、確定した予約を保存する。

固定の二層と台帳の役割を選びます。任意の言語による自由な実装、PHP実機の運用や外部サービスの利用は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WHATWG HTML Living Standard](https://html.spec.whatwg.org/)
- [W3C CSS Snapshot](https://www.w3.org/TR/css/)
- [PHP Manual: Introduction](https://www.php.net/manual/en/intro-whatis.php)
