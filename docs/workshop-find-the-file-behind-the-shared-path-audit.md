# 案内の先にある台帳を見つけよう

CS2023 の OS-Files を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 案内の付け替え | 本館の案内を先に開いてから別の書庫をつなぐ。道の先だけが変わることと、外すと元に戻ることを記す。 |
| 名前と中身 | ファイルのモードと親の探索・変更の許しを組み替え、読む場合と名前を外す場合を比べる。 |
| ファイルの共有 | 同じ内容を指す名札を作り、片方で追記してから最初の名前だけ差し替える。Windows 上でもハードリンクの追記、差し替え、残った名前を照合した。 |
| 更新中の読み手 | 途中から棚に出す場合と、完成版だけを棚に出す場合を比べる。 |

案内と許しは模型。マウント操作、ACL、同時更新の同期、障害後の永続化を実装する能力は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux Virtual File System](https://docs.kernel.org/filesystems/vfs.html)
- [Microsoft Hard Links and Junctions](https://learn.microsoft.com/en-us/windows/win32/fileio/hard-links-and-junctions)
- [Microsoft Volume Mount Points](https://learn.microsoft.com/en-us/windows/win32/fileio/volume-mount-points)
