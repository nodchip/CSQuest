# 待たずにできる仕事から進めよう

CS2023 の AR-Organization を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 依存と実行資源 | A、B、Cを操作し、未生成の値と使用中の足し算台を待つ。AとCは同じ刻に進む。 |
| 同じ名前と値 | AとCの仮の置き場を分け、Bが使う値と確定して読める値を照合する。 |
| 並列性 | ゲームでは独立な二列の経路長を計算する。llvm-mcaのSkylakeモデルで別に400命令を再検証し、803対404刻、資源の理論目安が両方2.0であることを確かめた。 |
| 確定 | 予想と違う道で先に書くと値が残る例と、正しい道を確かめて書く例を比較する。 |

短い命令列と推定模型で、実機の性能やキャッシュ、任意の設計を検査するものではない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.004 Instruction-Level Parallelism](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c21/c21s1/)
- [LLVM llvm-mca](https://llvm.org/docs/CommandGuide/llvm-mca.html)
