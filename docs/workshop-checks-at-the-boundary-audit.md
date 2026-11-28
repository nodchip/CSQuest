# 箱を使えると判断する条件を決める

CS2023 の FPL-Design を扱う。範囲外の値と移動後の所有の扱いを調べ、言語設計の検査時点とアプリケーション側で定める条件を分ける。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 範囲 | 位置0で4、1で7、2で値なし | Rustのslice::getを実際に呼ぶ |
| 所有 | 新しい持ち主から読める。古い名前の使用はE0382 | rustcで正例と拒否例を検査。拒否例は動かさない |
| 設計判断 | いつ条件を確かめるか、仕様に残る権限を選ぶ | 固定の例で判断 |

固定のRustの型と範囲を扱う。言語やアプリがあらゆる不具合や侵入から安全であること、任意の実装・診断は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Rust Ownership](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html)
- [Rust slice::get](https://doc.rust-lang.org/std/primitive.slice.html#method.get)
