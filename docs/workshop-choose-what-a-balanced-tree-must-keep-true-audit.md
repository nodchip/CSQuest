# 木枠の枝を整え、急ぎの札を取り出す

CS2023 の AL-Foundational を扱う。

## 検証の根拠

片側に伸びた探索木で回転し、左右高さと中順を照合する。三枚の色を変えて赤の隣接と黒高さを独立に検査する。最小ヒープで根を取り出し、末尾の値を移して子と交換し、親子の大小を検査する。固定の例で、すべての修復や計算量の証明は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 各条件の検査 | 直接 | Pythonで30/20/10の右回転後の根20と中順10/20/30。根黒・両子赤の黒高さが同じこと、配列の全ての親子比較が成立することを検査した。 |

固定の小さい挿入と配列。平衡木の挿入・削除の全修復、数学的な高さの完全な証明、実行性能、任意のコードは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Open Data Structures Red-Black Trees](https://opendatastructures.org/ods-java/9_Red_Black_Trees.html)
- [Open Data Structures Heaps](https://opendatastructures.org/ods-java/10_Heaps.html)
