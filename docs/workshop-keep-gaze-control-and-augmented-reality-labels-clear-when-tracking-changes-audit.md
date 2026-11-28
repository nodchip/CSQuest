# 視線で候補を見つけ、眼鏡の目印が合っているか確かめよう

CS2023 の GIT-Interaction を扱う。案内は札を読むだけでは操作せず、工房の戸を見失ったときも文字から選べるようになりました。

## 検証の根拠

- 視線のヒットから候補へ。確定は別の入力。ARで古い位置になれば重畳を外して一覧に切り替える固定例。

公開された装置の機能と架空の場面で判断します。視線推定の精度、表示機器の較正、実利用者の測定は行いません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Khronos OpenXR: Eye Gaze Interaction](https://registry.khronos.org/OpenXR/specs/1.1/html/xrspec.html#XR_EXT_eye_gaze_interaction)
- [W3C XR Accessibility User Requirements](https://www.w3.org/TR/xaur/)
