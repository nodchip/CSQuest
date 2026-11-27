# 機械が呼ぶ手順と覚えている値を調べる

CS2023 の FPL-Translation と FPL-Run-Time を扱う。手順を選ぶメソッド表と、コード・環境で表すクロージャを、実行とC++の出力およびLLVM IRで比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| メソッド表 | 実物の表に同じ欄を引いて異なるコードを呼ぶ。C++で表二つと間接呼出しを確認 | Itanium C++ ABI、Windows GNUターゲットのClang LLVM IR |
| 返す関数と引数 | 同じコードを持つAとBを返し、別の関数に渡して呼ぶ。捕捉した整数の保存を照合 | C++ Working Draft Lambda capture、Clang C++20 |
| 共有とコピー | 同じ環境では14を読み、別の環境に写した数は13。C++の値捕捉のコピーも確認 | 固定環境の実行、別々のC++クロージャ |

教示用の二種類の単純な表と、整数一つを保存する環境を扱う。複雑な多重継承やABIごとの表配置、最適化時の実メモリ配置、任意のコンパイラ変換は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Itanium C++ ABI Virtual Table Layout](https://itanium-cxx-abi.github.io/cxx-abi/abi.html#vtable)
- [C++ Working Draft Lambda Capture](https://eel.is/c++draft/expr.prim.lambda.capture)
