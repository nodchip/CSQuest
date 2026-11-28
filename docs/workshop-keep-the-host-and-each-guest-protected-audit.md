# 作業場を分けて、管理室への鍵を守る

CS2023 の OS-Virtualization を扱う。仮想化して分けた環境でも、ホストと共有する機能がある。仕事に必要な資源を限定し、管理機能と日常の処理、ホストや装置を保守する役割を分ける。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 境界と保護の範囲 | 代替 | 架空の工房で共有カーネル、仮想装置、管理機能などに必要な最小の権限を選び、実際に有効な設定の確認を考える。 |
| 正常な仕事と隔離 | 代替 | 許した仕事が続き、無関係の記録・管理の入口を使えない設定を確認する。 |

公開された防御側の仕組みと架空の仕事を評価する。実装の脆弱性の再現、侵入手順、製品の隔離強度や実環境の安全性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [QEMU Security](https://www.qemu.org/docs/master/system/security.html)
- [OCI Linux Container Configuration](https://github.com/opencontainers/runtime-spec/blob/main/config-linux.md)
- [Linux VFIO](https://docs.kernel.org/driver-api/vfio.html)
