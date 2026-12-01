# 二つの記憶石を同じ刻で交換する

CS2023 の AR-Logic を扱う。RTLで信号の更新条件と転送を読み取る。高位合成の演算スケジュールと演算器の割当を比べ、作った回路の検証が必要なことを確かめる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同時更新と順次処理 | 直接 | 別のVerilog回路で、リセットで3・5を設定し、非ブロッキング代入の5・3→3・5、ブロッキング代入の5・5→5・5をYosysで確認。 |
| 高位合成のスケジュール | 代替 | 既存の演算器モデルを使い、一台と二台で一刻の演算の依存関係・資源割当を比較し、和26を選ぶ。 |

HDLの自由記述、複数クロック・不定値、実物の遅延、汎用の資源割当を評価しない。高位合成の時刻表は模型であり、高位合成ツールを実行した結果ではない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.004 Sequential Logic](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c5/c5s1/)
- [AMD High-Level Synthesis Scheduling and Binding](https://docs.amd.com/r/2023.1-English/ug1399-vitis-hls/Understanding-High-Level-Synthesis-Scheduling-and-Binding)
- [Yosys Formal verification](https://yosyshq.readthedocs.io/projects/yosys/en/latest/cmd/index_formal.html)

## 操作版

同じ鐘と順次の書き込みで記憶石の交換結果を比べ、計算を置く刻と台の数に応じて、依存関係と締切の結果を観測する。

`tests/workshop-circuit-experiments.test.js` で模型の出力と進行を確認する。`scripts/workshop-prepare-two-transfers-for-one-clock.playwright.js` は幅390px・1280pxで操作、保存・再開、達成、結末を検証する。
