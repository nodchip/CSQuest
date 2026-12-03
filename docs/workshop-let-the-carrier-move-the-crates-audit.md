# 札を運び役に任せて別の仕事をしよう

CS2023 の AR-IO を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 範囲と向き | 四枚が入る条件、五枚や逆方向を拒否する条件を試す。 |
| 転送と待機 | AB、競合で待機、CDの順を刻ごとに試し、別の仕事を進め、完了を確認してから読み取る。 |
| 内容の保持 | 一部の転送に絞る場合は末尾を残し、範囲や向きが違えば宛先をそのまま保つ。 |
| CPUと転送の役割 | CPUが移す場合と、転送機構に任せてCPUの仕事も進む場合を比べる。 |

既存のPythonによる四バイトの照合と、小さな実行模型。三枚の範囲に書いて末尾を残す例もPythonの固定バイト列で確認した。実機のDMAやIOMMUの設定、キャッシュの同期、一般のタイミングや自由な設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux Dynamic DMA mapping Guide](https://docs.kernel.org/core-api/dma-api-howto.html)
- [Microchip USART DMA](https://onlinedocs.microchip.com/oxy/GUID-9FFD34F6-B184-4CCC-86DA-4B77CC5E5664-en-US-4/GUID-F7CA26E3-CC7E-49DD-A688-C1CA916ED720.html)
