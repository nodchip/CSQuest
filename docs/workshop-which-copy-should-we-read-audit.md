# 古い写しと新しい台帳を、どこで読み分けるか調べる

CS2023 の SF-Performance を扱う。既存のcoherentLineTraceでCPUの一部のキャッシュ状態を扱う。OSの実験はWindowsローカルファイルを更新して読み直し、SQLiteの実験はBEGIN後に別接続でコミットする。非同期複製は既存の伝令のモデルで追う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同じ計算機の写し | 直接 | CPU模型でBの6を無効化して7を確認する。Windowsで一ファイルを二つのハンドルで開き、書込み前後の読み直しが6、7になることを別途検証した。 |
| データベースと分散した写し | 直接 | SQLite WALに実接続二つを作る。読取りの前後が6、6、7となる版の約束を確認し、分散模型では届けた時だけ分館の値が4から3へ移ることを調べる。 |

CPUの実測は行わず、実CPUのすべてのキャッシュプロトコルは再現しない。OSのファイル実験は読み直した値で、永続化やネットワークファイルの保証は測らない。SQLiteはWALの一例で、データベース一般の隔離レベルを表さない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Intel 64 IA-32 SDM](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html)
- [Windows File Caching](https://learn.microsoft.com/en-us/windows/win32/fileio/file-caching)
- [SQLite Isolation](https://www.sqlite.org/isolation.html)
