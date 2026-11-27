# 機械の部品どうしで値を受け渡す

CS2023 の FPL-Code を扱う。二つのABIの引数と戻り値、直接呼出しと間接呼出し、三つの記憶領域に対応する機械の命令を調べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 規約 | x64ではECX・EDXからEAX、RISC-Vではa0・a1からa0 | Clangの両方の命令出力で照合。RISC-Vは実機で未実行 |
| 受渡し | 同じ規約で47。引数を入れ替えた模型では74 | 別々のファイルをWindows向けにコンパイルしてリンク。規約が違うバイナリーの実行は行わず |
| 仮想呼出し | 同じ引数5で標準15、追加25 | Windowsの間接callqとプログラムの出力で確認 |
| 記憶 | 大域stamp、スタックの枠、mallocとfree | Clang -O0で生成した命令と、入力4で14となる出力を確認 |

固定の整数、二つのABI、C++の一つの仮想呼出しを扱う。任意の引数型、実行中に規約が食い違うバイナリー、最適化で間接呼出しが除かれる場合、自由な説明や実装は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RISC-V ABI の呼出し規約](https://riscv-non-isa.github.io/riscv-elf-psabi-doc/)
- [Microsoft x64 calling convention](https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention)
- [Itanium C++ ABI の仮想表](https://itanium-cxx-abi.github.io/cxx-abi/abi.html#vtable)
