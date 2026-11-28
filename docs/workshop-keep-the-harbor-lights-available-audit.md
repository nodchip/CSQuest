# 灯りが消えても、港の仕事を続けられるようにする

CS2023 の OS-Faults を扱う。使えている時間が同じでも、仕事を通して止まらないかは異なる。異常を見つけ、他の仕事へ広がらないように分け、必要な状態を取り戻す仕組みを選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 灯りの稼働記録 | 直接 | 既存の12刻の模型でいずれも9/12、必要な四刻続けて使える出発が0件と6件になることを照合。 |
| OSが支える復旧 | 代替 | 時間で測る可用性、依頼の成功、故障を減らす対策、早く戻す対策、別機能への切替えを区別する。 |

有限の稼働記録と仮の受付例。実装の停止率や可用性、実OSの復旧時間、任意のシステムを説明・設計する能力は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Google SRE Availability Table](https://sre.google/sre-book/availability-table/)
- [Linux watchdog API](https://docs.kernel.org/watchdog/watchdog-api.html)
