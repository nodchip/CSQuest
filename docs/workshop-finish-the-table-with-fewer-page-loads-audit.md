# 同じ台帳を何度も取り直さずに合計する

CS2023 の OS-Memory を扱う。どのページを繰り返し使うかに対して物理枠の数や置換方式を考える。OSが行う枠の割当てと、アプリが行うデータの走査の両方に改善できる箇所がある。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 枠と置換方式の検証 | 直接 | 9参照のフォルトが二枠9回・三枠3回。12参照のFIFO、LRU、理想の3・4枠を9/10、10/8、7/6と照合。 |
| 表を読む順番 | 直接 | 行、列、2×2区画のフォルト4、16、4回、同じ合計136を既存模型で確認する。 |
| 枠の配分の変更 | 代替 | 仕事の数や枠の配分を変え、ページの交換と待つ仕事の影響を判断する。 |

ページの参照列と表は有限の模型。実OSの置換、スラッシングの測定、任意のプログラムを作成する能力は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OSTEP, Beyond Physical Memory: Policies](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf)
- [Denning, The Working Set Model](https://doi.org/10.1145/363095.363141)
