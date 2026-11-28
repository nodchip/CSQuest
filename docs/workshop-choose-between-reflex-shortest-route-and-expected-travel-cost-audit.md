# 状況に合う道案内を選んだ

CS2023 の AI-Robotics を扱う。同じ道で反応、最短歩数、期待費用を比べ、確かめられる条件が変わるときに更新する。

## 検証の根拠

- 既存 `src/navigation-compare.js` の近道期待費用と方針を参照。滑る場合は1+0.5×8=5、遠回り3。乾くと近道1。反応した時点の停止と地図に基づく計画の役割を別に判定。

固定の地図と費用。未知の迷路を一般に探索する力、連続制御と実機の安全性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AI-Robotics 対応表](coverage-ai-robotics.md)
