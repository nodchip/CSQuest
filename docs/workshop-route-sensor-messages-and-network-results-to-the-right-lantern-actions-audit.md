# 光を測った部品と通信の知らせで、表示を変えよう

CS2023 の GIT-Interaction を扱う。工房の灯りは明るさの小さな変化で点滅せず、通信の失敗も分かるようになりました。

## 検証の根拠

- 値30で点灯、50で維持、70で消灯。MessageChannelは実ブラウザーの機構。センサー値は合成、実際の同一サイトのFetchは既存依頼1213でも扱う。

用意した光の値とイベントで判定します。実センサーの機種と較正、別ホストへの通信、プログラムの自由な実装は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WHATWG HTML: Channel Messaging](https://html.spec.whatwg.org/multipage/web-messaging.html#channel-messaging)
- [Fetch Standard](https://fetch.spec.whatwg.org/)
