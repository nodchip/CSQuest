# 分岐を通った記録、動かさない検査、入力を変える試験を選ぼう

CS2023 の SE-Validation を扱う。工房は検査で見つかったことと、まだ判断できないことをまとめました。

## 検証の根拠

- コードカバレッジ／通った分岐や行と、まだ通っていない箇所、静的な解析／実行せずに構文、型の条件、規約などを調べる、入力を自動で変える試験／与えた範囲で、想定した性質や結果が保たれるか実行して見る。
- 入力の集合／架空の個数と許された範囲。失敗をもう一度試せる情報、実行結果／合否、期待と結果、測ったコードの範囲、未検証／他の端末や利用者、入力の意味、長い時間の動き。

固定の道具選びと正しい利用の模型です。実アプリへの攻撃用ファジングや脆弱性再現、全入力・用途の評価は扱いません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST IR 8397: Guidelines on Minimum Standards for Developer Verification of Software](https://csrc.nist.gov/pubs/ir/8397/final)
