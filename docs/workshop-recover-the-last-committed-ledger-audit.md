# 書きかけの記録から、最後に確定した台帳へ戻す

CS2023 の OS-Advanced-Files を扱う。ジャーナリングは更新記録を使って復旧し、ログ構造は追記した新しい版を管理する。コンテンツと管理情報を保存する順序、確定した範囲、独立した復元を選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 復旧時に再適用する記録 | 直接 | 既存のジャーナルの模型で、部分更新、確定前、確定後の二条件を照合する。 |
| 追記とチェックポイント | 直接 | 既存のチェックポイント模型で本文、配置、チェックポイントの順を確認し、古い版、古い版、新しい版に戻ることを照合する。 |
| 方式の違いと実装の条件 | 代替 | ジャーナル、ログ構造、後続の記録、古い領域の回収、装置故障を区別する。 |

原子的に確定する有限の模型で、部分書込み、並行更新、実ファイルシステムの耐久性や装置の故障を評価しない。後続記録の調査は資料に基づく選択。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux ext4 Journal](https://docs.kernel.org/filesystems/ext4/journal.html)
- [Rosenblum and Ousterhout, The Design and Implementation of a Log-Structured File System](https://web.stanford.edu/~ouster/cgi-bin/papers/lfs.pdf)
