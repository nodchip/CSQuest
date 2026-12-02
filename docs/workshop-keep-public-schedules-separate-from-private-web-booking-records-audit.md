# 公開の時刻と本人の控えを送り分けよう

CS2023 の SPD-Web を扱う。

## 検証の根拠

- 広場では時刻だけを返す。窓口の相手確認と本人確認のそれぞれを独立した前提として扱い、どちらかが欠ければ予約の控えを渡さない。
- 受付の印の取消しと期限を別に試す。点検用の記録は番号と時刻のみにし、一日の保存期間を過ぎたら消す。実通信、暗号、侵入試験は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
