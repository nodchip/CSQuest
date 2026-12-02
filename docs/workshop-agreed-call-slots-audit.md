# 受け渡し口をそろえて数を届けよう

CS2023 の FPL-Code を扱う。

## 検証の根拠

二つの受渡し規約の異なる場所へ値を置き、正順と逆順の出力を比較する。道具の種類を変えて選ばれる手順と、呼出しを終えたあとの残り方を考える。異なる規約の機械語を混ぜた実行や任意の C++ プログラムは扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RISC-V ABI の呼出し規約](https://riscv-non-isa.github.io/riscv-elf-psabi-doc/)
- [Microsoft x64 calling convention](https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention)
- [Itanium C++ ABI の仮想表](https://itanium-cxx-abi.github.io/cxx-abi/abi.html#vtable)
