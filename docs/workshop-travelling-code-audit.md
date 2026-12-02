# 同じ指示書を西と東の作業台で使おう

CS2023 の FPL-Systems を扱う。

## 検証の根拠

既存のバイト列をコピーして別名で更新し、元と写しを比較する。終端と固定長は TextDecoder で読む。二つの台に独立した配列を持たせ、同じ相対位置の値を読み分ける。外部の名前の解決は置き場所と参照を結ぶ固定の模型で行う。既存の Wasm とリンクの実行例に対応し、任意のローダー、共有メモリ、文字一般の分割は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WebAssembly Core Specification](https://webassembly.github.io/spec/core/)
- [Microsoft PE and COFF Specification](https://learn.microsoft.com/en-us/windows/win32/debug/pe-format)
