# 霧の見張りの警報を人が確かめられるようにしよう

CS2023 の SEC-Foundations を扱う。港は別の観測を残し、見張りが警報を確かめてから知らせるようにしました。

## 検証の根拠

- 既知の危険20件・通常80件。人だけ／14件／４件、補助の警報を全採用／19件／25件、補助で拾い、別の観測を照合／18件／11件。
- 警報は証拠の一つ。天気が変わった／雪の日の成績と機器の状態、紛らわしい報告が届いた／別の観測との不一致と出所、保留が増えた／確認の待ち時間と、重要な警報が先に届くか。

固定の混同行列を使います。実モデルの作成・攻撃・運用や一般の改善効果は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST AI Risk Management Framework](https://airc.nist.gov/airmf-resources/airmf/)
