# 同じ人の差、別々の人の時間、少人数の割合に合う検定を選ぼう

CS2023 の HCI-Evaluation を扱う。工房は検証の根拠と、確かめきれなかったことを残しました。

## 検証の根拠

- 案内の前後／同じ６人を二度測った／秒の平均差、二つの別の班／違う六人ずつを一度測った／秒の平均の差、地図の記号の試験／別々の二群で成功・不成功／小さい2×2表で偏りを比べる。
- 対応ありの t／p＝0.00491／同じ人ごとの差、組同士の独立性、Welch の t／p＝0.44488／独立の観測、群の分散を同じと仮定しない、Fisher の正確検定／p＝0.11888／独立の区分、2×2表の条件。
- 実行環境 SciPy 1.18.1、NumPy 2.5.5。paired ６組: 従来 40、47、41、55、48、43、変更後 34、44、37、46、46、36。差は従来 − 変更後。
- 独立群: 31、42、39、45、36、34秒と32、35、43、52、42、40秒（等分散を仮定しない）。2×2表は［［7、1］、［3、5］］。３つとも両側。

３種類の固定された架空例です。分布や独立性の検証、多重検定の補正や未提示の場面での検定選択は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SciPy: ttest_ind](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.ttest_ind.html)
- [SciPy: fisher_exact](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.fisher_exact.html)
