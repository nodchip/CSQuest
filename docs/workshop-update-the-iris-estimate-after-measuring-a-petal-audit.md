# ものさしで花びらの札を分けよう

CS2023 の AI-KRR を扱う。実測から仮説を更新し、同時確率と条件付き確率で分母を選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| UCI Irisの二種と条件付き頻度 | 実データと固定仮定 | versicolor・virginica各50件。5 cm以上はそれぞれ2件、44件。事前20%の仮定では500件当たり88と16、事後88/104=11/13。延長例は二種の条件付きの割合が同じと仮定する。 |

二種だけを同数選んだ標本の集計。自然界の事前分布や未知の花に対する予測性能、自由な導出や実装は評価しない。

## 操作型での確認

リポジトリの Iris versicolor・virginica 各50件を使い、花弁長のしきい値を4.5・5・5.5 cmで動かす。5 cm以上で44/46、同じ44件でも先にvirginicaを選ぶと44/50になる。事前割合を20%へ変える500件の見本では、種類ごとの長さの率を固定し、長い花104件中88件と計算する。二つの庭は仮想の集団で、単一の特徴による植物の確実な同定を扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AI-KRR 対応表](coverage-ai-krr.md)
- [UCI Iris データセット](https://archive.ics.uci.edu/dataset/53/iris)
- [MIT の条件付き確率とベイズ則](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_lec03.pdf)
