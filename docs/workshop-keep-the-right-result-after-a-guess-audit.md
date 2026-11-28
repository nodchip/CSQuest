# 予想で進めても、正しい道の結果を残す

CS2023 の AR-Performance-Energy を扱う。予想して進めた仕事が正しいかを確認してから、外に見える状態に反映する。値が揃うのを札で待ち、独立した命令を先に実行できる条件を選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 分岐予測と投機 | 直接 | 既存のbranch-predictorとspeculative-pathの固定トレースに、予測4/6、誤経路の取り消し、確定前に記録0、最終2を照合。 |
| 動的な実行順の分析 | 代替 | Tomasuloの予約局と結果の札、別の確定機構を選び、T1=6、T2=7、T3=9と順序を確認。 |

固定の予測と命令順を扱う。実CPUの予測器、実回路の性能、元のTomasulo法の全体、一般の投機設計、自由な判断の記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Tomasulo 1967](https://doi.org/10.1147/rd.111.0025)
- [MIT 6.004 Instruction-Level Parallelism](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c21/c21s1/)
