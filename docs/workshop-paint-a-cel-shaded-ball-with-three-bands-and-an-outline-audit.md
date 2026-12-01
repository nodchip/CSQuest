# 同じ球を三段階の明暗と輪郭線で描こう

CS2023 の GIT-Shading を扱う。印刷所は立体感を残した三色の球と濃い輪郭を絵札に採用しました。

## 検証の根拠

- 球の画素ごとに照明を計算し、連続した明暗と、閾値0.35・0.70で分けた三段階を比べる。輪郭幅を0・2・4画素に変え、塗った点を数える。
- 同じ条件で描いた絵と保存した写しを順に表示して比べる。光の向きを変えて試すと、再描画した絵だけ明るい側が替わる。

離散化した球の模型を使う。画素処理を自由にプログラムする力、任意の物体での実装、画像だけから制作工程を特定する力は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [A Non-Photorealistic Lighting Model For Automatic Technical Illustration](https://users.cs.northwestern.edu/~ago820/SIG98/abstract.html)
