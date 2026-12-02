# 明日の灯りと仕入れを手早く支度しよう

CS2023 の FPL-Logic を扱う。

## 検証の根拠

札を実際に追加し、残す枚数と再利用を比較する。fib-tabling に空の表または前回の表を渡し、各問い合わせで計算した回数と保持件数を数える。有限の仕入れ候補は、既存の探索を用いて全探索と途中の打ち切りを実行する。非負の費用に限り、実行時間やメモリのバイト数、任意の Prolog プログラムは直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SWI-Prolog Example 1: tabling for memoizing](https://www.swi-prolog.org/pldoc/man?section=tabling-memoize)
- [SWI-Prolog term_variables/2](https://www.swi-prolog.org/pldoc/man?predicate=term_variables/2)
