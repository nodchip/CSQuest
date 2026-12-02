# 工房の眼鏡で、札や戸に目印を付けよう

CS2023 の GIT-Interaction を扱う。案内は札を読むだけでは操作せず、工房の戸を見失ったときも文字から選べるようになりました。

## 検証の根拠

- 視線のヒットから候補へ。確定は別の入力。ARで古い位置になれば重畳を外して一覧に切り替える固定例。

公開された装置の機能と架空の場面で判断します。視線推定の精度、表示機器の較正、実利用者の測定は行いません。

## 操作型での確認

眼鏡が見つめた候補、確定した札、視線を見失った状態を別々に管理する。戸の位置を見失うと印を外して一覧に切り替え、まぶしいときは案内を読みやすい場所へ移す。実際の視線や照明は取得しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Khronos OpenXR: Eye Gaze Interaction](https://registry.khronos.org/OpenXR/specs/1.1/html/xrspec.html#XR_EXT_eye_gaze_interaction)
- [W3C XR Accessibility User Requirements](https://www.w3.org/TR/xaur/)
