# 広場の支度に点検板をつなごう

CS2023 の FPL-OOP を扱う。

## 検証の根拠

板をつないだ状態に対して既存の C3 の処理を実行し、専用板と広場の板の仕事を計算する。途中で処理を止める実行、次へ渡す実行、順の異なる二枚、制約が衝突する組を個別に記録する。自由なクラスの実装や他言語の継承規則は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python のメソッド解決順](https://docs.python.org/3/howto/mro.html)
- [Python super()](https://docs.python.org/3/library/functions.html#super)
