# 遠くの模様を保ち、近くの画素のつなぎ方を比べた

CS2023 の GIT-Rendering を扱う。テクスチャの対応と点の選び方を数値で実行し、拡大・縮小での誤りの抑え方を比べる。

## 検証の根拠

- 四値(0,1;1,0)の座標(.25,.25)で最近傍0、二線形(3/4×1/4＋1/4×3/4)=.375。縮小平均.5。レベル間 .8×.75＋.4×.25=.7。

固定の画素値とレベルを使用。色空間、実GPUのフィルターの精度、異方性、任意の画像計算は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Khronos glTF の標本化仕様](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html)
