# 計算台の仕事と待った刻を数えよう

CS2023 の AR-Organization を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 基本の刻 | 60、30、10件に種類別の刻を掛け、二台で140と150を求める。 |
| 停止の内訳 | 読み直しと予測外れの回数と一件あたりの追加を掛け、合計208と182にする。 |
| CPI | 完了した100件で割り、種類の数で割った値と区別する。 |
| 実時間 | 周期0.8と1.0で時間を求め、待ちが同時だった二刻を除く場合も比較する。 |

一定の種類別コストと固定の待ちの模型。実機のカウンター、異なる負荷や複雑な待ちの重なり、任意の計測設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.004 CPI and Instruction-Level Parallelism](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c21/c21s1/)
