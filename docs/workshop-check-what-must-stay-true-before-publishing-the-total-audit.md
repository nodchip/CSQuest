# 三枚の荷札を分けて数え、合計を知らせる

CS2023 の PDC-Evaluation を扱う。

## 検証の根拠

荷札の担当の重複と欠けを検出する。片方が緑の札を数えなかった場合を止め、受け持ちと照合して合計15を得る。西だけの準備では掲示せず、東の準備と確定を経て掲示する。固定の二者・一回決定の模型であり、通信障害後の回復や永続性、終了保証は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定の段階の照合 | 代替 | 札ID集合を {A,C} と {B} に分ける。共通部分なし、計3枚。西8+2=10、東5、合計15。決定がない場合は確定しない。 |

一回の決定を扱う固定模型。二段階コミットの完全な仕様、故障後の回復や永続ログ、終了の保証、独立したプログラムの記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Gray and Lamport Consensus on Transaction Commit](https://lamport.azurewebsites.net/pubs/transaction.pdf)
