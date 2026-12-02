# 箱を渡したあとも、使える札を確かめよう

CS2023 の FPL-Design を扱う。

## 検証の根拠

位置確認では範囲外を読まない。持ち主の移動を固定模型で動かし、札、位置、許可の順を照合する。実際の Rust による検証は既存記録を参照し、任意の型や権限の仕組みは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Rust Ownership](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html)
- [Rust slice::get](https://doc.rust-lang.org/std/primitive.slice.html#method.get)
