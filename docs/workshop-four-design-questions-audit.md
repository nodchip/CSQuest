# 少ない決まりで、必要な仕事を表せるか比べる

CS2023 の FPL-Design を扱う。単純さ、直交性、可読性、対象の仕事の表現の充足を、それぞれの例と必要な機能で検査する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 単純さと直交性 | 同じ4組を2規則で説明し、一つ変えても他を独立に選べる | 4組の列挙と[既定値の例](workshop-consistent-defaults-audit.md)を照合 |
| 可読性 | 数字5だけで単位が分かるか、名前を添えた場合と比較 | 固定例で読み取れる情報を判断 |
| 完全性 | 件数に応じた繰り返しと、破損を飛ばす処理があるか | 指定の仕事の表現を調べる。計算可能性の意味での完全性の証明とは区別 |

小さい作業用の言語設計を比べる。一般の言語の完全性、利用者の実測、自由な設計は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Rust API Guidelines, Naming](https://rust-lang.github.io/api-guidelines/naming.html)
