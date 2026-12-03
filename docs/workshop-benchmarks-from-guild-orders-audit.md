# 注文に合う道具を選ぼう

CS2023 の SF-Evaluation を扱う。

## 検証の根拠

短い注文が九割の日と大きな注文が九割の日で、早い道具が逆転する模型を操作する。入力が違う場合と順番が偏る場合を点検し、揃った準備で実測へ進む。実測は既存の benchmarkPair を使い、整列済み8192個と512件の探索を同じ条件で照合する。ウォームアップの一組を除いた五組から最小・中央値・最大を表示する。最後の時計の範囲は模型で比較する。非整列入力、準備や通信を含む実計測、任意のベンチマーク設計・実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SPEC CPU2017 Run and Reporting Rules](https://www.spec.org/cpu2017/docs/runrules.html)
- [W3C High Resolution Time](https://www.w3.org/TR/hr-time-3/)
