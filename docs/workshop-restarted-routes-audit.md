# 止まった受付と、やり直せる仕事を試そう

CS2023 の FPL-Constructs を扱う。

## 検証の根拠

既存の例外経路と Option の具体計算を再利用する。再開時は同じ処理に別の値を渡し、すでに書かれた控えが残る。継続の全仕様や任意の例外処理・プログラムの記述は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [BiwaScheme](https://www.biwascheme.org/doc/functions.html)
- [Rust Option](https://doc.rust-lang.org/std/option/enum.Option.html#method.and_then)
