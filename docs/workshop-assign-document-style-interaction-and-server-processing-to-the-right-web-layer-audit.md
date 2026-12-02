# 港の案内板と受付を組み立てよう

CS2023 の SPD-Web を扱う。

## 検証の根拠

- 見た目を大きくする、見出しの構造を加える、選んだ行き先で時刻を更新する、という独立した操作を検査する。
- 最後の一席を表示した二つの窓口から順に申し込み、先着の一件だけを受け付ける。台帳が空きなしになったあとも、二番目には古い表示が残る例。実際の通信・同時実行・データベースは扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WHATWG HTML Living Standard](https://html.spec.whatwg.org/)
- [W3C CSS Snapshot](https://www.w3.org/TR/css/)
- [PHP Manual: Introduction](https://www.php.net/manual/en/intro-whatis.php)
