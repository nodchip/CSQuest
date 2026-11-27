# 尾根と谷から記録を選ぶ

観測所の依頼 `observatory-sample-plans` は、CS2023 の `MSF-Statistics` KA Core 学習成果 3（印刷ページ 190）に対応する。

| 場面 | 操作と確認 |
|---|---|
| 調べる日を選ぶ | 対象の16日を尾根12日と谷４日に分ける。両方から４日ずつ無作為に選ぶ方法、谷だけを調べる方法、雨の日だけを集める方法を比較する。 |
| 区域別に集計する | 各区域の推定値は 1/4 と 3/4。全体で区域が占める日数の比を使うと 3/8。標本を単純集計した 1/2 と比べる。模型では母集団の値も 3/8 だが、別の標本でも同じ値になるとは限らない。 |
| 必要な精度を考える | 対象の取りこぼし、同じ記録の写し、観測の依存を見分ける。件数のほかに、推定に必要な精度を考えて追加の観測を選ぶ。 |
| 二つの事前分布を更新する | 独立同分布のベルヌーイ模型で雨６日、雨なし２日を観測。Beta(2,2) と Beta(1,1) を Beta(8,4) と Beta(7,3) に更新し、事前と尤度の積の指数も読む。 |
| 推定結果を説明する | 95％信頼区間の手順の被覆率と、モデルの仮定のもとで未知の確率が 1/2 を超える事後確率を区別する。事前分布ごとの事後確率は 227/256 と 233/256。 |

選択と試行で、抽出計画、集計、事後分布と区間の読み方を確認する。観測所の別の依頼では、[標本の偏り](coverage-msf-statistics.md)や[区間による推定](observatory-brightness-inference-audit.md)を扱う。任意のデータで必要な標本数を決めること、依存のある観測の分析、事前分布を自力で選ぶこと、他の分布について導出や報告を書くことは評価範囲外。

[計算と進行のテスト](../tests/observatory-sample-plans.test.js)で重み、母集団と標本の違い、事後平均と確率、開放と正答判定を確認する。[ブラウザーの検証](../scripts/observatory-sample-plans.playwright.js)では幅 213・390・1200 px で表、誤答、キーボード操作、保存・再開、結末と専用の絵を確認する。

参照資料

- [CS2023 Final Report](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Penn State STAT 506 の層化抽出](https://online.stat.psu.edu/stat506/Lesson06)
- [MIT 18.05 のベータ分布と更新](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_lec15.pdf)
