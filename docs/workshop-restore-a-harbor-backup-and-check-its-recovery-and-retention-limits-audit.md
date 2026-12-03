# 港の別の棚から、受付をやり直せるようにしよう

CS2023 の SEC-Governance を扱う。

## 検証の根拠

13時と二つの復元時点の差を計算し、33分・52分で目標との違いを確かめる。元のSQLite 3.53.4の一時ファイル検証で1・2がバックアップ、1・2・3が本体、整合性検査okを確認した。利益、保管期限、実運用の復旧能力は別途検証する。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SQLite Online Backup API](https://www.sqlite.org/backup.html)
