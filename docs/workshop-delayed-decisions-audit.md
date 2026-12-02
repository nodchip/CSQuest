# 必要なときにだけ灯りを動かそう

CS2023 の FPL-Pragmatics を扱う。

## 検証の根拠

既存の関数で両方を事前に実行する場合と選んだ側を実行する場合を動かし、実行順と例外を比較する。ジェネレーターから要求した枚数だけ取り出す。遅延値の共有や自由な制御構成は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript generators](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-generator-objects)
- [Haskell report Expressions](https://www.haskell.org/onlinereport/haskell2010/haskellch3.html)
