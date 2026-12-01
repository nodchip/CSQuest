# 二つの小さい列を並べ、全体を一つにできました

CS2023 の AL-Strategies を扱う。同じ形の問題を小さく二つに分け、全ての札を使う答えにまとめた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 準備 | 左だけ、右だけ、両方を整列して比べる | どちらか片方が未整列なら、各組の先頭だけで次に置く札を決められない。 |
| 併合 | 左右の先頭から一枚ずつ中央へ移す | 大きい方を取ろうとすると、もう一方の先頭にある小さい札を示す。八枚そろえると次の場面へ進む。 |
| 分け方の比較 | 四枚・八枚で、並んだ列を探す場合と、混ざった列を整列する場合を試す | 探索は片側に絞る。整列では分けた各組を調べてから合わせる。 |

固定8枚の整列例。Strassenなどの別の統合法、一般への証明、正確な計算量と実機性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.006 insertion and merge sort](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-3-insertion-sort-merge-sort/)
