# 照合した写しで書庫を開き直そう

CS2023 の OS-Advanced-Files を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 困りごとと控え | 同じ値の写しで故障に備え、照合の印で変化を見つけ、誤った更新では保存済みの前の版へ戻す。 |
| 復元と照合 | 作業中の値と正常だった時の印を照合し、別の場所へ戻して本文と印を確かめる。Windows の Node.js で SHA-256 の不一致・一致と銅4、墨2の実データを再確認した。 |
| 時刻 | 写しの時刻を替えると戻せない更新の範囲が、復旧に要する時間を替えると停止時間が変わる。 |
| 窓口の再開 | 工房の蔵が開かない場合に別の蔵の控えを読み戻して照合し、注文の受付を再開する。 |

印の照合は正常な写しが別に必要なことを示す模型。復旧時間の実測、装置の故障や実際のバックアップ計画の保証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Btrfs Scrub](https://btrfs.readthedocs.io/en/latest/btrfs-scrub.html)
- [Linux RAID and md](https://docs.kernel.org/admin-guide/md.html)
- [CISA StopRansomware Guide](https://www.cisa.gov/stopransomware/ransomware-guide)
