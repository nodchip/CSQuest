# 深層学習の読み取りを学ぶ前後と別方式で比べた

CS2023 の AI-Vision を扱う。実データで学習した畳み込み網の構成とデータ分離を選び、学習前後を定量比較する。

## 検証の根拠

- TensorFlow.js 4.22.0 CPUで再現。UCI 3/5/8の訓練各100・試験各30。画素÷16、3×3 valid畳み込み８・ReLU、2×2最大プール、flatten、softmax３。Glorot種117/203、Adam 0.01、バッチ30、shuffleなし、12エポック。行列の行・列は3/5/8の順。未訓練 [[0,0,30],[0,25,5],[2,4,24]]、訓練後 [[30,0,0],[1,29,0],[0,0,30]]。

モデルの構成・学習・評価を固定候補で代替。自由実装、任意データでの訓練、全数字への一般化は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [UCI 光学手書き数字データ](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits)
- [TensorFlow.js Layers API](https://js.tensorflow.org/api/latest/#layers.conv2d)
