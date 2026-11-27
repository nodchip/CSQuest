# 印を合わせる・条件を確かめる・値を出す

CS2023 の FPL-Constructs を扱う。三つの仕事に合う操作を選ぼう。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 照合 | 種類を灯り、個数を4に束縛 | SWI-Prolog の =/2 |
| 評価 | 形として4+2と6は不一致、評価結果は6 | SWI-Prolog の is/2 |
| 表明 | 4=:=4は通過、4=:=5は assertion_error | SWI-Prolog の assertion/1 |

整数の式と固定の項を扱う。任意の項、契約全般、自由な記述は直接評価しない。表明は節をデータベースへ追加する操作と区別する。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SWI-Prolog assertion/1](https://www.swi-prolog.org/pldoc/man?predicate=assertion/1)
