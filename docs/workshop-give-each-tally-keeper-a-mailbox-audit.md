# 東西の集計係が別々に伝言を扱えました

CS2023 の PDC-Programs を扱う。各係が伝言を受け、自分の帳面の更新と照会を行う流れを確かめた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 独立したワーカーの固定実行 | 直接 | Node ワーカー二つは同じプロセスIDで別のスレッドIDを持つ。西のワーカーへ二件送り、自身が処理した件数が2になることを検査した。ゲームの帳面とは別の固定入出力。 |

固定された順番と状態の一例。特定のアクターフレームワーク、ネットワーク障害、複数発信元の順序、実行コア割当てや並列の性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js Worker message event](https://nodejs.org/api/worker_threads.html#event-message)
