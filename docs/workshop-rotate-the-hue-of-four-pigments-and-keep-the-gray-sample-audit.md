# 四色の色相を回し、灰色が変わるか確かめよう

CS2023 の GIT-Image を扱う。工房には別の色の見本がそろい、灰色の部分はそのまま残りました。

## 検証の根拠

- 色相を+120°すると赤→RGB(0,255,0)、水色→(255,0,255)、橙見本→(102,204,153)、灰色→(115,115,115)。既存 hsvRgb を使用。

HSVの固定の４画素を操作します。色管理や機器の違い、知覚的な明るさの測定、任意画像を作る技能は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [scikit-image: Color conversion](https://scikit-image.org/docs/stable/api/skimage.color.html)
