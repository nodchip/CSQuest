# 荷札の束を手分けして数える

CS2023 の PDC-Programs を扱う。

## 検証の根拠

条件に合う数を一枚ずつ選び、元の数と二倍した数の加算結果を比較する。枠に札がないとき、直前の札を再読すると重複する例と、空いた枠を0と扱う例を計算する。三組の整数の小計を台ごとに受け取り、同じ札を一人で処理した合計と照合する。ブラウザーでこの整数の模型を実行し、実機での追加検証とは入力を分ける。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| CPUとGPUの再照合 | 代替 | Node Playwright からローカル Edge の WebGPU、RTX 4070（Lovelace）で計算。130要素の小計138・140・22、総計300、5要素38、65要素の該当なし0。空入力はCPU側で0と定義した。 |

任意の逐次・SIMD・GPUコード、浮動小数点の丸め、メモリ・転送・実行時間、ハードウェア命令の利用は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WebGPU WGSL](https://www.w3.org/TR/WGSL/)
- [WebGPU Compute pass](https://www.w3.org/TR/webgpu/#compute-passes)
