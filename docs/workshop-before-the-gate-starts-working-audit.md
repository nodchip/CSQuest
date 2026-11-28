# 閉じた記録箱、起動する装置、開いた受付を守る

CS2023 の OS-Purpose を扱う。OSの表向きの許可を確認する場所と、受付が使えない場所で保護する仕組みを、固定の三境界で比較する。既存の180番、383番を再利用する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 保存と起動 | 代替 | 保存内容に作用する保護を選び、既存の起動モデルでは信頼の起点と各段階に検証を置く。 |
| APIの境界 | 代替 | 別々の依頼者が窓口を使う場合に、窓口の権限と混同せず操作の許可を選ぶ。 |

防御の目的を学ぶ固定模型で、実機の起動設定、物理媒体やネットワークへの試験、実システムの安全性の評価は含まない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST SP 800-193 Platform Firmware Resiliency Guidelines](https://csrc.nist.gov/pubs/sp/800/193/final)
- [NIST SP 800-207 Zero Trust Architecture](https://csrc.nist.gov/pubs/sp/800/207/final)
