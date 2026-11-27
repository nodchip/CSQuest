# 数を覚える関数を四つの皿で動かす

CS2023 の FPL-Functional を扱う。足し算・関数・呼出し・復帰を持つ小さなSECD機械を進め、入れ子のラムダ式と環境の維持・回収候補を操作する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 四つの部分 | 値、名前、制御、呼び出し元の三部品を区別する | Landin Mechanical Evaluation of Expressions、固定のSECD |
| 入れ子のラムダ式 | LDF、LDC、AP、LD、ADD、RETで (λx. λy. x + y) 3 を返し、4へ適用する | 実際に再生する小さなSECD、二つの式 |
| 到達する環境 | 返した関数だけを持つ場合のE1、内側のE1・E2、最後に参照なしを追う | 機械のS・E・Dに残る環境を走査 |

整数、変数、足し算、一引数の関数だけを扱う簡略SECDで、実行と保存・回収の説明を代替評価する。任意の式の翻訳、他の抽象機械の実装、回収器や形式的な等価性の証明は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Landin The Mechanical Evaluation of Expressions](https://doi.org/10.1093/comjnl/6.4.308)
