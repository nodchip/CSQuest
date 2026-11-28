# 推薦を同じ試験で比べ、履歴が足りない場合を調べた

CS2023 の AI-ML を扱う。実データの保持した未来の試験で二方式を比べ、ユーザー別指標と履歴の不足を判定する。

## 検証の根拠

- GroupLens MovieLens latest-small の100836行を2017-01-01T00:00Zで切り、前86220・後14616。評価4以上を正として、前に5件以上の正、後に候補にできる未評価の正がある26人・正886組。人気順は訓練での正ユーザー数。個人化は直近5件の正との評価者集合の最大 Jaccard、同点は人気→映画ID。上位10で人気29件・10人、個人化22件・7人。行・個人ID・作品名は収録しない。

限られた研究用標本のオフライン試験。個々の履歴へのアクセス、利用者の満足、未評価の好み、実環境の推薦の影響は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GroupLens MovieLens 最新版](https://grouplens.org/datasets/movielens/latest/)
