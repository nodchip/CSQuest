# 二台の観測を一つの横断計画にまとめた

CS2023 の AI-Robotics を扱う。二台の観測を時刻でまとめ、共通の予約と競合判定により行動を調整する。

## 検証の根拠

- 渡りの競合を既存 `src/joint-crossing.js` の節点・辺判定と照合。甲は行き先Cが同一、乙は C→R と R→C、丙は C→B と R→C で解消。受信遅れのとき予約を待つのは架空の同期規則。

完全な観測と既知の格子道、確認待ちを仮定。遅延や停止の物理、分散合意一般、複数台の実機は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AI-Robotics 対応表](coverage-ai-robotics.md)
