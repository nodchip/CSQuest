# 二列の札を一組ずつ足し、余る場所はそのままにする

CS2023 の AR-Performance-Energy を扱う。各担当が同じ添字の入力と出力だけを使うように割り当てる。組の端を確認し、GPUから読み戻した結果を範囲内外で照合する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| ベクトル加算の並列計画 | 実証付き代替 | ローカルEdge WebGPUの非フォールバックNVIDIA RTX 4070で符号付き整数の10,003要素を並列加算。79組×128、全10,003値を照合、先頭−228、末尾−156、範囲外109値に変更なし。ゲームでは操作を固定選択。 |

固定の整数とWebGPUの一例。自由なWGSLや別プログラム、範囲外の一般の実行挙動、整数桁あふれ、性能や異なる計算機での再現は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [W3C WebGPU](https://www.w3.org/TR/webgpu/)
- [W3C WGSL](https://www.w3.org/TR/WGSL/)
