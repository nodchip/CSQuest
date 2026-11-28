# 門の状態に合う計画で、書庫に灯りを運べました

CS2023 の AI-Planning を扱う。状態と行動を区別し、前提が変わる二つの問題の計画を選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 鍵と入口、書庫の灯り | 固定のPDDL対応と代替 | 封印した門は鍵を取る→解錠→持ち込む。開いた門は持ち込みだけでよい。領域の前提と効果、問題の初期状態と目標を分ける。 同じSTRIPS領域を Pyperplan 2.1 の幅優先計画で解き、手数3と1、および二つの行動列を確認した。 |

小さいSTRIPS断片と選択式の代替。PDDLの自由記述、実行環境での計画器の選択と操作、未知の領域での設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AI-Planning 対応表](coverage-ai-planning.md)
- [Pyperplan の開発元](https://github.com/aibasel/pyperplan)
