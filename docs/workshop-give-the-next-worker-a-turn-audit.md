# 二人とも止まる仕事と、一人が待ち続ける仕事を見分ける

CS2023 の OS-Concurrency を扱う。デッドロックと飢餓は観察する状態が異なる。鍵の取得順をそろえる、一括で借りる、待ち時間に応じて優先度や受付順を変えるなど、問題に合う手段を選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 鍵と待ち時間の模型 | 直接 | 既存の二資源模型で逆順、同順、一括の履歴を再生し、既存の優先度模型で固定値と待ち時間で優先度を上げる場合を5刻比較。 |
| 他の資源に共通する待ち | 代替 | CPU、記憶装置、セマフォに同じ一件が後回しになる状況を分類し、緩和策と他の仕事の遅れを選ぶ。 |

有限の作業順と5刻の模型での違いを扱う。任意のアルゴリズムで待ち時間が有限になる証明や、OSの装置・セマフォの実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OSTEP Common Concurrency Problems](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf)
- [OSTEP Scheduling Introduction](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf)
