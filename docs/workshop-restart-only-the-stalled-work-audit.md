# 止まった仕事を見つけ、残した記録からその仕事だけ再開する

CS2023 の OS-Faults を扱う。返事が届いていても目的とする仕事が進んでいないことがある。影響する範囲を分け、保存した記録を使って再開し、目的とする仕事が進むかを確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 停止したサービスの実験 | 直接 | WindowsのNode.jsで応答しても進捗しない子プロセスを観察。終了31を確認し、別のプロセスで保存済みoil:4、ink:2と終了0を確認する。 |
| OSや監視側の復旧 | 代替 | サービスと装置、全体で必要な復旧を分け、保護する状態と再試行や異常時の停止の条件を選ぶ。 |

専用の子プロセスと正常な一時ファイルの実験。実際のOSや装置の強制停止、保持されない記録の回復、汎用の監視システムや起動の実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js Child Process](https://nodejs.org/api/child_process.html)
- [Linux Watchdog API](https://docs.kernel.org/watchdog/watchdog-api.html)
