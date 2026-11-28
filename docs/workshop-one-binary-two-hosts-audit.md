# 違う言葉の部品を、別々の場所で動かす

CS2023 の FPL-Design を扱う。JavaScriptとCをWebAssemblyで接続し、同じ60バイトの部品をNode.jsとEdgeで実行して、受渡しと移植性を確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 接続 | Cのadjustをwasm32向けに変換。固定の整数だけをJavaScriptで渡す | Clang -O2。ゲーム内で埋め込んだ実際のWebAssemblyを実行 |
| 移植性 | 同じ60バイトで入力−2、0、4の出力−3、1、9 | 同じバイト列をNode.jsとEdgeで実行した記録を照合 |
| 設計評価 | 境界の型や処理系により、役割に合う利点と検査を選択 | [所有と範囲](workshop-checks-at-the-boundary-audit.md)と[変換の時間](workshop-language-translation-costs-audit.md)も参照 |

固定の整数関数と二つのホストで確認した。すべてのOSや処理系への移植、複雑な外部機能、効率や安全性の一般の比較、任意の言語実装や議論は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WebAssembly Core Specification](https://webassembly.github.io/spec/core/)
- [WebAssembly JavaScript Interface](https://webassembly.github.io/spec/js-api/)
