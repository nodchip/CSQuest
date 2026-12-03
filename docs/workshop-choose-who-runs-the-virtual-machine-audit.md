# 二つの工房の仕事を交代で進めよう

CS2023 の OS-Virtualization を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 作業の交代 | 工房ごとの途中の値を別々に保持し、交代後に前の続きから加える。 |
| 構成 | 台に近い層、建物を管理する層、計算と道具で役割を分けた構成を比較する。 |
| 図案を動かす方法 | 異なる印を変換する方法と、同種の印を台の支援で動かす場合を試す。 |
| 機能の報告と実行 | Windows の IsProcessorFeaturePresent を再確認し、二段階変換とファームウェアの仮想化支援は利用可と報告されなかった。ゲーム内では機能の報告と仕事の開始条件を別々に試す。 |

作業部屋は仮想化構成を理解するための模型。物理CPUの全機能、実装のセキュリティ、QEMUやKVMでの実機起動・性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [QEMU System Emulation Introduction](https://www.qemu.org/docs/master/system/introduction.html)
- [Linux KVM API](https://docs.kernel.org/virt/kvm/api.html)
- [Microsoft Hyper-V Architecture](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/architecture)
- [Microsoft IsProcessorFeaturePresent](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-isprocessorfeaturepresent)
