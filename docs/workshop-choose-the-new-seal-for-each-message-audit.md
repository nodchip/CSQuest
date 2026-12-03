# 届ける知らせに合う封の道具を選ぼう

CS2023 の AR-Quantum を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 用途 | 鍵確立・署名・本文保護の役割を、依頼と道具を選んで照合する。 |
| 試験 | 別の暗号ライブラリ実行の結果を、鍵や文の異なる場合と比較する。NodeのML-KEM-768とML-DSA-65でも一致と拒否を再確認した。 |
| 移行 | 保管期間と相手側の準備に応じ、固定の配達が通るかを判定する。 |

画面はモデルと既存の実行記録。新たな暗号通信、実データの保護や移行計画は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST FIPS 203 ML-KEM](https://csrc.nist.gov/pubs/fips/203/final)
- [NIST FIPS 204 ML-DSA](https://csrc.nist.gov/pubs/fips/204/final)
- [Node Crypto API](https://nodejs.org/api/crypto.html)
- [CISA Quantum Readiness](https://www.cisa.gov/sites/default/files/2023-08/Quantum-Readiness%20-%20Migration%20to%20Post-Quantum%20Cryptography_508c.pdf)
