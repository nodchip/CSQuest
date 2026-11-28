# OSの下で動く部品と、分けた作業場所を守る

CS2023 の OS-Purpose を扱う。ファームウェアと仮想マシン、機器の隔離について、公式資料から防御の役割を整理した。CPUの弱点への緩和による性能費用は仮定した回数と周期の模型を使う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| OSより前の層 | 代替 | 1045番の固定模型で、OSのみの再設置と起動前の層の復旧を含む試行を比較する。 |
| 隔離と性能 | 代替 | 1046番の認可と装置の範囲を照合する。境界の保護に追加の時間がかかる模型で、通過回数ごとの総時間を比べる。 |

起動前の復旧に成功する設定は教材の仮定。現実の脆弱性の再現、保護の無効化、実機の対策の効果と性能の測定は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST SP 800-193 Platform Firmware Resiliency Guidelines](https://csrc.nist.gov/pubs/sp/800/193/final)
- [Linux VFIO and IOMMU](https://docs.kernel.org/driver-api/vfio.html)
- [Linux Spectre Mitigation](https://www.kernel.org/doc/html/latest/admin-guide/hw-vuln/spectre.html#mitigation-control)
