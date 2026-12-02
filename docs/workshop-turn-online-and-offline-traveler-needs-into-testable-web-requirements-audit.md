# 知らせが届かない日の案内を試そう

CS2023 の SPD-Web を扱う。

## 検証の根拠

- 連絡あり、連絡なしで前日の控えあり、連絡なしで控えがない、の三条件で読む。更新時点と現在の時刻の未確認状態を照合する。
- 時刻はどの旅人にも読める。予約を本人以外の役割で開く場合と変更する場合、本人として変更する場合を分け、表示と台帳の結果を照合する。実機や外部サービスは扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
