# 手を上げた合図を、一回だけ受け取れるようにしよう

CS2023 の GIT-Interaction を扱う。説明が合図一回につき一度開き、手を上げにくい人も押しボタンで開けるようになりました。

## 検証の根拠

- 固定標本6件。高さ≥0.2m、継続≥400ms、確信度≥.8、解除は高さ<.1m。４５０msで１回。例示の精度と再現率はともに0.8。

合成した位置と確信度で操作します。カメラ画像や身体データは取得せず、自由な実装、身体の動きや認識率の実測は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [W3C XR Accessibility User Requirements](https://www.w3.org/TR/xaur/)
