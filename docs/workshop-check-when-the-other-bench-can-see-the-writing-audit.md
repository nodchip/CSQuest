# 二つの台で記録の見える順番を確かめられました

CS2023 の PDC-Communication を扱う。各台の操作順、個々の値を原子的に扱うこと、他の活動に見える順を調べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 逐次一貫の全列挙 | 代替 | Python で二つの活動のローカル順を満たす6通りを列挙し、読取りの組が(0,1),(1,0),(1,1)に限られ、(0,0)が無いことを確認した。 |
| 対応する旗から品物を読む | 代替 | C++ の順序の仕様と既存の release/acquire の固定教材を照合した。今回は他の書き手がいないと仮定する。 |

原子的な変数を使う固定二者モデル。保留は可能な観測を示す模型で、実機での発生頻度、C++の任意プログラムの解析、自由な記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft atomic operation order](https://eel.is/c++draft/atomics.order)
- [C++ draft data races](https://eel.is/c++draft/intro.races)
