# 書庫を開く前に空き棚を照合しよう

CS2023 の OS-Faults を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 棚の表と台帳 | 四棚の参照数と空きの記録を順に照合。一致、使用中を空きとした場合、二重割当て、参照なしを見つける。 |
| 復旧時点 | 既存のジャーナル模型を実行し、記録なしの途中、確定前、確定後の結果を記す。 |
| しおりと本文 | しおりを移す前後で開く版を比べ、棚の表が正しくても必要な行を読めない場合を試す。 |
| 復元後の開館 | 変更を止めてから別の机に復元し、管理情報と本文を照合してから開館する。 |

四区画と固定の更新の模型。稼働中のファイルシステムの検査、破損した装置への書込み、復旧作業の実技は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [e2fsck Manual](https://man7.org/linux/man-pages/man8/e2fsck.8.html)
- [Linux ext4 Journal](https://docs.kernel.org/filesystems/ext4/journal.html)
- [A Log-Structured File System](https://web.stanford.edu/~ouster/cgi-bin/papers/lfs.pdf)
