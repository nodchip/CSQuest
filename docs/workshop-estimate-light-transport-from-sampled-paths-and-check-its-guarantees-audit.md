# 光の道を標本にして、届く光の量を見積もった

CS2023 の GIT-Shading を扱う。同じ光の方程式で標本化する条件を比較し、有限の重要度標本とその性質を判断する。

## 検証の根拠

- 離散の寄与(7,2,1)、確率(1/2,1/4,1/4)で補正標本14,8,4。期待値10。Cを支持から外すと寄与１を失い、標本数だけでは解消しない。有限独立例で平均の収束を扱う。

有限の三経路と独立標本。連続の光路測度、実レンダラーでの完全性・分散、別の器材の画像は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Physically Based Rendering のパストレーシング](https://pbr-book.org/4ed/Light_Transport_I_Surface_Reflection/Path_Tracing)
