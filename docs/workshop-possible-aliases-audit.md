# 同じ箱を指すかもしれない札を調べる

CS2023 の FPL-Analysis を扱う。代入の位置を分けない制約から、指し先と種類の候補を作る。同じ候補が重なる場合に、書込み後の読取りを前の値へ置き換えられるか検証する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 候補の伝播 | 代入の順を捨てるとp・qはAとB。具体実行の最後はpがB、qがA | 固定点までの集合の伝播と三つの代入を比較 |
| 別名の判定 | A/Bは異なる。p/A・p/Bは同じ可能性 | LLVM opt の BasicAA で NoAlias・MayAlias を実行確認。ゲームの制約分析と実際の BasicAA の実装は別 |
| 最適化への影響 | pがAなら後のAは9。Bなら3が残る。不明なら前の3で常に置き換えられない | 両分岐を固定例で検査 |

固定の箱と代入の集合、実際の LLVM の一問い合わせ例。実ツールの一般のフロー感度、部分重複、任意のポインターの自由記述や証明は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [LLVM Alias Analysis](https://llvm.org/docs/AliasAnalysis.html)
- [LLVM Passes aa-eval](https://llvm.org/docs/Passes.html#aa-eval-exhaustive-alias-analysis-precision-evaluator)
