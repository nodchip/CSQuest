# 持ち歩く案内を作る言語と、動きを確かめる道具を選ぼう

CS2023 の SPD-Mobile を扱う。港は時刻の計算と、持ち歩く道具で起きることを別々に点検しました。

## 検証の根拠

- 言語と実行環境。共通の計算／固定の入力で返す時刻と、空の結果を検査、端末の画面と権限／KotlinやSwiftで使うOSのAPI、画面が隠れる・戻る場合を確認、SDKと開発環境／対象OSのバージョンでビルドし、試験できる構成を用意。
- 試験の根拠。エミュレーターなど／画面の大きさやOS版、設定の組合せを繰り返す、実機／実際のセンサーの変動、電力や動作、使う人の操作を確認、道具／ログ、デバッガー、試験の記録を条件とともに残す。
- Kotlin 2.3.20 の JVM コンパイラーで、保存場所の選択・表示の状態のロジックをコンパイル・実行した。端末の Android SDK、画面やセンサーはこの検証では動かしていない。

環境や確認の方法を選ぶ代替体験です。実端末での開発・配布、自由なコードの記述は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Android Studio](https://developer.android.com/studio)
- [Apple Xcode](https://developer.apple.com/xcode/)
