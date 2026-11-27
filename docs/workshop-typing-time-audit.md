# 分かれ道の誤りを見つけて直す

CS2023 の FPL-Types を扱う。二言語・二経路で型や名前の不一致の判定時点を比べ、エラーに沿って式を直し、異種の値を持つ列の設計を考える。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 動作する前・動作中の検査 | 型が合わない式が未到達でも Rust は拒否。Python はその式を評価した場合に TypeError | Rust 1.100.0 の7例と Python の6例を実行して、型・名前・列の結果を照合 |
| 型を手掛かりに直す | 整数8が必要なので、文字列の連結でなく数どうしの加算を選ぶ | Rust E0277、Python TypeError、固定の計算 |
| 将来の保守 | 異種の列、タグを持つ列、未定義名の解決、仕様全体を検査する限界 | Rust Reference、Python Language Reference |

固定の数、文字、真偽の分岐で判定する。静的型付けで常に未完了の仕事が見つかることや、動的型付けの言語で文法の検査がないことは前提としない。実言語の全例や、自由な説明・コード作成は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Rust Book Data Types](https://doc.rust-lang.org/book/ch03-02-data-types.html)
- [Rust Reference Types](https://doc.rust-lang.org/reference/types.html)
- [Python Data Model](https://docs.python.org/3/reference/datamodel.html)
