# 機械が同じ答えを出すように作業を整理する

CS2023 の FPL-Code を扱う。実際の機械の出力と固定の模型で、命令選択、命令の発行順、レジスター割当て、単純な翻訳からの最適化を比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 命令選択 | 同じ式の札と実際の入出力を比較 | Clang -O2のx86-64 leal、RISC-V slli と addiwを確認 |
| 発行順 | 違反、5刻、合法な4刻を再生 | 既存の命令発行の検査器。一刻に1枚、読取りの待ち時間2刻の模型 |
| 割当て | 干渉する値を分離して退避1個 | 既存の割当ての検査器、Clang x86-64の実際のspill/reloadを別のC例で確認 |
| 単純な翻訳 | 一時的な写しをなくし、同じ計算を維持 | ClangによるLLVM IRで対象関数のalloca 3→0 |
| 隣り合う命令 | 下位4ビットと下位2ビットを順に残す二つのマスクを、下位2ビットの一つに置き換える | LLVM opt の instcombine で変換を確認 |

固定の計算と依存の模型。実機の発行時間を測定したものではない。実コンパイラーのスケジューラーや割当て器の全体、競合する最適化や自由な議論と実装は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [LLVM Code Generator](https://llvm.org/docs/CodeGenerator.html)
- [Cornell の命令選択](https://www.cs.cornell.edu/courses/cs4120/2022sp/notes/tiles/)
