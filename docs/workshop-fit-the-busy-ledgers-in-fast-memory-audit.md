# 急いで使う台帳を、どれだけ手元に置くか決める

CS2023 の OS-Memory を扱う。CPUで計算する時間と、値を取る時間には別の要因がある。速い記憶の容量を増やすとミスが減る場合があり、最初の探索時間と費用に合わせて選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 平均時間とCPUの比較 | 直接 | 平均時間を10.4、6.4、8.48 ns、合計時間を690、665、210、185 nsと計算し、容量とCPU速度を比較する。 |
| 32 MiBの表 | 直接 | WindowsのNode.jsで二つの順序の同一合計402652008を確認。順番を交互にした5回ずつの時間の中央値が6.15 ms対48.61 msだった。 |
| OSの方針 | 代替 | コアの移動やページの置き場所と再利用、次の階層からの読取りが変わる理由を判断する。 |

表の計算は加算モデルで、主記憶のアクセスが重ならないと仮定した。Node.jsの時間は一つの環境での観察値で、キャッシュミス数や周波数、OSの配置の影響を個別に測っていない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux NUMA Memory Policy](https://docs.kernel.org/admin-guide/mm/numa_memory_policy.html)
- [Linux cache and TLB flushing](https://docs.kernel.org/core-api/cachetlb.html)
