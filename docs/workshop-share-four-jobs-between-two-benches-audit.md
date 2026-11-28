# 二つの台で四つの仕事を進められました

CS2023 の PDC-Programs を扱う。仕事札を列から渡し、台の数で進み方と全体の完了時刻が変わることを確かめた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 割当てと実行 | 直接 | FIFO 列で二台の開始・完了を計算して全体6刻み。専用装置1台は合計10刻み、各仕事に1台ずつなら最長4刻み。Node Worker が複数動く環境でも物理コアの同時利用は仮定しない。 |

仕事を途中で止めない固定教材。切替えや仕事を渡す費用を時刻に含めない。OSのスケジューラー、性能・重なり、実際の物理コアの利用は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js worker threads](https://nodejs.org/api/worker_threads.html)
