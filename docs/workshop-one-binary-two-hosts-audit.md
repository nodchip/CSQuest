# 同じ部品を二つの工房で動かそう

CS2023 の FPL-Design を扱う。

## 検証の根拠

実際の固定 WebAssembly の整数関数を呼び、入口の検査、小数と文字列の拒否、三入力の出力を確認する。川辺と丘は同じ部品を使える台の模型。Node.js と Edge で実物の部品を照合し、全ホストでの移植や外部機能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WebAssembly Core Specification](https://webassembly.github.io/spec/core/)
- [WebAssembly JavaScript Interface](https://webassembly.github.io/spec/js-api/)
