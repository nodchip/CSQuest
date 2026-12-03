# 棚番号を先に調べ、頼まれた品だけ渡そう

CS2023 の SEC-Coding を扱う。

## 検証の根拠

三つの架空の棚に対して二つの正常と四つの拒否を照合する。既存のClangとrustcを使った独立検証の結果を保つ。ゲームは制約に合う値を返す模型で、任意のコードや領域外アクセスの操作は対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [The Rust Standard Library: slice get](https://doc.rust-lang.org/std/primitive.slice.html#method.get)
- [The Rust Standard Library: u16 checked_sub](https://doc.rust-lang.org/std/primitive.u16.html#method.checked_sub)
