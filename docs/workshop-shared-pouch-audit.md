# 数と灯りに同じ袋の設計を使う

CS2023 の FPL-Types を扱う。型を決め打ちした袋と型を選べる袋、共通の先頭取得と型の条件を比較し、ライブラリの Vec の具体化を試す。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 袋の設計 | 数専用、数の型を選んだ袋、点灯の型を選んだ袋に入れられる品を照合 | 既存 pouchReplay、Rust Book Generics |
| 関数とライブラリ | プレビューのTを要素と結果で共有し、数・真偽・空で比較 | Rust標準ライブラリ。有効な入力、誤った追加と結果の型、境界なし比較、境界付き比較の5例をRust 1.100.0で照合 |
| 型に付ける条件 | 先頭の参照は無条件、大小比較にPartialOrdを付けて操作を許す | Rust Book Traits |

固定の袋・関数の組み立て札、保つ型と条件を評価する。コードや任意のジェネリック API の設計、Rust の借用や寿命の詳細、全ての多相性の分類はこの依頼では評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Rust Book Generic Data Types](https://doc.rust-lang.org/stable/book/ch10-01-syntax.html)
- [Rust Book Traits](https://doc.rust-lang.org/stable/book/ch10-02-traits.html)
- [Rust Vec 標準ライブラリ](https://doc.rust-lang.org/std/vec/)
- [Rust slice::first](https://doc.rust-lang.org/std/primitive.slice.html#method.first)
