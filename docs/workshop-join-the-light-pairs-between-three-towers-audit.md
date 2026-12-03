# 真ん中の塔から西と東の光をつなごう

CS2023 の AR-Quantum を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 準備 | 固定した隣接リンクから中央に揃った状態を数える。 |
| 交換 | 既存のswapBranchとswapCorrectで各測定結果のX・Z相関を再計算する。 |
| 失敗と保持 | 固定の成功率と保持条件を用い、独立な再試行を計算する。 |

物理的な量子メモリの性能、通信網の設定や実機でのエンタングルメントは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Memory-Enhanced Entanglement Connection Experiment](https://www.nature.com/articles/s41566-021-00764-4)
- [Experimental Demonstration of a Quantum Repeater Node](https://pubmed.ncbi.nlm.nih.gov/18756253/)
