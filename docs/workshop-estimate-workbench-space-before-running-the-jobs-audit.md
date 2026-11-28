# 作業を始める前に必要な置き場所を見積もれました

CS2023 の PDC-Evaluation を扱う。一つの仕事と同時に動く仕事の資源を見積もり、実測の必要な条件を整理した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| コンパイラの出力で照合 | 直接 | Clang x64 Windowsの -O0 -fstack-usage。配列64と256バイトの二関数それぞれについて、局所のスタックの値は88と280、両方がstatic。四つの280は1120。全実行の上限ではない。 |

二つの固定関数と一つのアーキテクチャ・最適化条件。再帰を含む呼出し全体、他の処理系、静的解析器の実装、正しさ全般、待ちや電力量の実測は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clang command-line reference](https://clang.llvm.org/docs/ClangCommandLineReference.html#cmdoption-clang-fstack-usage)
