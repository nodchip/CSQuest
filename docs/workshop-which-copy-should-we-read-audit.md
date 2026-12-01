# 古い写しと新しい台帳を、どこで読み分けるか調べる

CS2023 の SF-Performance を扱う。既存のcoherentLineTraceでCPUの一部のキャッシュ状態を扱う。OSの実験はWindowsローカルファイルを更新して読み直し、SQLiteの実験はBEGIN後に別接続でコミットする。非同期複製は既存の伝令のモデルで追う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同じ計算機の写し | 直接 | 模型で書き換えの有無を選び、控えが無効になる時点と再読取りの値を確認する。手元の札と台帳の読み直しも比べる。Windows で同じファイルを二つのハンドルで開いた別実験では、書込み前後で読み直した値は6と7だった。 |
| データベースと分散した写し | 模型と別実験 | 開いている写しを継続するか開き直すかを選ぶ。別途の SQLite WAL 実験では6、6、7の順を確認した。分館への更新は、道が途切れたまま届ける操作と、道を直して届ける操作を試す。 |

CPUの実測は行わず、実CPUのすべてのキャッシュプロトコルは再現しない。OSのファイル実験は読み直した値で、永続化やネットワークファイルの保証は測らない。SQLiteはWALの一例で、データベース一般の隔離レベルを表さない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Intel 64 IA-32 SDM](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html)
- [Windows File Caching](https://learn.microsoft.com/en-us/windows/win32/fileio/file-caching)
- [SQLite Isolation](https://www.sqlite.org/isolation.html)
