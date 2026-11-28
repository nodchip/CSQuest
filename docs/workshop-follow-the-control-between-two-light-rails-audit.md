# 二本の光に共同の計算を行えました

CS2023 の AR-Quantum を扱う。二本の振幅を一つの表に置き、制御ゲートが場所と位相をどう変えるかを追った。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| テンソル積と制御ゲート | 直接 | Pythonの状態ベクトルでテンソル積の四成分、10への二通りのCNOT、HとCNOTのΦ＋、制御Z後のΦ−を照合した。 |
| 行列が動かす成分を選ぶ | 代替 | CNOTの後ろ二成分の交換、制御Zによる11の符号を四つの振幅から選ぶ。 |

理想的な二量子ビットの有限例。任意サイズの行列や回路の構成、一般のゲート合成、実機の雑音は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM Quantum Multiple Systems](https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/multiple-systems/quantum-information)
