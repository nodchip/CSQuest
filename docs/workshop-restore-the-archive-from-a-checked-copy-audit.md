# 確かめた写しから書庫を戻し、また仕事を始める

CS2023 の OS-Advanced-Files を扱う。危険の種類に合わせ、故障中も仕事を進めること、内容が正しいかを調べること、以前へ戻すことを組み合わせる。どの版から戻し、どの仕事が再開できるかを試す。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 正常な記録と復元の実験 | 直接 | Windows上の仮の台帳を別に複製。元の値を変えたときのSHA-256の違いを認め、別の場所へ戻したcopper:4、ink:2とハッシュの一致を確認。 |
| 要件と復旧の方法 | 代替 | チェックサム、ミラー、ジャーナル、別の保管場所のバックアップで扱う状況を選ぶ。いくつの変更が戻らないか、何分で再開できるかを比べる。 |

復元の実験は一時ファイルで、実際に装置を破損させず別フォルダや装置の独立性、実障害での復旧時間、実ファイルシステムの設計や保証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Btrfs Scrub](https://btrfs.readthedocs.io/en/latest/btrfs-scrub.html)
- [Linux RAID and md](https://docs.kernel.org/admin-guide/md.html)
- [CISA StopRansomware Guide](https://www.cisa.gov/stopransomware/ransomware-guide)
