# 知らせの内容と、送り手が正しいことを確かめる

CS2023 の SF-Security を扱う。Node.jsの標準暗号ライブラリでテストデータに対しAES-GCMとEd25519を実際に動かし、プレイヤーは結果と利用目的の対応を確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 認証付き暗号と署名 | 直接 | NodeのAES-256-GCMで元内容の受理と暗号文・宛先・鍵を変えた拒否を検証。Ed25519では元と公開鍵の一致、改変・別鍵の不一致を確認した。 |
| 守れる範囲と鍵 | 代替 | 機密性、署名、相手の検査を使い分け、鍵・nonce・公開鍵の確認に必要な条件を選ぶ。 |

任意の暗号の実装、鍵の発行や配布の運用、TLS全体の設定や安全性の検証を評価しない。共有鍵で受理したことは、鍵を共有した一人だけの署名を意味しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST SP800-38D GCM](https://csrc.nist.gov/pubs/sp/800/38/d/final)
- [RFC 8032 Ed25519](https://www.rfc-editor.org/rfc/rfc8032.html)
- [RFC 8446 TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446.html)
