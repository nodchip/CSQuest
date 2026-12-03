# 油の残りを知らせる台をつなごう

CS2023 の SF-Overview を扱う。

## 検証の根拠

- 同じ残数を違う書式から読み取る。0、記録なし、書式不正の違いを操作して確認する。
- 帳面の場所が伝わる前に棚を開けても読み取れない。窓口から順に頼み、帳面を受け取ってから残数を出す。
- 同じ結果を返す棚や読取部を取り替え、残数0を記録なしに変えてしまう部品との違いを観察する。
- 帳面や役割は限定している。OSの内部やライブラリの実装を自由に記述する能力は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WebAssembly Core Specification の実行モデル](https://webassembly.github.io/spec/core/intro/overview.html)
- [ECMAScript の JSON.parse](https://tc39.es/ecma262/multipage/structured-data.html#sec-json.parse)
