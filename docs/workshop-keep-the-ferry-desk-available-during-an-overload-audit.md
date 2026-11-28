# 急に混んだ受付を調べ、旅人が出航の知らせを読めるようにしよう

CS2023 の SEC-Foundations を扱う。止まっている間も、旅人は別の掲示で次の便を確認できました。

## 検証の根拠

- 同じ停止に見える二つの日。晴れの日／入口の一地点に負荷が偏った、霧の日／複数地点から負荷が届き、受付の手前の回線も飽和、確認／共有地点の内訳に、まとめて来た普通の旅人も含む。
- 守る場所と復旧手順。受付の入口／窓口単位の制限と正当な利用の監視、港から外へつながる回線／提供元と連絡し上流で流量の軽減を依頼、旅人への伝達／別の系統で時刻を掲示して窓口の負担を減らす。

既に得た架空の観測から防御を選びます。負荷による停止の発生手順、実通信の原因特定、実地での緩和の有効性は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [CISA: Understanding and Responding to DDoS Attacks](https://www.cisa.gov/sites/default/files/2024-03/understanding-and-responding-to-distributed-denial-of-service-attacks_508c.pdf)
