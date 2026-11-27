# 型の約束を決め、実行用の道具にする

CS2023 の FPL-Types を扱う。型を使って許す範囲を定める見方と、すでにある動作を記述する見方を比べ、型消去と単相化で型の確認と生成物を区別する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 規範的な型 | 型で使える種類を数・言葉に絞り、元の動作が変わるかという問いと区別 | Pfenning、既存 polyViewsRun |
| 記述的な型 | 元が受け取った種類を返す関係を数・言葉・灯りで観察 | Hanus、多相型の規範的・記述的な見方 |
| 型消去と単相化 | 同じソース型の検査。Java の消去と Rust の具体型への特化 | JLS 4.6。Rust 1.100.0 の最適化なし LLVM IR で u8 と u64 の二つの手順を確認 |

三種類の固定例を判定する。原典の用語に本文での定義はなく、ここでは型によって使用を制限する見方と、型を使って元の動作を記述する見方を例示する。観察から一般の型を証明すること、Java の全実行時メタデータ、Rust の最適化・速度や型の実装は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Pfenning Types in Logic Programming](https://www.cs.cmu.edu/~fp/papers/iclp90.pdf)
- [Hanus Polymorphic Types in Functional Logic](https://scholar.lib.vt.edu/ejournals/JFLP/jflp-mirror/articles/2001/S01-01/JFLP-A01-01.pdf)
- [Java Language Specification Type Erasure](https://docs.oracle.com/javase/specs/jls/se18/html/jls-4.html#jls-4.6)
- [Rust Book Generic Data Types](https://doc.rust-lang.org/stable/book/ch10-01-syntax.html)
