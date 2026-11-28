# 受け持つ灯りを分け、使った電力を調べる

CS2023 の AR-Logic を扱う。ファンインとファンアウト、負荷による遅れを区別する。並行処理を選ぶときは処理時間、平均電力、エネルギーの条件を比べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 出力の負荷と動的電力 | 直接 | 固定の容量、切替率0.25、電圧、周波数から負荷上限と動的電力の関係を選ぶ。 |
| 並行処理に伴う消費 | 代替 | 準備中も台が一定の電力を使う既存モデルで、台数ごとの処理時間・電力・エネルギーを比較し、条件変更を選ぶ。 |

容量・活動率・台ごとの電力は仮定。電圧と安定する速度の関係、回路の実測、電力管理、温度、自由な評価計画は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.004 CMOS Technology](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c8/c8s1/)
- [MIT Energy and Power in CMOS](https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/resources/demo_18rp/)
- [Analog Devices Gate Loading](https://www.analog.com/media/en/technical-documentation/application-notes/294542582256114777959693992461771205an280.pdf)
