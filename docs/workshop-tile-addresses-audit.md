# 棚の番号を三つの方法で調べる

CS2023 の FPL-Systems を扱う。直接・間接・添字のアクセスと、配列・ベクトル・レコード・参照・個体の実行時表現を比べる。バイト幅と整列のある固定データを C++ で照合する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 直接・間接・添字 | 視点が違っても相対位置10で値22。二行三列の位置を比べる | C++ の実際の配列配置とゲームの DataView |
| レコードと配列 | 実測した tag/power/next は0、2、4、全体8。二件目の power は10 | Clang C++ の offsetof とアドレス比較 |
| 参照構造とベクトル・個体 | next の値9、連続するベクトルの三番目8、個体のメソッドの値7 | C++ std::vector と参照・メソッドを実行 |

固定の型とこの ABI 上の実測例。任意の ABI、境界外アクセス、オブジェクトの一般的な内部 ABI、コードの自由記述は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft vector overview](https://eel.is/c++draft/vector.overview)
- [Cornell Memory Layout](https://www.cs.cornell.edu/courses/cs3410/2024fa/notes/mem.html)
