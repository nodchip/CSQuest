# 札を外しても、残る札を前後からたどれました

CS2023 の AL-Foundational を扱う。参照を更新して一枚ずつ外し、空の場合の目印の扱いも確かめた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 循環双方向の参照照合 | 直接 | Pythonで番兵Sと三つの節をつなぎ、Bの削除後のA.next=C、C.prev=A、残る二つの削除後Sの前後がSとなることを確認した。 |

固定の連結の例。一般の実装、並行な変更、回収の安全性、任意の位置探しや実性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Open Data Structures Linked Lists](https://opendatastructures.org/ods-java/3_Linked_Lists.html)
