# 二枚の地図で箱の置き場を探そう

CS2023 の OS-Virtualization を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 二枚の地図 | 既存模型で670番から414番を経て、琥珀は1438、青は1950へ着くことを確かめる。節の中の位置158は同じ。 |
| 書き直しの許し | 工房で拒否、門番で拒否、両方が許可する場合を既存模型で比較する。 |
| 裏側の置き場 | 同じ札の入口のまま、綴じた帳面と木箱の記録を切り替えて読み直す。 |
| まとめて届ける | 三件の伝達と一件へのまとめを実行し、伝達回数と読む札を比べる。 |

配置、許し、伝達は有限の模型。KVM や virtio の設定、実機の性能や安全性を評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux KVM x86 MMU](https://docs.kernel.org/virt/kvm/x86/mmu.html)
- [Intel Software Developer Manuals](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html)
- [OASIS Virtio 1.3](https://docs.oasis-open.org/virtio/virtio/v1.3/virtio-v1.3.html)
