# 配達と台帳で同じ料金の道具を使おう

CS2023 の FPL-Pragmatics を扱う。

## 検証の根拠

既存の料金関数を差し替え、配達と台帳が同じ計算を呼ぶ場合と別の計算を呼ぶ場合を比べる。実際に依存をたどって循環の有無を調べ、渡す値だけで料金を出す。任意のシステムの設計や移行は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript modules](https://tc39.es/ecma262/multipage/ecmascript-language-scripts-and-modules.html#sec-modules)
