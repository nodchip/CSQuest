# 人形が見た灯を工房の地図に写そう

CS2023 の AI-Robotics を扱う。回転と平行移動の順を比較し、二次元・三次元で座標を往復する。

## 検証の根拠

- 例の Rz90 は (x,y,z)→(-y,x,z)。二次元で R(1,0)+(3,2)=(3,3)、三次元で R(1,2,3)+(2,5,1)=(0,6,4)。逆は R^T(p-t)。点・原点を取り違えた場合の値も計算。

z 軸回りの90度と固定座標。任意軸の連続計算、同次変換の実装、実機校正は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Modern Robotics の同次変換行列](https://modernrobotics.northwestern.edu/nu-gm-book-resource/3-3-1-homogeneous-transformation-matrices/)

## ???????

平面と高さのある点の回転、平行移動、逆変換を実行する。次元と操作順で結果がどう変わるか比べる。
