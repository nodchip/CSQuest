# のぞき窓の真ん中に灯を合わせよう

CS2023 の AI-Robotics を扱う。画像の誤差から進む方向を決め、再観測で中心を確認し、外れた場合の分岐を選ぶ。

## 検証の根拠

- 既存の `src/visual-control.js` の一軸モデルと照合。画像誤差は灯の位置−機体の位置。±2の視野、右の対象で2→1→0となり、視野外は未観測。

五マスの正確な画像模型。障害物は確認済みとする。連続制御、追跡の失敗や遅延、画像認識、実機は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Chaumette と Hutchinson の視覚サーボ](https://faculty.cc.gatech.edu/~seth/ResPages/pdfs/ChaHut06.pdf)

## ???????

視野に入る場合だけ位置のずれを使う。移動後に観測を更新する経路と古い値を使い続ける経路を比べ、目標を見失った場合は探索範囲を限定して観測を取り戻す。
