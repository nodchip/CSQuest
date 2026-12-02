# 時刻表を少しずつ取り寄せ、途切れた返事を追おう

CS2023 の SPD-Mobile を扱う。

## 検証の根拠

- 東の港を指定し、件数上限2で三便を2件と1件に分けて取得する。次のページ位置、更新時点、正常に0件の場合と通信失敗を表示し、接続が戻ったあと読み直す。
- 予約を受け付けた直後に返事だけが届かない場合を再現する。連絡が戻ってから同じ番号で照会し、再送しても台帳に一件だけ残る。実サービスの配信保証や認可は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
