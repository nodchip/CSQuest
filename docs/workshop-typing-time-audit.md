# 灯りの指示が止まるところを直そう

CS2023 の FPL-Types を扱う。

## 検証の根拠

分岐を通るかと点検時点を切り替える模型を実行する。比較の根拠は、型が合わない式を通る場合と通らない場合、未定義名、種類を分けた列のRust 7例とPython 6例を事前に実行した結果。Rustの参照例は1.100.0で確認した。ゲームでは台が停止した時点と、作った灯りの数を別に確かめる。実コンパイラーの実装や任意の値・ソースは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Rust Book Data Types](https://doc.rust-lang.org/book/ch03-02-data-types.html)
- [Rust Reference Types](https://doc.rust-lang.org/reference/types.html)
- [Python Data Model](https://docs.python.org/3/reference/datamodel.html)
