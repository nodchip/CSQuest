# 二つの形の台帳で同じ情報を残す

CS2023 の DM-Relational を扱う。許された関係からの射影と結合、および制約付きの表現から元への変換を比べ、往復で情報が残る条件を調べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 元と分解の往復 | 判の色が倉庫で決まるとき、人・倉庫と倉庫・判を結んで元の三行を復元 | Maier 表現理論、関数従属性 |
| 戻らない場合 | 異なる二つの元の表に同じ射影ができ、戻すときに元を区別できないことを確かめる | Maier の情報保存の条件 |
| 制約と許される状態 | 関係する注文がない倉庫は結合で失われ、倉庫の色が二つある場合は元の規則を満たさない | Maier の表現理論、Hull の情報容量 |

原典は表現理論の下位範囲を列挙していない。この教材は関係 DB の制約に従う状態間の情報保存として扱う。固定の入力の判定を評価し、一般の同値性・証明、すべての表現の理論、任意のスキーマ変換の構築は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Maier The Theory of Relational Databases 第9章](https://web.cecs.pdx.edu/~maier/TheoryBook/MAIER/C09.pdf)
- [Hull Relative Information Capacity](https://epubs.siam.org/doi/10.1137/0215061)
