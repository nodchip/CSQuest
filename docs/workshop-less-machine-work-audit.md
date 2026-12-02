# 仕掛けの待ち時間と余分な札を減らそう

CS2023 の FPL-Code を扱う。

## 検証の根拠

札の計算は既存の命令札モデル、発行の検査は既存の時刻付きモデル、割当てには同時に必要な数の関係を使う。不要な写しと連続マスクは固定の操作列を実行して結果を照合する。実際のコンパイラーの全体や実機の速度は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [LLVM Code Generator](https://llvm.org/docs/CodeGenerator.html)
- [Cornell の命令選択](https://www.cs.cornell.edu/courses/cs4120/2022sp/notes/tiles/)
