# 夕暮れの橋に読みやすい掲示を作ろう

CS2023 の GIT-Visualization を扱う。光学と視覚の条件を図に当てはめ、色の成分から相対輝度を比較する。

## 検証の根拠

- 角膜、水晶体、網膜、視神経は NEI。線形sRGBの相対輝度 Y=0.2126R+0.7152G+0.0722B。純赤と純青の値はモデル上の比較で、個々の利用者の読めるかどうかを示す値ではない。

簡単な眼の光路と二色の尺度。個人の視力、画面校正、色の知覚差の測定は評価しない。

## 操作型での確認

平行な３本の光線を一枚の等価薄レンズで曲げ、幕の位置での光の幅を再計算する。角膜・水晶体・網膜の働きのうち、焦点位置と光の受け取りを分けて説明する模型。眼の形や暗順応は再現しない。画面の色は既存のsRGB相対輝度計算を再利用し、背景との比と描画上の文字サイズを別々に切り替える。実環境での読みやすさやアクセシビリティ適合を判定する試験は扱わない。[National Eye Institute](https://www.nei.nih.gov/eye-health-information/healthy-vision/how-eyes-work) [W3C 文字のコントラスト](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [National Eye Institute の眼の解説](https://www.nei.nih.gov/learn-about-eye-health/healthy-vision/how-eyes-work)
- [W3C WCAG の相対輝度](https://www.w3.org/TR/WCAG22/#dfn-relative-luminance)
