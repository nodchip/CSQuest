# 関節の重さと速さに合わせて力を調整した

CS2023 の AI-Robotics を扱う。同じトルクの動力学を比較し、角度と速度から制御の向きと大きさを求める。

## 検証の根拠

- 単一軸で摩擦・重力を省いた τ=Iα。τ=4、I=2と4ならα=2と1。固定の比例・微分則 τ=2e−v は三場面で2,1,−1。上限条件は閉ループ応答が変わる理由。

単一軸の固定値。安定性解析、増幅や摩擦、慣性推定、アクチュエータの仕様と実機の調整は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AI-Robotics 対応表](coverage-ai-robotics.md)

## 操作版

荷の慣性と回す力を切り替え、回転の立ち上がりを測る。目印との差と速さを変えて制御の力を求め、上限のある試運転で角度と速さを観察する。試運転は12刻みの簡略模型。

`tests/workshop-measurements.test.js` で実測値と進行を確認する。`scripts/workshop-adjust-a-joint-for-inertia-and-speed.playwright.js` は幅390px・1280pxで、途中保存・再開、条件を変えた測定、達成、結末を検証する。
