# 作業台を分けても同じ荷札を作ろう

CS2023 の FPL-Analysis を扱う。

## 検証の根拠

作業が読む欄と書く欄を確認し、順序を組んで実行する。二人で進める計画は、後の仕事を先に行う実行順と、必要な札を待つ順で結果を比較する。ゲームでは固定の手順を動かし、Clang のベクトル化結果は既存記録を参照。任意の並列化や依存解析は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [LLVM Auto-Vectorization](https://llvm.org/docs/Vectorizers.html)
