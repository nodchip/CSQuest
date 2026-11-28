# 二つの工房に、必要な土台と動かす力を貸す

CS2023 の OS-Virtualization を扱う。仮想化では使える記憶や装置と、CPUやメモリを配分する方針を分ける。用途に必要なカーネル、隔離、性能の範囲に合わせて構成する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 既存の構成と配分の模型 | 直接 | 二つのツールの互換性と、共用でA4→1、各組2個まででA2→2、Bが休む場合の空き2を照合する。 |
| 使う環境の選択 | 代替 | 名前空間、カーネル、仮想機械、CPUやメモリの制限の役割に合わせ、時間の条件と保守を比較する。 |

固定の互換性と四枠の模型。実際の仮想機械・コンテナの分離や性能、カーネルの互換性の全範囲、割当てによる最低性能は保証しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OCI Linux Container Configuration](https://github.com/opencontainers/runtime-spec/blob/main/config-linux.md)
- [Linux cgroup v2](https://docs.kernel.org/admin-guide/cgroup-v2.html)
- [Microsoft Hyper-V architecture](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/architecture)
