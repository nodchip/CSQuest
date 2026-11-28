# 作業を分けても、元の掲載順を守れました

CS2023 の PDC-Evaluation を扱う。重なる操作の順と、結果を掲載する時に保つ順を比較した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定の二履歴と公開順 | 代替 | 版2の書込みと重なる読取りだけが初期値1と整合。完了後の読取り1は別の書込みがない限り不整合。変換の順と公開順を別に選ぶ。 |

一つのレジスタと固定の三件の模型。一般の線形化可能性の証明、分散の失敗、同じIDの再利用、仕様の自由記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Herlihy and Wing Linearizability](https://cs.brown.edu/~mph/HerlihyW90/p463-herlihy.pdf)
