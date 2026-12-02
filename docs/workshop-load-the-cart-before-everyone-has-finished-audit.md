# 荷車をいつ出せるか見届ける

CS2023 の PDC-Programs を扱う。

## 検証の根拠

荷札が未確定の状態で積もうとすると荷が決まらず、確定後は点検中でも積める。刻みを進めて積み込みと点検の完了を別々に確認する。中止された点検は刻みを進めても成功に変わらず、再点検が終わるまで出発を保留する。シナリオは前提の成功と中止を扱う教材で、任意の依存グラフの作成や実行基盤の選定は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Promise.all](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise.all)
