# 港で四刻つづく灯りを確かめよう

CS2023 の OS-Faults を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 四刻の航海 | 既存の12刻の模型で灯りと出発時刻を替え、どちらも9/12でも途中停止、四刻の成功、出発不可が異なることを見る。 |
| 対策 | 修理を速める、次の停止を遅らせる、予備へ切り替える場合を比べ、元の灯りの故障と港の停止を分ける。 |
| 時間と注文 | 同じ一時間の停止を注文が少ない時刻と多い時刻に置き、23/24時間のまま970件と910件に分かれることを確認。 |
| 検出から再開 | 東の灯りを点検し、別の灯りを使い、保存した航路の案内を読んで窓口を再開する。 |

有限の観察記録で比較する。現実のサービス停止、故障率や修理時間、実際のOSでの復旧は測定しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Google SRE Availability Table](https://sre.google/sre-book/availability-table/)
- [Linux watchdog API](https://docs.kernel.org/watchdog/watchdog-api.html)
