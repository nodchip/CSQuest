# 二つの小さい列を並べ、全体を一つにできました

CS2023 の AL-Strategies を扱う。同じ形の問題を小さく二つに分け、全ての札を使う答えにまとめた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 併合の確認 | 直接 | 二列2/3/5/7と1/4/6/8の各先頭比較で1～8を作る。長さ8なら併合の段は3、最後の併合の比較はこの入力で7。 |

固定8枚の整列例。Strassenなどの別の統合法、一般への証明、正確な計算量と実機性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.006 insertion and merge sort](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-3-insertion-sort-merge-sort/)
