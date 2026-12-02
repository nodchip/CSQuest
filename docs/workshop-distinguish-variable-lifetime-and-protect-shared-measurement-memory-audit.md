# 灯りの記録を残して、書き終えた札を渡そう

CS2023 の SPD-Embedded を扱う。

## 検証の根拠

- 計算中だけ使う領域を空けて別の用途で再利用し、前回の計測値は独立して保持する。装置の値は明かり窓で読む。
- 二箇所の更新の間に読んで新旧の値が混じることを確かめ、完成してから公開する規則に変え、読み取れる値を比較する。

格納場所と同期は教材の模型。実機でのコンパイラーの出力、メモリモデル、同時実行の全条件は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
