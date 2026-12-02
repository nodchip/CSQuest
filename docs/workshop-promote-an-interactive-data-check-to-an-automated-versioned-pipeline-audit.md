# 朝の舟の知らせを同じ手順で作ろう

CS2023 の SPD-Interactive を扱う。

## 検証の根拠

- 両岸の全ての控えから条件に合う舟を数え、絞り込みで得られる件数を比較する。
- 翌朝の控えで、観測されたゼロと空欄を分けて扱う。手引きが異なる場合の掲載・保留を比較し、使用した版と実行日を表示する。

定期処理の模型。実際のデータ配信や入力の品質保証は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
