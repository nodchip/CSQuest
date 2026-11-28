# 読み切れない伝言を待たせる方法を選べました

CS2023 の PDC-Communication を扱う。受付の待ち時間と処理の終わりを比べ、満員の時に取る行動を選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 一つの処理係の固定入力 | 代替 | Pythonの事象表で容量0の受付0,3,6,9と容量2の受付0,1,2,3を照合した。処理は3,6,9,12の完了で同じ。 |

固定の4通、FIFOの1処理係。通信の接続・セッション、複数の送り手、実効速度、OSのバッファや生産者消費者コードの作成は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Java BlockingQueue put and offer](https://docs.oracle.com/en/java/javase/26/docs/api/java.base/java/util/concurrent/BlockingQueue.html)
