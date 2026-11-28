# つまみを回した位置を、灯りの強さに対応させよう

CS2023 の GIT-Physical を扱う。つまみの動ける範囲で、灯りを消した状態から最大の明るさまで選べるようになりました。

## 検証の根拠

- 理想的な線形つまみ。3.3×(.25,.5,.75)=(.825,1.65,2.475)V、round((.25,.5,.75)*1023)=(256,512,767)。丸めの仮定を明示。

理想的なつまみと換算規則を扱います。実際の回路、変換器の誤差、任意のマイコンコードの作成は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Arduino: Analog Input](https://docs.arduino.cc/built-in-examples/analog/AnalogInput/)
