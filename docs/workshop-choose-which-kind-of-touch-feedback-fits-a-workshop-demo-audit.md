# 展示の手元に、触れた合図を返そう

CS2023 の GIT-Interaction を扱う。工房は装置に合った感触を返し、感触を使わない人にも道具の選択結果を伝えられました。

## 検証の根拠

- 固定の３種の装置に対し、確認、接触位置、関節の反力を比較。非対応と停止で確定状態を変えない。

合図と処理の設計を選ぶ代替体験です。実際の振動や力の制御、ハードウェアの安全性、独自のアプリ作成は評価しません。

## 操作型での確認

身につける道具と展示品への操作から、返る感触を求める。選択の確定前と確定後、持ち手を外した場合、合図を止めた場合を操作する。触覚は図と文で表し、実機の感触や強さは測らない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Khronos OpenXR: Input and Haptics](https://registry.khronos.org/OpenXR/specs/1.1/html/xrspec.html#input-and-haptics)
- [W3C XR Accessibility User Requirements](https://www.w3.org/TR/xaur/)
