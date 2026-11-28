# 道具を早く作ることと、早く仕事を終えることを比べる

CS2023 の FPL-Design を扱う。Clangの同じCプログラムで翻訳時間、実行時間、出力、IRを比較し、実行頻度と実装戦略の判断につなげる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 翻訳と実行の速さ | 整数和では、翻訳とリンク108.5・115.8ms、実行19.7・5.0ms | WindowsのClang。各3回の中央値。実行時は起動時間も含む |
| 出力と表現 | 両出力799999980000000、-O2のseriesのIRで反復の印が消えた | LLVM IRを比較。別のシフト処理では同じ短縮を確認しなかった |
| 使う回数と実装 | 1回と10回の合計を仮定で比較し、変換時点を選ぶ | 固定模型。[翻訳の実際の例](workshop-two-machine-codes-audit.md)も参照 |

二つのCの例とローカル一環境の観察。一般に最適化が速いこと、全ての実装方法の速度や効率、自由な設計の正しさは直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clang Command Guide](https://clang.llvm.org/docs/CommandGuide/clang.html)
- [V8 Sparkplug](https://v8.dev/blog/sparkplug)
- [WebAssembly Core Specification](https://webassembly.github.io/spec/core/)
