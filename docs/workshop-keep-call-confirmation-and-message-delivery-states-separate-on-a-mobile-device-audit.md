# 電話をかける操作と、文が届いたかを確かめる操作を分けよう

CS2023 の SPD-Mobile を扱う。旅人は電話を自分で決め、送った文が港の受付に届いたところまで確かめました。

## 検証の根拠

- 操作と確認。登録した窓口／確認した名前と番号を示す、通話／端末の通話画面で本人が発信を選ぶ、文の通知／宛先と内容を本人が確認してから送る。
- 同じ文の状態。送る順に並べた／この端末で保留中、受付で受理／遠隔の受付へ届いた、相手への到達・既読／別の確認を得られる場合にだけ更新。

架空の通話画面とメッセージの状態を使います。実際の発信・送信、電話番号や通信事業者、実アプリの配布は扱いません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Android Developers Common intents](https://developer.android.com/guide/components/intents-common#Phone)
