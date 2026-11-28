# 二つの目の位置から灯りを描き、奥行きを伝えよう

CS2023 の GIT-Immersion を扱う。手前と奥の灯りの位置の違いが分かる、左右一組の絵ができました。

## 検証の根拠

- 平行カメラ間隔0.06 m。f=240px。手前の描画中心122/110で差12px、奥66/62で4px。２画面はブラウザーで作成。

固定の平行カメラと二次元の表示です。任意の場面を撮影したり、頭部装着機器・眼鏡と利用者の両眼視を評価したりしません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Khronos OpenXR: View Configurations](https://registry.khronos.org/OpenXR/specs/1.1/html/xrspec.html#view_configurations)
