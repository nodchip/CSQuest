# 仕事に合わせて、計算する場所と方法を選ぶ

CS2023 の FPL-Parallel を扱う。クラウドの伸縮、HPC の分割と連携、理想的な量子回路の測定、ユビキタスの現場処理を比較する。並行・分散の利点と費用を数値と制約から選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| クラウドとHPC | 資源2、3、1を選ぶ。並行化と合流の費用により12、10、13となる | NIST SP 800-145、ORNL Frontier、固定の数値模型 |
| 量子回路 | H と H-H と H-Z-H で50/50、100/0、0/100 | IBM Quantum Learning、Python とJS で理想の振幅を照合 |
| ユビキタス | 明るさの判断を現場に置き、通信が切れても点灯。集計は復旧後に共有 | Mark Weiser の原典、固定の通信条件 |

四方式の選択と制約を固定例で代替評価する。実際のクラウド・HPC・量子実機・組み込みの導入や速度、量子アルゴリズム全体、自由な設計説明を直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST SP 800-145](https://csrc.nist.gov/pubs/sp/800/145/final)
- [Oak Ridge Leadership Computing Facility Frontier](https://www.olcf.ornl.gov/frontier/)
- [IBM Quantum Learning](https://quantum.cloud.ibm.com/learning/en/courses/utility-scale-quantum-computing/bits-gates-and-circuits)
- [Mark Weiser The Computer for the 21st Century](https://graphics.stanford.edu/courses/cs428-03-spring/Papers/readings/General/Weiser_SciAm91.htm)
