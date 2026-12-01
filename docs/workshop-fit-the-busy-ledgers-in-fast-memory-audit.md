# 急いで使う台帳を、どれだけ手元に置くか決める

CS2023 の OS-Memory を扱う。CPUで計算する時間と、値を取る時間には別の要因がある。速い記憶の容量を増やすとミスが減る場合があり、最初の探索時間と費用に合わせて選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 台帳の探し先 | 代替 | 机、作業棚、保管庫のどこに台帳を残すかを変え、調べた順と時間を確認する。 |
| 平均時間とCPUの比較 | 直接 | 机の大きさと棚までの距離を選ぶ。棚が遠いと中型と大型の平均時間の大小が逆転する。計算を速くする場合と取り寄せを減らす場合も比べる。 |
| 表を読む順 | 模型と別計測 | ゲーム内の4行4列の表では合計136は共通で、取り寄せは行ごとに4回、列ごとに16回。別計測では Windows の Node.js で32 MiBの表を読み、合計402652008と実行時間の中央値6.15 ms、48.61 msを記録した。 |

表の計算は加算モデルで、主記憶のアクセスが重ならないと仮定した。Node.jsの時間は一つの環境での観察値で、キャッシュミス数や周波数、OSの配置の影響を個別に測っていない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux NUMA Memory Policy](https://docs.kernel.org/admin-guide/mm/numa_memory_policy.html)
- [Linux cache and TLB flushing](https://docs.kernel.org/core-api/cachetlb.html)
