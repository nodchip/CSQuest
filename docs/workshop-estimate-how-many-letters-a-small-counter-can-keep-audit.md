# 小さな受付の混雑と受入れを予測できました

CS2023 の PDC-Communication を扱う。有限の受付に入れる割合と平均の滞在を求め、上限を置かない時と比べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 有理数で再計算 | 直接 | K=2、λ=2、μ=4の定常確率4/7、2/7、1/7、受入れ率12/7、L=4/7、W=1/3をPythonで照合。λ=μ=4でpが各1/3、受入れ率8/3、W=3/8。 |

1受付、ポアソン到着、独立な指数処理、定常、満員は拒否の模型。実際の分布・利用者の再試行・解釈する対象、揺れ、サービスの設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT Queueing and data networks](https://web.mit.edu/dimitrib/www/Queueing_Data_Nets.pdf)
