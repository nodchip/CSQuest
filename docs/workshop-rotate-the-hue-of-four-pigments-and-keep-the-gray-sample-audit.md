# 四色の色相を回し、灰色が変わるか確かめよう

CS2023 の GIT-Image を扱う。工房には別の色の見本がそろい、灰色の部分はそのまま残りました。

## 検証の根拠

- 回転角を選んで四色を描く。120度で赤が RGB(0,255,0)、灰色は RGB(115,115,115) のまま。二番の色を240度進めると60度になり、HSV の V が同じでも sRGB の相対輝度の目安が変わる。

HSVの固定の４画素を操作します。色管理や機器の違い、知覚的な明るさの測定、任意画像を作る技能は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [scikit-image: Color conversion](https://scikit-image.org/docs/stable/api/skimage.color.html)
