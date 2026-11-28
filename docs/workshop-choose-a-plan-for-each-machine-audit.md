# 期限を守る装置、持ち運ぶ道具、受付に合う設計を選ぶ

CS2023 の OS-Purpose を扱う。三用途で評価の問いを変える。設定値、時刻と電力の単位は固定の比較模型であり、機種ごとの測定値は使わない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 期限と電力 | 代替 | 期限までの切替えを比較し、再開時間を満たす待機方式のうち使う資源が少ないものを選ぶ。 |
| 効率・堅牢性・互換性 | 代替 | 受付の検査、応答や処理量、装置への対応を条件にし、どの数・結果で設計を評価するかを選ぶ。 |

任意のOSの設計や、締切保証・電池の寿命・サーバーの負荷測定を自由に行う評価は含まない。実際の切替えと電力は環境、装置、負荷によって変わる。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux Real-Time Theory](https://docs.kernel.org/core-api/real-time/theory.html)
- [Android Power Performance](https://developer.android.com/topic/performance/power)
