# 頼みをまとめると、いつ仕上がる？

CS2023 の OS-Virtualization を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 往復回数 | 本来の仕事1000刻に40刻ずつ加える模型で0・8・2回を試し、1000・1320・1080刻を比べる。 |
| 同じ計算 | 直接計算する方法と一枚ずつ印を読み分ける方法で、4入力は合計24、8入力は合計80。同じ結果と読み分け回数を比べる。 |
| 三種類の仕事 | 計算、置き場の案内、荷の入出力で費用を観察する。案内の再利用とまとめて渡す結果を試す。 |
| 仕上がり時刻 | 同じ四件が同じ順で届く模型で、最初と全部の仕上がりを測る。まとめて渡す場合と一枚ずつ渡す場合の優劣は指標により異なる。 |

刻は性能の模型。ハードウェア、実仮想機械またはブラウザーの実速度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux KVM x86 MMU](https://docs.kernel.org/virt/kvm/x86/mmu.html)
- [QEMU Emulation](https://www.qemu.org/docs/master/about/emulation.html)
- [OASIS Virtio](https://docs.oasis-open.org/virtio/virtio/v1.3/virtio-v1.3.html)
