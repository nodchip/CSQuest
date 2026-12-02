# 袋を分ける道具を、試し運転と見取り図で点検しよう

CS2023 の FPL-Analysis を扱う。

## 検証の根拠

調べたい性質と資料を対応づけ、二つの入力で道具を実行する。見取り図の判定は同じ分岐規則で未試験の0を調べる。条件を直してから同じ二入力と見取り図を確認し、動的・静的に確かめた範囲を記録する。ゲームで実行するのは固定模型。実際の Clang と LLVM の照合は既存の検証を参照し、全体の正しさは直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clang Static Analyzer](https://clang.llvm.org/docs/ClangStaticAnalyzer.html)
- [LLVM Passes](https://llvm.org/docs/Passes.html)
