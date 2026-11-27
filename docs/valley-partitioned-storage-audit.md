# 台帳を分け、連絡が途切れた時の返事を決める

CS2023 の DM-NoSQL を扱う。鍵と負荷の分け方、同じ鍵の写し、通信が止まった間の判断、応答数の条件を扱う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 分割の偏り | 同じ鍵件数でも8対2または5対5の負荷になる場合を比較 | 既存 shardFor |
| 分断時の読取り | 4を返す条件と保留する条件、配送した後に3となる条件を試す | 既存 partitionChoiceState、Gilbert と Lynch |
| 応答数 | 固定した三か所から必要な数を確保できない場合を判断する | クォーラム模型、Dynamo 論文 |

一つの鍵・一度の更新、固定したノード集合の模型。CAP の形式的証明、利用可能の遅延上限、複数の書込みや故障と版決定、実サービスの保証を評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Gilbert と Lynch の論文](https://www.comp.nus.edu.sg/~gilbert/pubs/BrewersConjecture-SigAct.pdf)
- [DeCandia ら Dynamo](https://www.amazon.science/publications/dynamo-amazons-highly-available-key-value-store)
