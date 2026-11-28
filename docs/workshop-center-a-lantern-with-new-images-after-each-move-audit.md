# 新しい画像を見ながら人形を灯に合わせた

CS2023 の AI-Robotics を扱う。画像の誤差から進む方向を決め、再観測で中心を確認し、外れた場合の分岐を選ぶ。

## 検証の根拠

- 既存の `src/visual-control.js` の一軸モデルと照合。画像誤差は灯の位置−機体の位置。±2の視野、右の対象で2→1→0となり、視野外は未観測。

五マスの正確な画像模型。障害物は確認済みとする。連続制御、追跡の失敗や遅延、画像認識、実機は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Chaumette と Hutchinson の視覚サーボ](https://faculty.cc.gatech.edu/~seth/ResPages/pdfs/ChaHut06.pdf)
