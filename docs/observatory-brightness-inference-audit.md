# 灯りの見込みに幅を付ける

観測所の依頼 `observatory-brightness-inference` は、CS2023 の `MSF-Statistics` の CS Core トピック 2 と学習成果 2.a、2.b、2.d（原典の印刷ページ 190）に対応する。

| 場面 | 操作と確認 |
|---|---|
| 点灯確率の最尤推定 | 独立な８回で点灯６回、消灯２回。記録した順序の尤度は `p⁶ × (1−p)²`。対数尤度の傾きは `6/p − 2/(1−p)`。内側で傾きが正から負に変わる 3/4 が最大で、端の尤度は 0。 |
| 最大が端に来る例 | ８回すべて消灯なら尤度は `(1−p)⁸`。p=0 が最大。限られた標本からの推定値は、将来の点灯を保証しない。 |
| 正規誤差と最小二乗 | 固定した分散１の独立な誤差を仮定し、三点の観測に二直線を比べる。残差の和はどちらも２で、二乗和は 6 と 10。対数尤度は、候補によらない定数から二乗和の半分を引いた値になるため、二乗和が小さい直線を選ぶ。 |
| 母標準偏差が既知 | n=16、平均10、母標準偏差2。標準誤差は 0.5。係数1.96を掛けた誤差幅 0.98 から 95% 信頼区間 [9.02, 10.98] を求める。 |
| 母標準偏差が未知 | n=9、平均10、標本標準偏差3。標準誤差は１。自由度８の t 分布の丸めた係数2.306を用い、95% 信頼区間 [7.694, 12.306] を求める。 |
| 95% の意味 | 同じ母集団から繰り返し独立に標本を取り、区間を作る手順で、固定された母平均を含む区間の割合を考える。将来の個々の測定値を予測する範囲と区別する。 |

模型と候補を選んで、尤度、誤差と区間の両端を照合する。任意の観測から模型を選ぶこと、母集団の正規性や独立性を検証すること、自由記述による導出や説明は評価範囲外。

[計算と進行のテスト](../tests/observatory-brightness-inference.test.js)で、尤度の最大、二乗和、区間の端、誤答と依頼の開放を確認する。[ブラウザーの検証](../scripts/observatory-brightness-inference.playwright.js)では幅 213・390・1200 px で、計算結果、誤答、選択の保存と再開、キーボード操作、結末と専用の絵を確認する。

参照資料

- [CS2023 Final Report](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 18.05 の推定と尤度](https://openlearninglibrary.mit.edu/asset-v1%3AMITx%2B18.05r_10%2B2022_Summer%2Btype%40asset%2Bblock/pdf_mit18_05_s22_1805-statistics.pdf)
- [NIST/SEMATECH の平均の信頼区間](https://itl.nist.gov/div898/handbook/eda/section3/eda352.htm)
- [NIST/SEMATECH の t 分布の係数表](https://www.itl.nist.gov/div898/handbook/eda/section3/eda3672.htm)
