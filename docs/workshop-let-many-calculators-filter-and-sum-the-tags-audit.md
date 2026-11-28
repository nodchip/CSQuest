# 並行に処理した札の合計を確かめられました

CS2023 の PDC-Programs を扱う。選択・変換・集約の各段階を操作し、CPUとGPUで合計が一致することを確認した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| CPUとGPUの再照合 | 代替 | Node Playwright からローカル Edge の WebGPU、RTX 4070（Lovelace）で計算。130要素の小計138・140・22、総計300、5要素38、65要素の該当なし0。空入力はCPU側で0と定義した。 |

固定整数での計算と選択式の教材。任意の逐次・SIMD・GPUコード、浮動小数点の丸め、メモリ・転送・実行時間、ハードウェア命令の利用は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WebGPU WGSL](https://www.w3.org/TR/WGSL/)
- [WebGPU Compute pass](https://www.w3.org/TR/webgpu/#compute-passes)
