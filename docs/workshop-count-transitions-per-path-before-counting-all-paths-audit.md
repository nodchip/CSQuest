# 帯を読む歩数と、分かれ道の数を調べよう

CS2023 の AL-Complexity を扱う。時間の機械モデルからクラスの上界と枝の受理規則を読んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 入力長 n の状態遷移 | 固定例 | 末尾で別の停止状態へ移る偶奇判定は n+1 遷移。非決定性機械の有限分岐が多項式長で止まれば決定性で列挙すると 2 の多項式乗以内になる。 |

固定の機械と説明の選択による代替。未知の言語を判定する機械の設計、一般の包含証明、自由な説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AL-Complexity 対応表](coverage-al-complexity.md)
- [Stephen Cook の公式解説](https://www.claymath.org/library/monographs/MPPc.pdf)

## 操作型での確認

帯の赤い印で偶奇の状態を更新する。終端までの遷移を数え、一候補・全候補と、一枝の長さ・全枝の作業を区別する。一般の計算量クラスへの対応は達成解説で扱う。
