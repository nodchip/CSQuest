# 二枚の像で荷台の動きを追った

CS2023 の AI-Vision を扱う。小区画の対応から動きを見つけ、共通の背景変位を除き、見えない範囲の結果を保留する。

## 検証の根拠

- SAD を三候補に計算して4,10,0。カメラによる局所的な平行移動を仮定し、荷台 +3、固定背景 +1 から残る +2。

一方向の整数画素ずれと固定背景。透視の変化、奥行き、現実の動画や認識精度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AI-Vision 対応表](coverage-ai-vision.md)

## 操作版

三つの候補で画素値の差を足し、背景のずれを引くと荷台の見かけの移動がどう変わるか観察する。柵で隠れたときは最も近い候補との差を計っても、同じ荷台と確認できない場合を表示する。

`tests/workshop-measurements.test.js` で実測値と進行を確認する。`scripts/workshop-track-a-cart-in-two-frames-and-remove-background-motion.playwright.js` は幅390px・1280pxで、途中保存・再開、条件を変えた測定、達成、結末を検証する。
