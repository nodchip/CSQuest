# 同じ灯りを二種類の機械でともす

CS2023 の FPL-Abstraction と FPL-Translation を扱う。同じ関数のWebAssemblyとWindows x86-64のバイトを実物と照合し、仮想スタックとネイティブのレジスタで計算を追う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 命令の表現 | Clangで同じ関数をwasm32とx86-64へ翻訳し、llvm-objdumpで確認したバイトを追う | WebAssembly Core Specification、Intel SDM |
| スタックとレジスタ | WebAssemblyの引数・定数・乗算と、Windowsのlea・retを比較 | WebAssembly 命令仕様、Microsoft x64呼出規約 |
| 実行結果 | 独立にコンパイルした呼出側と、Node上のWebAssemblyで境界を含め4入力を照合 | Clang、LLVM、Nodeのローカル実行 |

固定の関数本体の命令を扱い、モジュールヘッダーやネイティブのオブジェクト全体は表示しない。任意のバイナリ解析、他CPU・ABI、VM最適化、機械語の自由記述は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WebAssembly core execution instructions](https://webassembly.github.io/spec/core/exec/instructions.html)
- [WebAssembly core binary instructions](https://webassembly.github.io/spec/core/binary/instructions.html)
- [Microsoft Windows x64 calling convention](https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention)
- [Intel Software Developer Manuals](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html)
