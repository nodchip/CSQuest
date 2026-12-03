# 隣の作業部屋と棚の地図を分けよう

CS2023 の AR-Security を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 二段変換 | 固定した二つの地図と外側の読み書き許可から、正しい割当て、不許可、未割当てを判定。 |
| 操作の境界 | 部屋内、監督役、割当て済みの装置の処理を分けて確認する。 |
| カーネル | 既存のvirtualWorksにより二台が必要とする土台を照合。 |
| 設定の根拠 | 表示の有無から構成を断定せず、二つの棚が重ならないか確かめる。 |

固定した局所模型。ハイパーバイザの実験、装置の割当て、実際の隔離の保証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Hyper-V Architecture](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/architecture)
- [Linux KVM x86 MMU](https://docs.kernel.org/virt/kvm/x86/mmu.html)
- [Windows IsProcessorFeaturePresent](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-isprocessorfeaturepresent)
