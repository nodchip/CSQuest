# 同じ角度で回す計算を軽くし、位置のずれを確かめよう

CS2023 の SPD-Game を扱う。工房は灯りの回転を軽くし、同じ位置を通ることも確かめました。

## 検証の根拠

- 同じ小さい角度の回転。毎回求める／その回の角度を使ってcosとsinを計算、前の値を使う／一定の角度のcos・sinを用意し、前の座標に回転を掛ける、小さなずれ／256回ごとに長さを１へ戻し、位置の違いを調べる。
- 実行した結果。毎回sinとcosで計算／時間の中央値1.433ms、前の座標から更新／中央値0.194ms。成分の最大差は約3.6×10⁻¹⁴、前提／同じ刻み・入力・実行環境で比較。機器や角度が違う場合は別に確認。
- Node v26.13.1で刻み0.003ラジアン・10万回、長さを256回ごとに補正し、９回の中央値1.433ms／0.194ms。座標成分の最大差3.58e−14、比較用の合計値の差1.67e−11。

Node v26.13.1 の固定角、有限回の計測です。入力を変えた場合、実ゲーム全体の処理時間、自由な数学やコードの実装は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)

## 操作版

刻みを0.003ラジアンとし、計算方法と回数を切り替えて、角度から向きを求めた回数、長さのずれ、位置のずれを出す。近似の各座標は32ビット浮動小数点数に丸める。実行時間は端末に依存するため、この実験では向きを求めた回数を計る。

`tests/workshop-measurements.test.js` で実測値と進行を確認する。`scripts/workshop-accelerate-a-repeated-small-rotation-and-check-its-numerical-drift.playwright.js` は幅390px・1280pxで、途中保存・再開、条件を変えた測定、達成、結末を検証する。
