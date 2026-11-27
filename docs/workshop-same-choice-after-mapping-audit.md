# 品の姿が変わっても、同じ側を選ぶか確かめる

CS2023 の FPL-Formalism を扱う。値を写す前後の結果を比較し、一様な関数の振る舞いと、型の情報を読む関数の反例を調べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 前提と結論 | 手本で選んだ側を、任意の値への対応から求める | 全域・決定的で型情報を調べないモデルの関係から導く |
| 反例 | Rustでu8からu64へ写すと、型のサイズを見る関数の結果は100対200 | 同じ型引数の形の二つの関数をrustcで実行 |
| 代替評価 | 二つの道の結果、手本からの結論と前提を選ぶ | ゲーム内の固定比較 |

二つから一つを選択する固定例。任意の多相型の自由定理、型システムのメタ理論、一般の手続きの終了や副作用は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Philip Wadler, Theorems for Free](https://homepages.inf.ed.ac.uk/wadler/topics/parametricity.html)
- [Rust size_of](https://doc.rust-lang.org/std/mem/fn.size_of.html)
