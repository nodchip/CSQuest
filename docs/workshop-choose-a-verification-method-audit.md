# 工房の仕事に合う確かめ方を選ぶ

CS2023 の FPL-Methodologies を扱う。状態の有限性、仕様の前提、環境の違い、違反の影響から手法を選び、開発中の順番と保守を考える。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 選択 | 有限の作業台はモデル検査、自然数の配分は証明、実環境は統合試験 | [TLCの反例](workshop-one-worker-at-a-time-audit.md)と[Coqの仕様](workshop-allocation-with-proof-audit.md)を照合 |
| 適用の時期 | 事前の要件から、実装・変更と一緒に検査を繰り返す | 役割と性質を固定の例から選ぶ |
| 費用と限界 | 重要な違反を優先し、範囲外や前提を調べる | 実時間や費用の一般的な見積もりは扱わない |

三つの例の代替評価。未提示の製品での検証計画、効用や費用の実測、自由な議論は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [TLC](https://lamport.azurewebsites.net/tla/tlc.html)
- [Software Foundations](https://softwarefoundations.cis.upenn.edu/)
