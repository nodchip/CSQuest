# 荷物を任せ、計算台は別の仕事を進める

CS2023 の AR-IO を扱う。CPUが送受信の準備をしてデータ移動を任せる流れを追う。転送できる範囲、通信経路の競合、完了と同期を確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 転送とCPUの重なり | 直接 | Pythonの固定の配列検査で、AB→競合→CD、結果はいずれもABCD、DMA時にだけCPUのXとYを重ねる。範囲外と逆方向を拒否し、宛先が変わらないことを確認。 |
| 装置側で必要な確認 | 代替 | CPUからの設定、完了通知、転送した長さ、必要な同期と再利用する条件を選ぶ。 |

固定の4バイトと二回の転送の模型。実デバイス、実DMA/IOMMUの設定、キャッシュコヒーレンシの実測、一般のタイミングや自由な設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux Dynamic DMA mapping Guide](https://docs.kernel.org/core-api/dma-api-howto.html)
- [Microchip USART DMA](https://onlinedocs.microchip.com/oxy/GUID-9FFD34F6-B184-4CCC-86DA-4B77CC5E5664-en-US-4/GUID-F7CA26E3-CC7E-49DD-A688-C1CA916ED720.html)
