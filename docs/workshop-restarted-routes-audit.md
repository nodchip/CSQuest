# 途中で止まった仕事の続きを確かめる

CS2023 の FPL-Constructs を扱う。異常、再開、値なしの制御の流れを比べよう。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 例外 | 通常は記録、異常時は通知。共に片付け | Node.js の try/catch/finally |
| 継続 | 再開の値4と7から14と17を追加 | BiwaScheme の call/cc |
| Option | Some(0)は次へ、Noneは次を呼ばない | Rust の and_then。結合の違いも4入力で照合 |

小さな例の比較。どの言語の継続も複数回使えるとは限らない。モナド則の証明、任意のプログラムの設計や自由な議論は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [BiwaScheme](https://www.biwascheme.org/doc/functions.html)
- [Rust Option](https://doc.rust-lang.org/std/option/enum.Option.html#method.and_then)
