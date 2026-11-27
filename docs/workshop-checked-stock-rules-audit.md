# 在庫を更新する前と後の約束を守る

CS2023 の FPL-Constructs を扱う。要求、計算結果、記録に残す数の条件を確かめよう。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 事前・事後 | 在庫4で要求5を拒否し、加算の誤りも検出 | 実際のClojureの :pre と :post |
| 不変条件 | 負を拒否し、以前の記録を保つ | 固定模型と非負を確かめるClojureの :post |

検査を有効にしたClojureと在庫の固定例。すべての更新経路での保証、並行更新、任意の契約の記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clojure fn の事前・事後条件](https://clojure.org/reference/special_forms#fn)
