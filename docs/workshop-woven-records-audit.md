# 控えを付ける道具と時点を選ぼう

CS2023 の FPL-Aspect を扱う。

## 検証の根拠

既存の四つのメソッドの属性に別々の選択条件を適用し、対象を表示する。呼び出す時点と対象の処理に入る時点を比較し、織り込みの前後で保存済みの指示書と実行時の記録を分ける。既存の AspectJ による実行例に対応する模型で、一般のポイントカットの記述、実行中のクラスの再定義は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AspectJ Programming Guide](https://eclipse.dev/aspectj/doc/latest/progguide/progguide.html)
- [AspectJ Load-Time Weaving](https://eclipse.dev/aspectj/doc/latest/devguide/ltw.html)
