# 押している間だけ机の灯りをつけよう

CS2023 の GIT-Physical を扱う。画面の灯りは、制御部につないだボタンを押したときだけ点くようになりました。

## 検証の根拠

- 仮想の回路は押した時Low、離した時High。出力側の近似では(3.3−2.0)/330≈3.94mA。実際の発光や配線は行わない。

画面の仮想スイッチと数値例で評価します。実回路の製作や寿命、負荷の安全範囲、任意の回路制御は直接評価しません。

## 操作型での確認

ボタンの線を外した場合は合図を受け取れない。プルアップの配線では、押していると低く、離していると高くなる。低い値を点灯条件にすれば押している間だけ光り、条件を反転すると離している間に光る。負荷側の模型では、小さい灯りの必要電流は約3.939 mAで、8 mAの出力上限に収まる。24 mAを必要とする灯りは同じ出力では動かず、別の40 mAの駆動段を用いると動く。数値は模型の設定で、任意の部品に当てはまる定格ではない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Arduino: Input Pull-up Serial](https://docs.arduino.cc/built-in-examples/digital/InputPullupSerial/)
- [Arduino: Blink](https://docs.arduino.cc/built-in-examples/basics/Blink/)
