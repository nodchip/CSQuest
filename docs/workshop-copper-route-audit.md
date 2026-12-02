# 門までの通行料を調べよう

CS2023 の FPL-Logic を扱う。

## 検証の根拠

案内札の項と算術値、帳面への事実追加を別々に操作する。中継点を次の区間の出発点として渡し、既存の再帰探索から経路を一つずつ取り出す。経路ごとの重さと指定値を照合する。閉路のない固定例を使い、任意の Prolog コード、一般の単一化や再帰の停止性は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SWI-Prolog Unification](https://www.swi-prolog.org/pldoc/man?predicate=%3D/2)
- [SWI-Prolog Arithmetic](https://www.swi-prolog.org/pldoc/man?predicate=is/2)
- [SWI-Prolog assertz](https://www.swi-prolog.org/pldoc/man?predicate=assertz/1)
