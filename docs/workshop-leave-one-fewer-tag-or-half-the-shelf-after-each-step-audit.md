# 一枚ずつ進む方法と、候補を半分にする方法を区別できました

CS2023 の AL-Strategies を扱う。一枚減る場合とおおむね半分に減る場合を操作し、費用の条件を比べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定の二手順 | 直接 | 挿入は未処理4→3→2。二分探索は昇順1～16から8・12・14と比較し、13の候補を残す。 |

固定の挿入と二分探索。計算量の一般証明、任意のデータ構造での探索や実行時間、実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Open Data Structures SortedSet](https://opendatastructures.org/ods-java/6_Binary_Trees.html)
- [MIT 6.006 insertion sort and merge sort](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-3-insertion-sort-merge-sort/)
