# 同じ旅人の時間を組にして、統計パッケージの結果を読もう

CS2023 の HCI-Evaluation を扱う。工房は検証の根拠と、確かめきれなかったことを残しました。

## 検証の根拠

- 1／40／34、2／47／44、3／41／37、4／55／46、5／48／46、6／43／36。
- 従来 − 変更後の平均差／5.167秒、t 値 ／ 自由度／4.795 ／ 5、p値 ／ 平均差の95％区間／0.00491 ／ 2.397〜7.937秒。
- 実行環境 SciPy 1.18.1、NumPy 2.5.5。paired ６組: 従来 40、47、41、55、48、43、変更後 34、44、37、46、46、36。差は従来 − 変更後。

提示した６組の架空データとパッケージの出力を選択で読みます。コマンド入力、実データの整形、普遍的な効果や順序の影響の推定は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SciPy: ttest_rel](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.ttest_rel.html)
