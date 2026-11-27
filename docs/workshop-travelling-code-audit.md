# 同じ処理を別の作業場で動かす

CS2023 の FPL-Systems を扱う。文字列の終端と長さ、スタックとヒープの領域、別名、固定の移動可能なコードと外部データ参照を実装例と照合する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| データと文字列 | スタックのA、ヒープと別名のB。Cの最初の0まで1、固定長の列は4 | Cで文字列の範囲とコピーを実行。JavaScriptのDataView・UTF-8と固定の参照を照合 |
| コードの移動 | 同一 Wasm を二つの Instance で起動。等しい相対番地で、A=12 と B=7 | Clang wasm32 と Node WebAssembly で実行 |
| 翻訳と配置 | ClangのCOFFでは .text の相対参照が .refptr、そこから catalog_count へ。指定優先ベースが異なる二つで結果8 | llvm-objdump とローカルの x86-64 実行 |

固定バイト列と固定サイズの Wasm メモリ、同じプログラムの二配置だけを使う。任意の専用ローダー、共有メモリ、ABI、他のコード移動、文字の一般的な分割は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WebAssembly Core Specification](https://webassembly.github.io/spec/core/)
- [Microsoft PE and COFF Specification](https://learn.microsoft.com/en-us/windows/win32/debug/pe-format)
