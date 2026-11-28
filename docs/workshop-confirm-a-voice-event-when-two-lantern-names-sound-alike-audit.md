# 名前が似た灯りを、声を聞いた直後に決めないようにしよう

CS2023 の GIT-Interaction を扱う。工房は似た名前が聞こえたときに候補を示し、別の選び方でも灯りを変えられるようにしました。

## 検証の根拠

- 架空の認識候補２件、途中結果と最終結果。取消し後の結果は受け付けの識別番号で無視。実マイク取得なし。

固定の音声イベントの記録です。実際の話者や認識サービスの結果、発話の方言や雑音に対する精度は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Web Speech API: Speech Recognition](https://webaudio.github.io/web-speech-api/#speechreco-section)
