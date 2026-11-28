# 用途に合う封印で記録を運べました

CS2023 の AR-Quantum を扱う。共有鍵と署名の役割を分け、対応する方式を目的と期間に沿って選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 実ライブラリの往復 | 直接 | Node v26.13.1のML-KEM-768で共有秘密32バイト一致、暗号文1088バイト。別鍵では一致しない。ML-DSA-65の署名3309バイトと元の文の受理、別文の拒否を確認した。 |
| 移行を選ぶ | 代替 | 鍵交換と署名を分け、機密性の期間、依存先の記録、相手との試行を選ぶ。 |

一時鍵と公開の固定メッセージによるローカルの確認。実際の通信プロトコル、実運用の適合性や安全性の証明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST FIPS 203 ML-KEM](https://csrc.nist.gov/pubs/fips/203/final)
- [NIST FIPS 204 ML-DSA](https://csrc.nist.gov/pubs/fips/204/final)
- [Node Crypto API](https://nodejs.org/api/crypto.html)
- [CISA Quantum Readiness](https://www.cisa.gov/sites/default/files/2023-08/Quantum-Readiness%20-%20Migration%20to%20Post-Quantum%20Cryptography_508c.pdf)
