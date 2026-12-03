# 知らせの最初の札まで読み返そう

CS2023 の AI-SEP を扱う。

## 検証の根拠

固定二通の札列を、既に書いた位置からの局所三枚または全過去に切り替える。参照できる行き先を使って出力と一致数を計算する。実際のトークン化、学習、計算量の測定は行わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Gemma 3 技術報告](https://arxiv.org/abs/2503.19786)
