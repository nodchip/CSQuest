# 祭りの道や行列は何通りになるか数えよう

CS2023 の AL-Complexity を扱う。規模と回数を具体例に結びつけ、倍率と列挙規則を読み分けた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 八種類の操作回数 | 個別教材と固定例 | 3種類の基本例は前の依頼、n log n と二次は書庫の整列、三次・指数・階乗を当依頼で比較する。 |

固定例と個別の操作による代替。任意の実装の分析、発表や自由な説明、実機の経過時間は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AL-Complexity 対応表](coverage-al-complexity.md)
- [マージソート](archive-run-sorting-audit.md)
- [選択ソート](archive-sort-work-audit.md)

## 操作型での確認

正方表の掛け算、道の部分集合、行列の順列を計算する。整列の移動と比較を別々に計数し、道と人を一つ足したときの変化を算出する。
