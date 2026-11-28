# 機械がたどる道筋の時間を比べられました

CS2023 の AL-Complexity を扱う。時間の機械モデルからクラスの上界と枝の受理規則を読んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 入力長 n の状態遷移 | 固定例 | 末尾で別の停止状態へ移る偶奇判定は n+1 遷移。非決定性機械の有限分岐が多項式長で止まれば決定性で列挙すると 2 の多項式乗以内になる。 |

固定の機械と説明の選択による代替。未知の言語を判定する機械の設計、一般の包含証明、自由な説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AL-Complexity 対応表](coverage-al-complexity.md)
- [Stephen Cook の公式解説](https://www.claymath.org/library/monographs/MPPc.pdf)
