# 霧を確かめてから道を選ぶ価値が分かりました

CS2023 の AI-Agents を扱う。状態に応じた手を選ぶ価値と、必要な情報を得る費用を比較した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 観測と次の最善の手 | 固定例 | 霧の率0.6で近道の期待負担6、遠回り5。確実な観測の費用1を含め、状態に応じて選べば4。先の渡し舟のMDPでは手が次の状態の確率を変える。 |

観測が正確な固定模型。観測誤差、一般の MDP の証明、任意の情報収集の設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AI-Agents 対応表](coverage-ai-agents.md)
- [渡し舟の有限のMDPの検証](workshop-plan-for-two-ferry-days-with-action-dependent-chances-audit.md)
