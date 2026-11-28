# 繰り返し計測した差から、どれくらいの不確かさがあるか読もう

CS2023 の SE-Validation を扱う。工房は検査で見つかったことと、まだ判断できないことをまとめました。

## 検証の根拠

- 平均／8.178 ms／同じ組の一方から他方を引いた値の平均、標本標準偏差／0.039 ms／８組の差のばらつき、平均差の95％ t 区間／8.145〜8.210 ms／標本と仮定から、平均の推定に付ける区間。
- 入力と道具／変われば性能と差も変わる、繰り返しの順／連続した試行には温度や混雑の影響が重なる場合がある、検査と記録／回数と範囲を先に決め、平均と区間の前提を示す。

一台の一度の計測を使った説明です。環境の影響、差の独立性・正規性や一般の性能、信頼区間の自由な計算は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SciPy: ttest_rel and confidence_interval](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.ttest_rel.html)
