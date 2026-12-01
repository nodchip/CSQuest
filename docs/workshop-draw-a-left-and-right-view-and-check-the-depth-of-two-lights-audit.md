# 二つの目の位置から灯りを描き、奥行きを伝えよう

CS2023 の GIT-Immersion を扱う。手前と奥の灯りの位置の違いが分かる、左右一組の絵ができました。

## 検証の根拠

- 平行カメラの模型は間隔0.06 m、焦点距離400 px、奥行き2 mと6 m。手前は122と110で差12 px、奥は66と62で差4 px。二つの視点を同じ位置にすると差がなくなる。
- 左右の割当てを逆にすると差の符号が変わる。二枚を両目へ重ねる選択では同じ重なりを描き、左右の差がなくなる様子を示す。

固定の平行カメラと二次元の表示です。任意の場面を撮影したり、頭部装着機器・眼鏡と利用者の両眼視を評価したりしません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Khronos OpenXR: View Configurations](https://registry.khronos.org/OpenXR/specs/1.1/html/xrspec.html#view_configurations)
