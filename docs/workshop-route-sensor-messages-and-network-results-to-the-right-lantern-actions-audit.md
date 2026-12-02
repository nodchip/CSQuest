# 道の灯りと橋の掲示に知らせを届けよう

CS2023 の GIT-Interaction を扱う。工房の灯りは明るさの小さな変化で点滅せず、通信の失敗も分かるようになりました。

## 検証の根拠

- 値30で点灯、50で維持、70で消灯。MessageChannelは実ブラウザーの機構。センサー値は合成、実際の同一サイトのFetchは既存依頼1213でも扱う。

用意した光の値とイベントで判定します。実センサーの機種と較正、別ホストへの通信、プログラムの自由な実装は評価しません。

## 操作型での確認

測定の知らせを一つずつ届け、しきい値40・60の中間では直前の状態を保つことと、単一のしきい値50の両側では切り替わることを比べる。種別・番号の付いたイベントを使い、切断、404に相当する返答、状態は成功でも想定と異なる本文、期待した成功を再生する。実際の通信や光センサーは使用しない。[Fetch Standard](https://fetch.spec.whatwg.org/#fetch-method)

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WHATWG HTML: Channel Messaging](https://html.spec.whatwg.org/multipage/web-messaging.html#channel-messaging)
- [Fetch Standard](https://fetch.spec.whatwg.org/)
