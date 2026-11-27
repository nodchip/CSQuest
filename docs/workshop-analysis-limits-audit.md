# 通らない道まで鏡で調べる

CS2023 の FPL-Types を扱う。型規則を調べる静的解析と実際の到達、定数条件が分かる部分解析、停止問題からの帰着を比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 静的な近似 | 問題の操作のある三つの巻物を拒む鏡。実行は終了、誤り、繰り返し | 既存 approximationResult、Cornell 静的解析の講義 |
| 分岐の解析 | 条件が定数なら到達する枝を絞れる。条件が不明なら両方を候補にする | Cornell 静的解析の講義 |
| 決定不能性 | 任意のM(w)をシミュレートして停止後にだけ固定した型不一致を実行。正確な誤り判定で停止を判定する仮定を組み立てる | Cornell CS 2110 の undecidability 講義 |

固定の例と帰着の手順選びを評価する。任意の静的解析や型検査器の実装、停止問題の独力での証明、特定の型システム全体の決定可能性や誤りの種類の全分類は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cornell CS 5150 What Static Analysis Can and Cannot Do](https://www.cs.cornell.edu/courses/cs5150/2025sp/lecture/lec22-slides-static-analysis.pdf)
- [Cornell CS 2110 講義資料](https://courses.cs.cornell.edu/cs2110/2022fa/lectures/index.html)
