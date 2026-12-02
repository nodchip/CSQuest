# 灯りの知らせを案内係へ届けよう

CS2023 の FPL-Logic を扱う。

## 検証の根拠

既存の Lantern クラスから公開操作で点灯している場所を読み取り、案内側に独立した集合として保存する。通行証と閉鎖の知らせを組み合わせた規則を実行し、橋が消灯した直後と資料更新後の答えを比較する。JavaScript と SWI-Prolog の実行例に対応する固定モデルで、任意のクラス・規則の作成や並行更新中の整合性は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Class Definitions](https://tc39.es/ecma262/multipage/ecmascript-language-functions-and-classes.html#sec-class-definitions)
- [SWI-Prolog Dynamic predicates](https://www.swi-prolog.org/pldoc/man?section=dynpreds)
