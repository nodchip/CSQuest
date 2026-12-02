# 工房の窓口に伝言を置く棚を作る

CS2023 の PDC-Communication を扱う。

## 検証の根拠

到着時刻と係の仕事時間から受付時刻と完了時刻を計算する。満員時の一件を、受け付けない場合と送り手が保留し再提示できる場合で比較する。連続到着を模型にし、棚を広くする場合と送り出す間隔を処理間隔に合わせる場合を比較する。実通信、複数の送り手と実効速度は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 一つの処理係の固定入力 | 代替 | Pythonの事象表で容量0の受付0,3,6,9と容量2の受付0,1,2,3を照合した。処理は3,6,9,12の完了で同じ。 |

固定の4通、FIFOの1処理係。通信の接続・セッション、複数の送り手、実効速度、OSのバッファや生産者消費者コードの作成は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Java BlockingQueue put and offer](https://docs.oracle.com/en/java/javase/26/docs/api/java.base/java/util/concurrent/BlockingQueue.html)
