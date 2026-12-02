# 荷車に載る組み合わせを見つける

CS2023 の AL-Strategies を扱う。

## 検証の根拠

荷を選ぶか外すかの全16組を生成する。プレイヤーが載せる荷を変え、布と道具の重量6を除外し、布と油の重量5・価値11を列挙結果と照合する。荷の数4、5、10で全候補数を計算する。固定の荷車の模型であり、大規模な探索の実行性能や任意入力は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 全組の照合 | 直接 | Pythonで全16部分集合を列挙。重量5以内で最大価値11を返すのはA+Bだけ。重さ6で価値13の組は除外。 |

固定の四候補。非常に大きな入力への実用性、自由な列挙、コードの実装、一般の最適化性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.006 Dynamic Programming II and knapsack](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/resources/lecture-18-dynamic-programming-part-4-rods-subset-sum-pseudopolynomial/)
