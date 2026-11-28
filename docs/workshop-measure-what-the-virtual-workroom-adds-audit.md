# 別の工房として動かしたときに増える時間を測る

CS2023 の OS-Virtualization を扱う。仮想化の追加費用をCPU、メモリ、装置の経路で分け、同じ仕事で比較する。処理をまとめると減る回数と、一件ずつの待ち時間を確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同じ仕事の追加費用 | 直接 | 1000 nsの仕事で一回40 nsのやり取り0・8・2回を比べ、1000、1320、1080 nsを照合。 |
| 実行した簡易な命令読み替え | 直接 | Node.jsで三命令を25万組実行し、結果657240395が一致。七回の中央値は直接0.21 ms、命令の読み分け1.83 ms。 |
| 測る条件を選ぶ | 代替 | CPU・メモリ・装置の費用を選び、待ち時間と単位時間に終えた仕事の数を区別する。 |

数値の時間は模型か一つのNode.jsの比較で、実VMの性能値ではない。異なるハイパーバイザーや負荷、ゲストの設定、実行時の安全性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux KVM x86 MMU](https://docs.kernel.org/virt/kvm/x86/mmu.html)
- [QEMU Emulation](https://www.qemu.org/docs/master/about/emulation.html)
- [OASIS Virtio](https://docs.oasis-open.org/virtio/virtio/v1.3/virtio-v1.3.html)
