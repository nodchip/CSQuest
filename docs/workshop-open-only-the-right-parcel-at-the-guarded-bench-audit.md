# 小包の札を点検し、合計だけを届けよう

CS2023 の AR-Security を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 報告 | 許可した台、道具、係の値の一致を確認する。 |
| 入力 | 写しの長さ・型・範囲を検査し、正しい場合だけ加算する。 |
| 出力 | 要求と係を検査し、内訳を含まない合計を返す。 |
| 境界 | 台、処理、受取先の段階で異なる不備を分けて表示する。 |

固定の局所模型。TEEの本物の測定や、運用全体のデータ開示リスクの評価は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Google Cloud Confidential Space Security](https://docs.cloud.google.com/docs/security/confidential-space)
- [Confidential Containers Attestation Policies](https://confidentialcontainers.org/docs/attestation/policies/)
- [NIST Hardware-Enabled Security](https://csrc.nist.gov/pubs/ir/8320/final)
