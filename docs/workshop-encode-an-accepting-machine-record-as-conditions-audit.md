# 受理までの記録を条件の組にできました

CS2023 の AL-Complexity を扱う。受理を表す条件を選び、SATのNP完全性につながる対応を確認した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 機械の受理記録と式 | 固定例と一般構成の要点 | 固定例は3行。一般には多項式時間の境界まで受理状態を維持するモデルに整え、各時刻と各位置、記号、状態や選択肢の一意性と局所遷移を条件にできる。 |

小さい表で条件を選ぶ代替評価。任意の機械を論理式へ実装する技術、多項式上界や正しさの自由な証明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AL-Complexity 対応表](coverage-al-complexity.md)
- [Stephen Cook の公式解説](https://www.claymath.org/library/monographs/MPPc.pdf)
