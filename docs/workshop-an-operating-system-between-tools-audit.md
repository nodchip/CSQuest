# 共通の機械で、いくつもの道具が働く仕組みを調べる

CS2023 の OS-Purpose を扱う。OSを、用途を個別に決めるアプリと、同じ機械の資源を複数のアプリへ提供する仲介の間に置く。永続データと実行の状態を別プロセスで確認した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 仲介と共通機能 | 代替 | 一つの機器を使う異なるアプリについて、許可、入力、資源、保存を担当する窓口を選ぶ。 |
| プロセスと保存 | 直接 | Node.jsから二つの異なるOSプロセスを順に起動し、初めのプロセスの終了後、次が同じファイルを開いて値4を標準出力に返すことを実証した。 |

操作と説明を固定の例で選ぶ。任意の機器やOSの実装、停電後や物理障害でもファイルが必ず残る状態、自由記述での説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OSTEP Introduction](https://pages.cs.wisc.edu/~remzi/OSTEP/intro.pdf)
- [Windows Processes and Threads](https://learn.microsoft.com/en-us/windows/win32/procthread/about-processes-and-threads)
- [Linux Device Model Overview](https://docs.kernel.org/driver-api/driver-model/overview.html)
