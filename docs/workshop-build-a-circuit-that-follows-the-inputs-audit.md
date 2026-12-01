# 今届いた信号から、計算台の灯りをつける

CS2023 の AR-Logic を扱う。組合せ回路の入出力を決め、各組合せで期待値と照合する。FPGAで構成できる小さな表と、その表をつなぐ役割も確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 加算回路の全入力 | 直接 | 既存の一桁加算で八つの出力を表示し、別のVerilog実装をYoWASP YosysのSAT検査で算術と一致することを確認。汎用セルへ合成するとAND2、OR1、XOR2。 |
| 入力表と他の回路 | 代替 | 選択、復号、組合せ回路の全入力、LUTと配線の関係を選ぶ。 |

一桁のHDLの論理等価性と汎用回路の合成を確認した。実FPGAの配線と遅延、一般の回路設計やHDLの自由記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Yosys SAT Command](https://yosyshq.readthedocs.io/projects/yosys/en/latest/cmd/sat.html)
- [YoWASP Yosys](https://pypi.org/project/yowasp-yosys/)

## 操作版

入力を変えて、どの灯りが点くか調べる。部品も交換し、八通りの入力で正しい足し算と照合する。

`tests/workshop-circuit-experiments.test.js` で模型の出力と進行を確認する。`scripts/workshop-build-a-circuit-that-follows-the-inputs.playwright.js` は幅390px・1280pxで操作、保存・再開、達成、結末を検証する。
