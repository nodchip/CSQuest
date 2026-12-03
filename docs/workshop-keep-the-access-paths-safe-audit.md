# 受付と集計にそれぞれ仕事を渡す

CS2023 の OS-Protection を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 台帳を読む・書く | 受付の書き込み、集計の読み取りを許可し、集計による書き込みと来訪者の読み取りは拒否する。 |
| 足りない場所 | 作業台の時間、手元の札、保管棚の段の三つで、集計にすべて使う場合と受付に必要な分を残す場合を試す。 |
| 設定と試行 | 模型に五刻のうち一刻までという上限を記す。仕事なし、仕事ありを実行し、設定した値と実際の利用時間の違いを見る。 |
| 営業中の確認 | 受付の注文と集計からの変更依頼を出す。受付の時間を確保したあとも集計の変更は拒否され、通った注文だけが記録に残る。 |

Windowsで直接読み戻したのは、空のJob ObjectのCPU上限設定。ゲームの刻数は上限と利用量を区別するための模型で、実際のCPU負荷や所要時間の測定ではない。任意のOS設定や実システムの保護を検査する能力は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Windows Job Objects](https://learn.microsoft.com/en-us/windows/win32/procthread/job-objects)
- [Windows Job CPU Rate Control](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-jobobject_cpu_rate_control_information)
- [Linux cgroup v2](https://docs.kernel.org/admin-guide/cgroup-v2.html)
