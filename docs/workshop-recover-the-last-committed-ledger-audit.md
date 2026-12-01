# 書きかけの記録から、最後に確定した台帳へ戻す

CS2023 の OS-Advanced-Files を扱う。ジャーナリングは更新記録を使って復旧し、ログ構造は追記した新しい版を管理する。コンテンツと管理情報を保存する順序、確定した範囲、独立した復元を選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 復旧時に再適用する記録 | 直接 | 控えの有無と停止点を選び、空き表と巻物の行き先がそろったかを見る。 |
| 追記とチェックポイント | 直接 | 本文、棚の場所、しおりのどこで止めるか変え、開ける版を調べる。 |
| 方式の違いと実装の条件 | 代替 | 更新方式を変え、済んだ変更の控えと古い本文のどちらを片づけるかを比べる。装置の喪失に備えて別の控えを置く場合も試す。 |

原子的に確定する有限の模型。並行更新、実ファイルシステムの耐久性や装置の測定、チェックポイント以降のログの走査は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux ext4 Journal](https://docs.kernel.org/filesystems/ext4/journal.html)
- [Rosenblum and Ousterhout, The Design and Implementation of a Log-Structured File System](https://web.stanford.edu/~ouster/cgi-bin/papers/lfs.pdf)
