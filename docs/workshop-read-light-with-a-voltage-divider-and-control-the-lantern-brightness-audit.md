# 部屋の明るさを電圧で読み、灯りの絵に反映しよう

CS2023 の GIT-Physical を扱う。工房の灯りの絵が、センサーで観測した明るさに合わせて変わるようになりました。

## 検証の根拠

- 理想分圧。暗3.3×10/(30+10)=.825 V、明3.3×10/(5+10)=2.2 V。電圧範囲と標本化の設定を固定選択で扱う。

理想の固定抵抗と説明用の回路・処理です。実回路の設計、部品の特性、計測と任意のコード作成は直接評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Arduino: Analog Input](https://docs.arduino.cc/built-in-examples/analog/AnalogInput/)
