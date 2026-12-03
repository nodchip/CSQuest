# 舟の席の動きと、東西へ配れる席を別々に調べよう

CS2023 の SE-Formal を扱う。

## 検証の根拠

共有の予約模型から3状態を実際に列挙する。東と西の整数の小さな領域を直積・フィルターで探索する。元のTLCとZ3でも同じ結果を確認した。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [TLA+: Tools](https://lamport.azurewebsites.net/tla/tools.html)
- [Microsoft Research: Z3](https://www.microsoft.com/en-us/research/project/z3-3/)
