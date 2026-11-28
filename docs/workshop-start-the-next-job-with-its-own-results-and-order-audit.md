# 必要な結果だけをそろえて、次の仕事に進めました

CS2023 の PDC-Coordination を扱う。全員の終了より小さい同期の条件を使い、再送と論理順序を整理した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 必要な結果と論理順序の固定照合 | 直接 | 既存のPromiseの独立実行で他の条件を待たずに作業を開始した。固定の論理時計例は max(3,4)+1=5、再送例は数える結果がA/Bの2。 |

固定の依存と三つの出来事。合意によるバリアの代替、任意のRPC、複数種類の論理時計、同時実行のコードや故障対応は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Lamport Time, Clocks, and Order](https://lamport.azurewebsites.net/pubs/time-clocks.pdf)
- [ECMAScript Promise.all](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise.all)
