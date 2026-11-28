# 二つの工房を動かす機械を、誰が管理するか決める

CS2023 の OS-Virtualization を扱う。ゲストに見える仮想CPU・記憶・装置を、ハイパーバイザーやホストOSが仲介する。CPUの支援が使えるか、アプリとして動く装置の処理があるか、命令を変換する必要があるかで構成を選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 現在のWindows環境の照合 | 直接 | IsProcessorFeaturePresentで二段階アドレス変換、ファームウェアの仮想化支援の両方がfalseと確認し、実行環境からの報告とする。 |
| 役割と構成の比較 | 代替 | 一次資料に基づき、ハイパーバイザー、CPU、KVM、QEMU、仮想装置の役割と二つの実行方法を選ぶ。 |

WindowsのAPIを読み取る確認であり、物理CPUの機能すべてや、実際のゲストの起動・性能は確認していない。QEMUやKVMの構築と運用は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [QEMU System Emulation Introduction](https://www.qemu.org/docs/master/system/introduction.html)
- [Linux KVM API](https://docs.kernel.org/virt/kvm/api.html)
- [Microsoft Hyper-V Architecture](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/architecture)
- [Microsoft IsProcessorFeaturePresent](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-isprocessorfeaturepresent)
