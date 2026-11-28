# 書庫をつないで、同じ道と別の名前が指す台帳を確かめる

CS2023 の OS-Files を扱う。ファイルシステムを接続した場所から名前をたどり、必要な権限で操作する。同じ実体の利用と、名前の付け先を変更した場合を区別し、読む人と書く人に応じて更新する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 名前と実ファイル | 直接 | Windowsの同じ一時ディレクトリでハードリンク後に一方から追記し、双方ABC。片方を別ファイルへ入れ替え、NEWとABCになることを確認。 |
| 書庫の接続と許可 | 代替 | マウント前後の名前・開いた参照を比べ、既存の許可模型で名前の探索、読取り、名前の削除を比較。 |
| 共同で扱う報告 | 代替 | 完成した版へ名前で切替える用途、書込みを同期する用途、役による許可を選ぶ。 |

マウントは模型で、権限の表は単純化したPOSIX型。Windowsで確認したのは同一ディレクトリのハードリンクと置換の結果。実際のマウント設定、分散ファイルシステム、クラッシュ時の永続性、ソフトウェアの開発は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux Virtual File System](https://docs.kernel.org/filesystems/vfs.html)
- [Microsoft Hard Links and Junctions](https://learn.microsoft.com/en-us/windows/win32/fileio/hard-links-and-junctions)
- [Microsoft Volume Mount Points](https://learn.microsoft.com/en-us/windows/win32/fileio/volume-mount-points)
