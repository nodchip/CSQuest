# 二歩で通れる道を事実から確かめる

CS2023 の FPL-Logic を扱う。同じ中継点の二つの事実を副目標から探す。確定 Horn 節で表した有向の二歩の規則を全称含意と照合し、別の節で近道を使う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 規則から副目標へ | 水車から橋経由の門、森経由の広場を導出し、別の中継点を混ぜた誤りを確認 | SWI-Prolog で findall、固定模型の導出と照合 |
| 別の規則 | 塔には近道だけがあり、two には答えなし、open は門 | SWI-Prolog で two・open を実行 |
| 命題の形の比較 | 八通りの含意と確定 Horn 節の真偽が一致。真、真、偽だけが反例 | 既存 hmTruth で全行評価 |

有向の二歩の道を使う限定例。式や Prolog コードの自由作成、全ての論理式の Horn 節への変換、一般の証明能力を直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cornell Logic Programming](https://www.cs.cornell.edu/courses/cs4110/2025fa/lectures/slides34.pdf)
- [SWI-Prolog 公式マニュアル](https://www.swi-prolog.org/pldoc/man?section=logic)
