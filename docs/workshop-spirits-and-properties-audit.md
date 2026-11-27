# 精霊を選ぶ問いと性質を選ぶ問いを見分ける

CS2023 の FPL-Logic を扱う。二人の精霊を固定の述語で量化し、次に二人への真偽を表す四つの性質自体を量化する。論理結合子で関係を組み、量化の順の違いを検査する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 全称と存在 | 固定した条件を二人に評価し、存在の証拠と全称の反例を確認 | 個体の列を走査する固定模型 |
| 個体と性質の量化 | 既存の predicateMask で二人に対する単項述語を全て列挙。青への問いと性質を選ぶ問いを比較 | Carnegie Mellon Quantifiers、既存の有限模型を再利用 |
| 結合子と量化の順 | AND・OR・NOT を二人で実行し、各精霊に一人と一人が全員の条件を区別 | 有限模型の論理式を全個体で検査 |

二人の有限領域と単項述語の全候補を使用。任意の論理式の自由記述、無限領域、異なる高階意味論や一般の証明は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Carnegie Mellon Quantifiers](https://www.cs.cmu.edu/~iliano/courses/14S-CMU-CS317/dl/quantifiers.pdf)
