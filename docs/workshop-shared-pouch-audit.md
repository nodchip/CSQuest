# 同じ型紙から、数の袋と灯りの袋を作ろう

CS2023 の FPL-Types を扱う。

## 検証の根拠

袋の作成と投入は既存の袋のモデルで計算する。先頭・空の扱い、大小比較に必要な条件を具体的な値で比較する。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Rust Book Generic Data Types](https://doc.rust-lang.org/stable/book/ch10-01-syntax.html)
- [Rust Book Traits](https://doc.rust-lang.org/stable/book/ch10-02-traits.html)
- [Rust Vec 標準ライブラリ](https://doc.rust-lang.org/std/vec/)
- [Rust slice::first](https://doc.rust-lang.org/std/primitive.slice.html#method.first)
