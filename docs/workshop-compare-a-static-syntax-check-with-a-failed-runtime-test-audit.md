# 決まりを読めても、木札は正しく出るかな

CS2023 の SE-Tools を扱う。

## 検証の根拠

書き方の確認と、在庫4に対する2・4・7枚の実行結果を切り分ける。元の固定コードはNode.js v26.13.1で構文検査の終了コード0、過剰申し込みの期待値照合で終了コード1を確認済み。任意のコード診断や網羅性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js: Command-line API](https://nodejs.org/api/cli.html)
- [Node.js: Test runner](https://nodejs.org/api/test.html)
