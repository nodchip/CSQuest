# 祭りの鐘を舞台の左右に響かせよう

CS2023 の HCI-Design を扱う。

## 検証の根拠

標準の等電力パンの式で一つの音の左右の振幅を求め、数値と棒で確かめる。鳴らす操作は任意で、ブラウザーのAudioContextとStereoPannerNodeで短い合図を再生する。空間全体の音響、聴覚の違いを評価するものではない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [W3C: Web Audio API StereoPannerNode](https://www.w3.org/TR/webaudio/#StereoPannerNode)
