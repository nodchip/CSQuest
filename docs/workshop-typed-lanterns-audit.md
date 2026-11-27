# 灯りの道具が受け取る値をそろえる

CS2023 の FPL-Types を扱う。Rust の基本型、複合型、引数や欄の型を選び、別の小さな符号付き数の模型で型の不一致と期待に反する動作を比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 基本型 | u8、f64、bool、char。範囲、真偽、小数、文字を区別 | Rust Book、Rust Reference |
| 複合型と欄 | 記録、和、配列、列、関数、参照の具体例と引数や戻り値の型を比較 | Rust Reference。Rust 1.100.0 で正例、範囲外、型が合わない引数と欄、配列長、戻り値、参照の計7例をコンパイル照合 |
| 目的の動作 | 符号のある別の小模型で3、−2を試し、型が通っても反転で不正解になる例を比較 | 既存 trySpells |

固定例の選択、接続、結果の判定を評価する。型の定義やコードの自由記述、実言語の全型、任意のプログラムの正しさの証明は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Rust Book Data Types](https://doc.rust-lang.org/book/ch03-02-data-types.html)
- [Rust Reference Types](https://doc.rust-lang.org/reference/types.html)
