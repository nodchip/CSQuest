# 同じ球を三段階の明暗と輪郭線で描こう

CS2023 の GIT-Shading を扱う。印刷所は立体感を残した三色の球と濃い輪郭を絵札に採用しました。

## 検証の根拠

- 球の画素ごとに照明を計算し Canvas 2D に書き込む。閾値 0.35、0.70、輪郭幅2画素。サンプルは明色、輪郭色、暗色。

固定モデルの実装と画像を使い、色分けと輪郭処理を選びます。画素処理を自由にプログラムする力、任意の物体での実装、既存画像から制作工程を特定する力は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [A Non-Photorealistic Lighting Model For Automatic Technical Illustration](https://users.cs.northwestern.edu/~ago820/SIG98/abstract.html)
