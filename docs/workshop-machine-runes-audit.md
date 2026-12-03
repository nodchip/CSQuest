# 同じ灯を二つの台でともそう

CS2023 の FPL-Abstraction を扱う。

## 検証の根拠

Clangを使った従来のバイト列の検証と、既存の計算機の模型を再利用した。入力・定数・乗算の札と、小棚に置く数を個々に進め、32ビットの境界で同じ結果が返ることを確認する。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WebAssembly core execution instructions](https://webassembly.github.io/spec/core/exec/instructions.html)
- [WebAssembly core binary instructions](https://webassembly.github.io/spec/core/binary/instructions.html)
- [Microsoft Windows x64 calling convention](https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention)
- [Intel Software Developer Manuals](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html)
