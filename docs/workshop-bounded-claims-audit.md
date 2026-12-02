# 数え続ける道具の記録をまとめよう

CS2023 の FPL-Analysis を扱う。

## 検証の根拠

二手で終わる作業と繰り返す作業を時間を変えて動かし、合図が作業の後にあることを観察する。三粒までとした範囲に四粒を持ち込む。範囲の更新に拡大を入れたときの安定、すべての到達値を含むか、非負を示せるかを区別する。停止問題の一般の帰着は解説で扱い、操作する例は数学上の整数と固定の反復に限る。任意の停止の証明、解析器の実装、桁あふれは直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cousot and Cousot Abstract Interpretation](https://www.di.ens.fr/~cousot/COUSOTpapers/POPL77.shtml)
- [Simon Fraser University Interval Analysis](https://www.cs.sfu.ca/~wsumner/teaching/886/dataflow-interval.html)
