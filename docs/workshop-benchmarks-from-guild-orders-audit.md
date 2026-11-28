# 工房の実際の注文に近い仕事を選んで測る

CS2023 の SF-Evaluation を扱う。実際に計測して得た値と、二つの仕事の構成を示す固定模型は別欄で扱う。実測は整列済み8192個と512件の探索で、両方が同じチェックサムを返すことを毎回検証する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 代表する負荷 | 代替 | 短い依頼と大きな依頼の組成を変更し、測る内容で結論が逆転する模型を比較する。 |
| ブラウザー実測 | 直接 | 1097と同じbenchmarkPairをperformance.nowで起動する。ウォームアップの一組を除き、交互順5組で最小・中央値・最大を出す。 |

固定の計測条件を選べる。任意のベンチマーク実装、任意の入力に対する正しさの証明、非整列の入力や準備と通信を含む総時間は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SPEC CPU2017 Run and Reporting Rules](https://www.spec.org/cpu2017/docs/runrules.html)
- [W3C High Resolution Time](https://www.w3.org/TR/hr-time-3/)
