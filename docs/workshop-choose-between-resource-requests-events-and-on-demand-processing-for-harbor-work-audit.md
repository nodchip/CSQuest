# 時刻をすぐ返し、欠航の知らせを一度届けよう

CS2023 の SPD-Web を扱う。

## 検証の根拠

- 時刻の照会はその場で返す。同じ識別子の欠航通知を二件受け、未照合なら二通、控えと照合すると一通配送する。
- 初回起動の三拍と仕事の二拍を数える。準備済みなら二拍。別の実行場所に移しても外部の控えで処理済みと照合する。実行上限四拍で五拍の仕事を中断する。準備と実行各一拍につき一枚、共有の保管に一枚という仮の費用を数える。実稼働環境は測らない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
