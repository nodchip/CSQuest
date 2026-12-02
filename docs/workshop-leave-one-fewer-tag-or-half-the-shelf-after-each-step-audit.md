# 札を一枚ずつ並べ、棚を半分ずつ探す

CS2023 の AL-Strategies を扱う。

## 検証の根拠

整列済みの範囲へ一枚ずつ挿入して未処理数が4、3、2と減ることを確かめる。整列した1～16から、8、12、14との比較で13を残して探す。一枚ずつ読む探索と二分探索で実際に比べた札を数える。固定入力で、データ構造一般の最悪計算量の証明や実性能は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定の二手順 | 直接 | 挿入は未処理4→3→2。二分探索は昇順1～16から8・12・14と比較し、13の候補を残す。 |

固定の挿入と二分探索。計算量の一般証明、任意のデータ構造での探索や実行時間、実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Open Data Structures SortedSet](https://opendatastructures.org/ods-java/6_Binary_Trees.html)
- [MIT 6.006 insertion sort and merge sort](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-3-insertion-sort-merge-sort/)
