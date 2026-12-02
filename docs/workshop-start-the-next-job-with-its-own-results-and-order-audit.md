# 荷札がそろった仕事から始める

CS2023 の PDC-Coordination を扱う。

## 検証の根拠

必要な札と無関係の札の到着を操作して配り始める条件を確認する。同じ印を重複加算しない。西の送信と東の独立した仕事に番号を付け、受信時に両方より大きな番号に進める。任意の通信実装や複数種の論理時計は対象外。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 必要な結果と論理順序の固定照合 | 直接 | 既存のPromiseの独立実行で他の条件を待たずに作業を開始した。固定の論理時計例は max(3,4)+1=5、再送例は数える結果がA/Bの2。 |

固定の依存と三つの出来事。合意によるバリアの代替、任意のRPC、複数種類の論理時計、同時実行のコードや故障対応は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Lamport Time, Clocks, and Order](https://lamport.azurewebsites.net/pubs/time-clocks.pdf)
- [ECMAScript Promise.all](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise.all)
