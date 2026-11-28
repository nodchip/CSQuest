# 八つの作業台を開く

CS2023 の AR-Performance-Energy を扱う。同じ仕事が早く終わるかと、仕事を増やしても同程度に待たずに済むかを別々に調べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 強・弱スケーリングの比較 | 直接 | 直列8秒、並列92秒、連絡1秒×（人数−1）の固定条件で、Pythonの有理数計算と全5件を照合した。 |
| 実測計画を選ぶ | 代替 | 入力サイズと担当数を別々に揃え、完了時間、通信、結果を確認する条件を選ぶ。 |

固定の直列部分、均等な分担、加算できる通信費用のモデル。実機の計時、通信と計算の重なり、負荷の偏り、帯域の飽和は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NERSC Strong and weak scaling](https://docs.nersc.gov/performance/parallelism/)
- [Amdahl, Validity of the single processor approach](https://doi.org/10.1145/1465482.1465560)
