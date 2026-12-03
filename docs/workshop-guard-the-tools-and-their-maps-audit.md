# 借りた道具の行き先を仕分けよう

CS2023 の OS-Principles を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 領域と窓口 | 自分の台帳、隣の台帳、装置への直接の操作、許可された窓口の依頼を比較する。 |
| 二重の保護 | 既存の装置モデルで利用者の認可とDMAの範囲、それぞれを適用した結果を記す。 |
| 工程を重ねる | 三件で読取り3刻・照合1刻の模型を実行し、一件ずつ4・8・12刻と重ねる4・7・10刻を比較する。 |
| 仕分け所への応用 | 棚を分け、係を決める構成で仕事を進め、保留になる理由を確かめる。 |

有限の割当てと時間の模型。実機のIOMMUやドライバの設定、任意の業務の設計、性能測定は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux kernel Dynamic DMA mapping guide](https://docs.kernel.org/core-api/dma-api-howto.html)
- [Linux kernel VFIO](https://docs.kernel.org/driver-api/vfio.html)
