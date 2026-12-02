# 目印を読んで修理の控えを残そう

CS2023 の FPL-Aspect を扱う。

## 検証の根拠

既存の目印を読む実行モデルを直接の呼出しと比較し、記録の対象と本体を表示する。明示的な共通処理、目印を読む処理、下書きの採用を固定ケースで試す。既存の Java 検証例に対応し、任意のライブラリや IDE 操作の実装は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Oracle Java Annotations](https://docs.oracle.com/javase/tutorial/java/annotations/)
- [Microsoft Visual Studio Extract Method](https://learn.microsoft.com/en-us/visualstudio/ide/reference/extract-method)
