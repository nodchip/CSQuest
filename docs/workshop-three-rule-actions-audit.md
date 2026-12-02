# 荷札を合わせ、数を確かめよう

CS2023 の FPL-Constructs を扱う。

## 検証の根拠

品名と数を持つ固定の項から値を取り出し、加算の形と整数の形を照合する。式を実行し、同じ条件の成否で後続が変わる例を動かす。一般の単一化、型、任意の式は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SWI-Prolog assertion/1](https://www.swi-prolog.org/pldoc/man?predicate=assertion/1)
