# 船に間に合うよう目覚ましを合わせよう

CS2023 の SPD-Embedded を扱う。

## 検証の根拠

- 現在時刻と合図の設定を分け、旅人が必要とする六時の鳴動と手元での停止を試す。
- 電源を入れ直したときに合図の設定が残ること、現在時刻が不明な間は鳴らないこと、合わせ直すと鳴ることを順に確認する。

時計と電源の状態を扱う模型。実機の精度、電池持ち、自由なアプリ設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
