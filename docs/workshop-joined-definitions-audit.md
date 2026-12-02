# 分かれ道の荷札を橋で受け取ろう

CS2023 の FPL-Analysis を扱う。

## 検証の根拠

片側の道だけを実行し、接続されていない場合に橋へ着かないことを観察する。通っていない小屋の札を受け取れない場合と、到着した札を読む場合を比較する。元の LLVM IR の検証で使った四入力で結果を判定し、制御の辺と def-use の辺を出発所・東側の二箇所から調べる。一般の SSA 変換、ループの多重の φ、自由な図やコードの記述は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [LLVM phi instruction](https://llvm.org/docs/LangRef.html#phi-instruction)
- [LLVM mem2reg](https://llvm.org/docs/Passes.html#mem2reg-promote-memory-to-register)
