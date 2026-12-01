# クロックで動く計算台を組む

CS2023 の AR-Logic を扱う。同期回路の値を立上りごとに追い、ALU、PC、作業レジスタ、アドレス付き記憶の役割を区別する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 順序回路と演算器 | 直接 | シフトレジスタの各立上りを追い、4ビット加算の下位部・繰上がり・ANDの出力を比較する。 |
| 計算台の設計と検査 | 代替 | 模擬計算台の配線候補から演算選択、書き込み先、次の命令を選ぶ。別にYoWASP YosysのSATで固定のリセットと命令列を2条件で試験。 |

固定の命令表と棚2をレジスタで表した検査。一般のCPUやRAMの設計、動作周波数、実物への配置配線、設計の自由記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.004 Sequential Logic](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c5/c5s1/)
- [MIT 6.004 Building the Beta](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c13/c13s1/)
- [Yosys Formal verification](https://yosyshq.readthedocs.io/projects/yosys/en/latest/cmd/index_formal.html)

## 操作版

記憶石に光が移る時点と、四桁で加算や入力の比較をする場合の出力を観察する。初期値を変えて分岐し、棚の値と分岐先を確認する。

`tests/workshop-circuit-experiments.test.js` で模型の出力と進行を確認する。`scripts/workshop-build-a-clocked-calculation-bench.playwright.js` は幅390px・1280pxで操作、保存・再開、達成、結末を検証する。
