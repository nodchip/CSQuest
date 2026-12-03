# 荷物を待たせる仕事を見つけよう

CS2023 の SF-Evaluation を扱う。

## 検証の根拠

模型で手を動かす拍と返事を待つ拍を別々に比べる。画面の実測は performance.now と User Timing を使って加工と集計を別々に計り、各計算結果を表示する。標本の模型では三拍ごとの観察が一拍だけの集計を見落とし、一拍ごとなら見えることを確かめる。待ちか加工を短くして総時間を同じ仕事で比較する。既存のNode.js v26.13.1による実測は、加工480,000,000回・集計16,000,000回で計算値995962887と95999985。インライン化とMaglevを切って得た616標本（加工578・集計21・他17）は解説に残す。ブラウザー版は回数を減らして区間を測る。汎用プロファイラーの操作や網羅的な性能調査は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js CLI CPU profiler](https://nodejs.org/api/cli.html#--cpu-prof)
- [W3C User Timing](https://www.w3.org/TR/user-timing/)
