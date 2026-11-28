# 受付、分けた計算、書庫の入口を作る設計を比べる

CS2023 の SF-Design を扱う。三つの実在するシステムについて、公式の説明と小さな処理の模型を比較する。Apacheのevent MPMは一部の接続待ちをスレッドから切り離す例で、すべての環境に同じMPMがあるという設定ではない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 代表的な設計の役割 | 代替 | ApacheのMPMと要求処理、Linux VFSの二つのファイルの例を、公式文書と既存模型に基づいて追う。 |
| Sparkの分担 | 代替 | 遅延評価と集計の手順を並べ、既存の分割札の赤3・青2・緑1を求める。 |

各システムの代表的な設計の一部を説明する代替評価。Apacheの運用・設定、Sparkの実クラスター、実Linuxのカーネルトレースや自由記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Apache HTTP Server MPMs](https://httpd.apache.org/docs/2.4/mpm.html)
- [Apache HTTP Server event MPM](https://httpd.apache.org/docs/2.4/mod/event.html)
- [Apache Spark Cluster Mode Overview](https://spark.apache.org/docs/latest/cluster-overview.html)
- [Linux VFS](https://docs.kernel.org/filesystems/vfs.html)
