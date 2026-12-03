# 二つの道具で一台の作業台を使おう

CS2023 の OS-Purpose を扱う。

## 検証の根拠

一つの作業台の時間を二つの道具に割り当て、入力を窓口から受け取ったあとに返事を作る。道具が終わると手元の控えが消える一方で、棚へ保存した数は別の道具が読める。二種類の棚で同じ読取りを使い、通し札の有無を比較する。元の別プロセスによる確認を解説と証拠に残す。任意のOS実装、実際のアクセス制御、停電・物理障害時の永続性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OSTEP Introduction](https://pages.cs.wisc.edu/~remzi/OSTEP/intro.pdf)
- [Windows Processes and Threads](https://learn.microsoft.com/en-us/windows/win32/procthread/about-processes-and-threads)
- [Linux Device Model Overview](https://docs.kernel.org/driver-api/driver-model/overview.html)
