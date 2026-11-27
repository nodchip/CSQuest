# 復旧の途中で止まった台帳を戻す

CS2023 の DM-Internals を扱う。ARIES の分析、履歴を再現する REDO、未確定の UNDO を並べ、補償ログを残した状態から再障害を復旧する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 分析 | チェックポイントの情報とその後のログから確定取引・未確定取引と頁を識別 | Mohan らの ARIES |
| REDO と UNDO | 適用済みの変更を飛ばし、未確定を含む履歴を再現した後で未確定を取り消す | Mohan らの ARIES、CMU Database Recovery |
| 復旧中の再停止 | 補償ログを再適用し、UndoNextLSN で続ける。A12、B20 | 既存 ariesReplay の固定モデル |

固定した二取引・二頁のトレースで、段階の順と状態の説明を評価する。一般のチェックポイント実装、細粒度ロック、複数の未確定取引の選択、実 DBMS の復旧は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Mohan ら ARIES 原著](https://research.ibm.com/publications/aries-a-transaction-recovery-method-supporting-fine-granularity-locking-and-partial-rollbacks-using-write-ahead-logging)
- [CMU Database Recovery](https://15445.courses.cs.cmu.edu/fall2019/notes/21-recovery.pdf)
