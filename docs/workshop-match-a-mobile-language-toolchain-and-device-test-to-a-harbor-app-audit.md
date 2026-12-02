# 持ち歩く時刻札を違う道具で試そう

CS2023 の SPD-Mobile を扱う。

## 検証の根拠

- 同じ時刻計算を便が残る時点と全便後で実行する。古い版では新しい表示機能が使えないが、古い表示に切り替えれば計算結果を読める。
- 小さい画面の模型で文字の折り返しを再現し、持ち歩く札で別に測定する項目を記録する。実際のセンサーや電力は計測しない。
- Kotlin 2.3.20 の JVM コンパイラーで、保存場所の選択・表示の状態のロジックをコンパイル・実行した。端末の Android SDK、画面やセンサーはこの検証では動かしていない。?????????????

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Android Studio](https://developer.android.com/studio)
- [Apple Xcode](https://developer.apple.com/xcode/)
