# 東西の係へ伝言を届ける

CS2023 の PDC-Programs を扱う。

## 検証の根拠

東西は別の受け箱と帳面を持つ。到着した札を一枚ずつ処理して、宛先の帳面だけを更新する。西へ照会してから追加の札を処理し、処理時点の値を返すことを試す。同じ二箱の内容でも、どちらの係を先に動かすかで返事の順が変わる。ゲームは各受け箱が先着順を保つ模型。複数発信元の順序保証、障害、性能は対象外。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 独立したワーカーの固定実行 | 直接 | Node ワーカー二つは同じプロセスIDで別のスレッドIDを持つ。西のワーカーへ二件送り、自身が処理した件数が2になることを検査した。ゲームの帳面とは別の固定入出力。 |

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js Worker message event](https://nodejs.org/api/worker_threads.html#event-message)
