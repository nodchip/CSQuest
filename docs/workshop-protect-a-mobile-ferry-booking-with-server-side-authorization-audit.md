# 時刻の案内と予約の受付を別々に点検しよう

CS2023 の SPD-SEP/Mobile を扱う。

## 検証の根拠

- 公開時刻と担当窓口の控えを分ける。認証済みの持ち主かどうかを窓口で検査し、別の旅人には控えを返さない。
- 期限切れ、空欄、許可された更新、同じ札の再試行で設計を検査する。点検記録は処理結果の分類だけを残す。外部接続や侵入試験を扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
