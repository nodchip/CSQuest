# 道具を起こす前の仕掛けも点検しよう

CS2023 の OS-Purpose を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 起動前後 | 既存模型でOS側のみの異常と起動前の層にも異常がある場合を試し、後者は信頼できる状態へ戻したあとに起動して調べる。 |
| 管理の層 | 計算台、台帳、運び道具ごとに、割当てを引き受ける係と範囲を調べる。 |
| 二重の保護 | 既存モデルで窓口の認可と装置の範囲指定を切り替え、それぞれどんな要求が止まるか照合する。 |
| 時間の模型 | 保護を保ったまま、境界を2回・20回通る仕事と、追加の8刻・80刻を比べる。 |

起動前の復旧と性能は有限の模型。実環境の弱点の再現、保護の無効化、機器の復旧・設定、実測の性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST SP 800-193 Platform Firmware Resiliency Guidelines](https://csrc.nist.gov/pubs/sp/800/193/final)
- [Linux VFIO and IOMMU](https://docs.kernel.org/driver-api/vfio.html)
- [Linux Spectre Mitigation](https://www.kernel.org/doc/html/latest/admin-guide/hw-vuln/spectre.html#mitigation-control)
