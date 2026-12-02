# 板を増やして、控える仕事の手間を比べよう

CS2023 の AL-Complexity を扱う。0、発散、正の上下界を見分け、比の極限が存在しない Θ の例を確かめた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 正の基準に対する四例 | 固定例 | 最終版CS2023の項目名には Little Theta の記載があるが定義はない。MITの講義資料に従い o・ω・Θ を区別する。o と ω の共通条件には該当例がなく、Θ をそれらの共通部分として扱わない。 |

定義と固定例の選択による評価。任意の関数への証明や、原典に定義のない記法の意味の推定は求めない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AL-Complexity 対応表](coverage-al-complexity.md)
- [CS2023 最終版](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
- [MIT 講義資料の定義](https://ocw.mit.edu/courses/6-438-algorithms-for-inference-fall-2014/fe22c221d3970d565fd98272248f2320_MIT6_438F14_rec1.pdf)

## 操作型での確認

規模を操作して n、n²、n³ と n² の比を求める。閾値の通過や偶奇で異なる仕事量を計算する。有限の観察と漸近的な主張は解説で区別する。
