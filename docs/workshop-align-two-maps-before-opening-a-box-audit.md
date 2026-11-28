# 二枚の地図を合わせて、工房ごとに別の棚を使う

CS2023 の OS-Virtualization を扱う。ゲストは自分の番地の対応を、仮想化する側は実機への対応を決める。CPUと入出力の支援は、独立した見え方と許可を保ちながら管理する作業を減らす。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 二段階の番地と許可 | 直接 | 既存の模型で同じ仮想670とゲスト物理414が実機1438、1950になること、ゲストまたは実機側で書込みを拒否できることを照合。 |
| 装置とCPUの支援 | 代替 | KVMの変換、Intelの仮想化機能、virtioを資料で比較し、ゲストに見える装置と実機の役割を選ぶ。 |

表の数値は模型。実際のゲストを稼働させてCPUや装置の支援を測定しておらず、実機運用や一般の構成の安全性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux KVM x86 MMU](https://docs.kernel.org/virt/kvm/x86/mmu.html)
- [Intel Software Developer Manuals](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html)
- [OASIS Virtio 1.3](https://docs.oasis-open.org/virtio/virtio/v1.3/virtio-v1.3.html)
