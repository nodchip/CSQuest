# 操作ボタンをつなぎ、押すと小さな灯りが点くようにしよう

CS2023 の GIT-Physical を扱う。画面の灯りは、制御部につないだボタンを押したときだけ点くようになりました。

## 検証の根拠

- 仮想の回路は押した時Low、離した時High。出力側の近似では(3.3−2.0)/330≈3.94mA。実際の発光や配線は行わない。

画面の仮想スイッチと数値例で評価します。実回路の製作や寿命、負荷の安全範囲、任意の回路制御は直接評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Arduino: Input Pull-up Serial](https://docs.arduino.cc/built-in-examples/digital/InputPullupSerial/)
- [Arduino: Blink](https://docs.arduino.cc/built-in-examples/basics/Blink/)
