# 見る側と光の側からたどる描画を比べた

CS2023 の GIT-Rendering を扱う。前にある面を交点から選び、光源側・画素側の経路と他の描画法の表現・負担を考える。

## 検証の根拠

- 同一レイの交点t=−1,2,5で最小の正t=2。発光から経路を追う方法とカメラから必要な経路を探す方法を比較。経路追跡の間接光と標本による誤差は PBR 第4版を参照。

固定距離と描画法の概念例。任意形状のレイ実装、反射の数値シミュレーション、速度実測は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Physically Based Rendering のレイトレーシング入門](https://pbr-book.org/4ed/Introduction/Photorealistic_Rendering_and_the_Ray-Tracing_Algorithm)
