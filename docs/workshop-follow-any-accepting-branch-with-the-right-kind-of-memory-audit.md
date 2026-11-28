# 枝分かれしても答えにたどり着ける方法が分かりました

CS2023 の AL-Models を扱う。四種類それぞれで、候補を分けられることが何を変えるかを選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 有限状態、山札、線形の帯、一般の帯 | 固定例と一般比較 | NFAとDFAの正規言語は等価。DPDAはNPDAより制限される。同じ線形領域で線形拘束機械を決定性にできるかはこの議論からは従わない。一般のチューリング機械では公平な列挙で認識能力が一致する。 |

固定例による代替。任意の機械の変換や山札・線形領域の一般の証明、自由な比較説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AL-Models 対応表](coverage-al-models.md)
- [MIT の山札機械講義](https://live.ocw.mit.edu/courses/18-404j-theory-of-computation-fall-2020/4971cfaeab8290eb2539668bfa3287d7_m9eHViDPAJQ.pdf)
- [Savitch の原論文](https://doi.org/10.1016/S0022-0000(70)80006-X)
