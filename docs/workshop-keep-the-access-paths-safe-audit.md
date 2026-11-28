# 受付も集計も続けられるように、工房を守る

CS2023 の OS-Protection を扱う。保護は権限を持つ人が正しく記録を使い、他の仕事の影響を受けても必要な作業を続けられるようにする。誰のどんな操作かと、どの資源の不足が起きるかを分けて考える。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 資源を制限する設定 | 直接 | Windowsで新しい空のJob ObjectにCPUの上限20％を設定し、Queryで上限フラグと2000単位が読み取れることを確認。 |
| 権限と必要な仕事 | 代替 | 機密性、完全性、可用性に対し権限・分離・資源の制限と正当な使い方を選ぶ。 |

Windowsで確認したのは空のグループのCPU制限の設定と読戻し。実際の負荷の計測、OSの全制御や保護の検査は含まない。負荷の表は防御者が使う状況の比較。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Windows Job Objects](https://learn.microsoft.com/en-us/windows/win32/procthread/job-objects)
- [Windows Job CPU Rate Control](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-jobobject_cpu_rate_control_information)
- [Linux cgroup v2](https://docs.kernel.org/admin-guide/cgroup-v2.html)
