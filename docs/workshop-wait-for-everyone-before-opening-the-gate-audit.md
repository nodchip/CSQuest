# 四人が揃ってから、一緒に次の作業へ進む

CS2023 の AR-Performance-Energy を扱う。全員で使う値が揃うまで待ってから先へ進む。次の回に同じ記憶を使うなら、前の回が終わったことも確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 再利用できるバリア | 直接 | Win32 EnterSynchronizationBarrierを4スレッドで実行し、各回で書込み後と読取り後に待った。2回の合計10/20を全員が読み、不一致0。 |
| 同期の条件を選ぶ | 代替 | 到着数を数え、最後が今の回を解放する固定モデルで、二点間の通知、ロック、全員の待ち合わせを比較。 |

4人の固定の二回とWindowsの同期機能を観測した。CPUのあらゆる実装、原子操作による独自の完全な実装、スケーラビリティ、遅延や自由記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microsoft Synchronization Barriers](https://learn.microsoft.com/en-us/windows/win32/sync/synchronization-barriers)
- [OpenMP Barriers](https://www.openmp.org/spec-html/6.1/openmpse146.html)
