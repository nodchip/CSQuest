# 分かれ道の先の映像を、どちらも用意しよう

CS2023 の GIT-Immersion を扱う。水車と滝の冒頭を準備し、待っている間も旅人が選んだ道が分かるようになりました。

## 検証の根拠

- 残り0.4秒、右0.3秒なら余裕0.1秒、左0.6秒なら0.2秒不足。並行処理や帯域を変えない固定条件。

分岐一つと固定の時間で設計案を選びます。実際の映像圧縮、帯域、音声や字幕の実装は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Immersion 対応表](coverage-git-immersion.md)
