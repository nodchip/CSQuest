# 四つの仕事に合う分析を選ぶ

CS2023 の DM-Analytics を扱う。既存の分類、クラスタリング、回帰、関連規則の模型をまとめ、選んだ処理で別々の結果を確かめる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 分類と群 | 二件の最近傍の種別を予測し、四件を二つの群に分けて中心を更新 | compareExamples と clusterAdvance、scikit-learn の手法 |
| 回帰 | 傾き1・2の誤差0・14と、時間4の予測5・9を比べる | regressionResult、最小二乗 |
| 関連規則 | 六件全体と四件の条件を分母に、三件の共起の割合を比較 | assocCounts、Agrawal と Srikant |

四つの固定ケースで手法を選んで計算を試す代替評価。計算の自由記述、任意のモデル構築、汎化性能・クラスタ数の選定、原因の推定、全候補の探索は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [scikit-learn 最近傍](https://scikit-learn.org/stable/modules/neighbors.html)
- [scikit-learn クラスタリング](https://scikit-learn.org/stable/modules/clustering.html)
- [scikit-learn 線形モデル](https://scikit-learn.org/stable/modules/linear_model.html)
- [Agrawal と Srikant 関連規則](https://www.vldb.org/conf/1994/P487.PDF)
