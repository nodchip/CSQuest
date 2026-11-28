# 処理の各段階を確かめ、合計を正しく公開できました

CS2023 の PDC-Evaluation を扱う。分担・部分結果・公開の各段階で保つ条件を選び、未確定の結果と区別した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定の段階の照合 | 代替 | 札ID集合を {A,C} と {B} に分ける。共通部分なし、計3枚。西8+2=10、東5、合計15。決定がない場合は確定しない。 |

一回の決定を扱う固定模型。二段階コミットの完全な仕様、故障後の回復や永続ログ、終了の保証、独立したプログラムの記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Gray and Lamport Consensus on Transaction Commit](https://lamport.azurewebsites.net/pubs/transaction.pdf)
