# 眼に入る光と、色や明暗の見え方を調べた

CS2023 の GIT-Visualization を扱う。光学と視覚の条件を図に当てはめ、色の成分から相対輝度を比較する。

## 検証の根拠

- 角膜、水晶体、網膜、視神経は NEI。線形sRGBの相対輝度 Y=0.2126R+0.7152G+0.0722B。純赤と純青の値はモデル上の比較で、個々の利用者の読めるかどうかを示す値ではない。

簡単な眼の光路と二色の尺度。個人の視力、画面校正、色の知覚差の測定は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [National Eye Institute の眼の解説](https://www.nei.nih.gov/learn-about-eye-health/healthy-vision/how-eyes-work)
- [W3C WCAG の相対輝度](https://www.w3.org/TR/WCAG22/#dfn-relative-luminance)
