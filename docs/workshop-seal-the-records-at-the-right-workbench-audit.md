# 札の束に合う台で封を確かめよう

CS2023 の AR-Security を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 見本 | 既存のAESの部品で固定鍵のAES-128を動かし、既知ベクトルと変更した入力を全バイトで比較。 |
| 準備と枚数 | 各道具の固定費と枚数当たりの費用を計算し、処理量で順位が変わることを確認。 |
| 照合 | 既存のAES-GCM検証と対応する模型で、受取りの照合が成功するまで知らせを開かない。 |
| 鍵 | 鍵の受取と封の依頼を模型で区別。 |

固定した学習用の一例。実際の秘密の保管や、命令レベルの新しい速度測定、暗号実装の安全性評価には使わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Intel AES-NI](https://www.intel.com/content/www/us/en/developer/articles/technical/advanced-encryption-standard-instructions-aes-ni.html)
- [NIST FIPS 197 AES](https://csrc.nist.gov/pubs/fips/197/final)
- [NIST SP 800-38D GCM](https://csrc.nist.gov/pubs/sp/800/38/d/final)
