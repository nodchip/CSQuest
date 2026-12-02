# 仕掛けを作る手間と、動かす手間を比べよう

CS2023 の FPL-Design を扱う。

## 検証の根拠

固定の模型で、付け替え後の答えと、実行した手順の数を比べる。準備と使用の仮定の費用を回数と組み合わせ、切替時点も操作できる。既存の Clang 測定は実測の参考とし、ゲームの刻数から実機の速度は推定しない。 従来の Windows Clang の3回中央値では、整数和の翻訳とリンクは108.5・115.8 ms、起動込みの実行は19.7・5.0 ms、別負荷のシフトは58.3・61.7 msだった。整数和の出力は両版で799999980000000。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clang Command Guide](https://clang.llvm.org/docs/CommandGuide/clang.html)
- [V8 Sparkplug](https://v8.dev/blog/sparkplug)
- [WebAssembly Core Specification](https://webassembly.github.io/spec/core/)
