# 借りた道具に、必要な棚だけを開ける

CS2023 の OS-Principles を扱う。アプリからアクセスできる範囲と、装置によるDMAの範囲は別に制限する。仕事の境界と許可を保ったまま独立した作業を重ねると、一定時間に完了する仕事を増やせる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 装置への二重の制限 | 直接 | 既存の二装置の保護モデルで、設定4通りと、利用可能な依頼・許可外の依頼・DMA制限を照合する。 |
| 仕分け所の保護と処理量 | 代替 | 読み取り3刻・照合1刻を重ねた二段階の予定を比べ、分離、役割による許可、工程の重なりを選ぶ。 |

装置の動作と時間はゲーム内の有限模型。実機のIOMMU設定、ドライバの動作、実サービスのスループット、任意の業務の設計は評価しない。

CPU、記憶装置、セマフォで同じ仕事が後回しになる条件と緩和策は、[二人とも止まる仕事と、一人が待ち続ける仕事を見分ける](workshop-give-the-next-worker-a-turn-audit.md) で照合する。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux kernel Dynamic DMA mapping guide](https://docs.kernel.org/core-api/dma-api-howto.html)
- [Linux kernel VFIO](https://docs.kernel.org/driver-api/vfio.html)
