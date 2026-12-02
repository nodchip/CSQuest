# 二枚の棚札が指す箱を確かめよう

CS2023 の FPL-Analysis を扱う。

## 検証の根拠

代入箇所の順を捨てる候補集合と、三つの具体操作を両方実行する。候補の重なりを調べ、箱を更新して初めの数を再利用できる条件を比べる。基本の LLVM BasicAA の照合例は既存の記録を参照。部分重複、任意のポインターや実ツールの推論は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [LLVM Alias Analysis](https://llvm.org/docs/AliasAnalysis.html)
- [LLVM Passes aa-eval](https://llvm.org/docs/Passes.html#aa-eval-exhaustive-alias-analysis-precision-evaluator)
