# 元の台帳を何度も読まずに数える

CS2023 の DM-Modeling を扱う。保存済み集計、同じ行順のビットマップ、確率的な件数推定の一部を比べ、目的と精度に合うものを選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 保存した集計 | 新しい取引を追加した後で、6束・古い5束・更新後の6束を比べる | timedReplay。PostgreSQL の実体化ビュー |
| ビットマップ | 同じ六行の西・到着のフラグをビットごとに重ね、AとDを求める | 固定のビットベクトル |
| 概算と使い分け | ハッシュの固定例で四つの箱を更新し、64・256箱の典型的な標準誤差を13.0%・6.5%と比べる | Flajolet ら HyperLogLog 原論文 |

固定モデルの行数は実測時間や更新費用を含まない。ビットマップは同じ行順を仮定する。概算は短い固定ハッシュでレジスタのみ更新し、最終推定値、補正、ハッシュの品質や統計的な保証は検証しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [PostgreSQL 実体化ビュー](https://www.postgresql.org/docs/current/rules-materializedviews.html)
- [Flajolet ら HyperLogLog](https://dmtcs.episciences.org/en/articles/3545)
