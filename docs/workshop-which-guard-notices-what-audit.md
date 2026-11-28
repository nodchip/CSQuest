# 通す通信、警報を出す動き、隔離する札を調べる

CS2023 の SF-Security を扱う。279、280番で使う通信状態としきい値、単純な特徴表の模型を組み合わせ、担当の役割を比較する。警報は検出の出力で、通信を止める制御や、保護製品の実際の検出率とは区別する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 通信の制御と検知 | 代替 | 既存模型で覚えた依頼の返答と期限を見て通信を選ぶ。侵入検知で三つの境界の見逃しと誤警報を数える。 |
| 端末の検出と確認 | 代替 | 固定された無害な特徴札のシミュレーションで更新、隔離、見逃しと誤警報を比較する。 |

実ファイアウォールの設定、ネットワークへの試験操作、実際の検体の扱い、製品の評価、自由記述による運用の設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST SP 800-41 Rev. 1 Firewalls](https://csrc.nist.gov/pubs/sp/800/41/r1/final)
- [NIST SP 800-94 Intrusion Detection and Prevention](https://csrc.nist.gov/pubs/sp/800/94/final)
- [NIST SP 800-83 Rev.1 Malware Incident Prevention and Handling](https://csrc.nist.gov/pubs/sp/800/83/r1/final)
