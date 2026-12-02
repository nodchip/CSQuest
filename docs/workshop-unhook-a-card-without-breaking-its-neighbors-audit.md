# ひもでつないだ札を一枚だけ外す

CS2023 の AL-Foundational を扱う。

## 検証の根拠

片方向の直線、双方向の直線と輪を実際にたどる。前後の参照の片方しか結び直さないと、反対側から青へ戻ってしまうことを確認する。両側を直して青を外し、番兵を含む別の輪では赤と青を外して番兵の前後が自身になることを確認する。固定の参照模型であり、任意の実装や並行変更、メモリ管理は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 循環双方向の参照照合 | 直接 | Pythonで番兵Sと三つの節をつなぎ、Bの削除後のA.next=C、C.prev=A、残る二つの削除後Sの前後がSとなることを確認した。 |

固定の連結の例。一般の実装、並行な変更、回収の安全性、任意の位置探しや実性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Open Data Structures Linked Lists](https://opendatastructures.org/ods-java/3_Linked_Lists.html)
