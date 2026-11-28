# 書庫を開き直す前に、空き棚と台帳の場所を照合する

CS2023 の OS-Faults を扱う。確定した状態へ戻した後も、ファイルと空きの管理、利用できる本文を別々に確認する。ジャーナルとログ構造では、どの記録から戻るかが異なる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| ファイルと空きの整合性 | 直接 | 共有を許さない4区画の模型で、正しい参照と空きの矛盾、二重割当て、参照なしを照合。 |
| 復旧で扱う記録 | 直接 | 既存のジャーナル模型で中断位置による途中・古い・新しい状態を比較。ログ構造と点検を資料に基づき区別する。 |

単一の変更と固定の区画模型。共有区画や同時に変わる実ファイルシステムの検査、破損した実装置への書込みと復旧作業の能力は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [e2fsck Manual](https://man7.org/linux/man-pages/man8/e2fsck.8.html)
- [Linux ext4 Journal](https://docs.kernel.org/filesystems/ext4/journal.html)
- [A Log-Structured File System](https://web.stanford.edu/~ouster/cgi-bin/papers/lfs.pdf)
