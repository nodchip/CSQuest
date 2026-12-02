# 同じ指示を二つの仕掛けに届けよう

CS2023 の FPL-Code を扱う。

## 検証の根拠

前処理から部品の接続まで、先行する成果物がないと次へ進めない模型を実行する。分岐の向きが異なる二台へ同じ入力を渡し、名前の解決と部品の動作を区別する。固定の C・LLVM と x86-64/AArch64 の照合は既存の記録を参照。現物の全命令や任意の言語処理系は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clang Command Guide](https://clang.llvm.org/docs/CommandGuide/clang.html)
- [LLVM Language Reference](https://llvm.org/docs/LangRef.html)
