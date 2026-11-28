# 指で地図の札をめくり、縦にはページを動かそう

CS2023 の GIT-Interaction を扱う。札を指でめくっても、下に続く案内を読んだり、前後のボタンを使ったりできます。

## 検証の根拠

- 同じポインターの開始と終了。|横|≥32かつ|横|>|縦|で切り替え。軌跡より端点を使う試作、既定の pan-y と pinch-zoom を残す。

ブラウザーの固定試作を操作します。ネイティブのモバイルアプリ作成、全端末、支援技術での互換性は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [W3C: Pointer Events](https://www.w3.org/TR/pointerevents3/)
- [W3C: Pointer Gestures](https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html)
