# 門の約束が破れたとき、原因と結果をたどる

CS2023 の SF-Reliability を扱う。原因、内部の誤り、ユーザーに見えるサービスの障害を区別する。OSサービス例のENOENTは先の台帳の依頼で実際のファイル読み取りを照合済み。物理的な記憶の故障は模型を使う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 誤りが現れる経路 | 代替 | 既存のfaultResultを入力1、2、3と対処の有無で行い、正しい約束に違う結果が出る場合を選ぶ。 |
| 実際の例外 | 直接 | JavaScriptのBigIntを0nで割ってRangeErrorを発生させ、処理を終える場合と、決まった案内を返す場合を比較する。 |

固定例の代替評価で、実機に記憶故障を起こさない。例外を扱った結果がサービスの約束に沿っている場合を示し、言語によらず整数・浮動小数点の0除算が同じになるとは扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Basic Concepts and Taxonomy of Dependable and Secure Computing](https://drum.lib.umd.edu/items/6b297ffc-373b-404f-be3a-70cc849e21fd)
