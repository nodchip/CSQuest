# 五枚目の札を置く箱を空けよう

CS2023 の SPD-Embedded を扱う。

## 検証の根拠

- 四つの固定枠が満杯のときに五枚目を保留する。読み手がいるうちは返却を拒否し、読み終わってから空いた枠を再利用する。
- 棚を調べる時間を札の枚数から求め、札が届いてから片づける場合と、先に空きを用意する場合で四拍の期限を比較する。

架空の箱と時間を使う模型。言語ごとの回収方式や、実機での停止時間の上限は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
