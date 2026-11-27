# 同じ道具を二つの機械に届ける

CS2023 の FPL-Code を扱う。同じCの例を前処理、型付き構文、中間表現、二つの機械向けの命令へたどり、別々の部品をWindows向けにリンクして出力を確かめる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 翻訳 | PLUS→3、型intの条件式、LLVM IRのbr | Clangの前処理、AST出力、LLVM IRで照合 |
| 命令 | x86-64ではjleとaddl、AArch64ではb.gtとadd | Clang -O0の実際の出力。AArch64はアセンブリを照合 |
| リンク | 別に作った部品のshiftを解決、入力−1・0・4で出力0・0・7 | COFFのシンボルとリンク後のWindows実行ファイルで確認 |

一つのCプログラムを扱う。AArch64の実機での実行、他のコンパイラーの同じ命令列、任意の翻訳や説明は直接評価しない。インタプリタや、リンクを含まない翻訳もある。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clang Command Guide](https://clang.llvm.org/docs/CommandGuide/clang.html)
- [LLVM Language Reference](https://llvm.org/docs/LangRef.html)
