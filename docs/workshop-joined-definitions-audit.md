# 分かれ道で作った値を合流で選ぶ

CS2023 の FPL-Analysis を扱う。条件と二つの基本ブロックを合流へ結び、別々に定義した値から φ が一つ選ぶ過程をLLVMの実行と照合する。制御フローとデータフローの矢印を区別する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 基本ブロックと制御 | 入口から二枝、いずれかを通って合流する矢印 | Clang が出力した LLVM IR の br を確認 |
| 定義と使用 | base は枝と最後で共通、t と f は各枝の定義、φ で対応する値を選ぶ | LLVM opt mem2reg の phi i32 で照合 |
| 値の比較 | 固定4入力は8、9、2、0。枝ごとのφの値も説明 | LLVM IR から実行ファイルを作り、固定模型と照合 |

一つの分岐の固定例。一般の SSA 変換、メモリの別名、ループの多重の φ、自由な図やコードの記述は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [LLVM phi instruction](https://llvm.org/docs/LangRef.html#phi-instruction)
- [LLVM mem2reg](https://llvm.org/docs/Passes.html#mem2reg-promote-memory-to-register)
