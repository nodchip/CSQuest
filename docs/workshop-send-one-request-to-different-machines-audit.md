# 同じ依頼を、違う装置に分かる言葉で届ける

CS2023 の OS-Devices を扱う。共通の装置インターフェースから違う装置へ依頼し、装置固有の変換や制御をドライバーに任せる。中断する場合は進行中の依頼の寿命と停止の手順も確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同じ依頼を使う二装置 | 直接 | 既存の装置模型で点灯・担当なし・権限拒否・点灯を照合し、依頼が通る層を確認する。 |
| 途中で切断する装置 | 代替 | 新しい依頼を止める、中止する、完了を確認する、使ったバッファを解放する順を選ぶ。 |
| 試験が確かめる範囲 | 代替 | 正常、非対応、権限、切断、待ち合わせの順を試す理由を選ぶ。 |

固定の装置模型と資料に基づく。実際にドライバーを作成・運用する能力、装置からの非同期の一覧、実機の電源状態や性能を評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microsoft What is a Driver?](https://learn.microsoft.com/en-us/windows-hardware/drivers/gettingstarted/what-is-a-driver-)
- [Linux driver model overview](https://docs.kernel.org/driver-api/driver-model/overview.html)
- [Linux USB URB](https://docs.kernel.org/driver-api/usb/URB.html)
