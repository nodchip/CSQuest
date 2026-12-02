# 青い印を頼りに人形の居場所を探そう

CS2023 の AI-Robotics を扱う。地図作成・位置推定・同時推定を区別し、移動と観測から対応を保って更新する。

## 検証の根拠

- 既存の `src/joint-map.js` と同じ構造の二候補。事前1:1、青の尤度3:1、位置を確実に左右交換し、二回目で 3/4×1/4=1/4×3/4 に戻る。消えた組は周辺確率の積では求まらない。

二つの仮説、条件付き独立な観測、確実な移動を仮定。未知の候補生成、連続地図、一般の SLAM、センサー実測と実機は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Thrun の地図作成の調査](https://www.cs.cmu.edu/~thrun/papers/thrun.mapping-tr.pdf)
- [Hähnel らの同時推定](https://robots.stanford.edu/papers/Haehnel03c.pdf)

## ???????

位置が既知、地図が既知、両方が未知の場合に残る候補を比べる。二つの組に観測の尤度を掛け、移動で機体の位置だけを変える。二回目の結果ごとに正規化する。
