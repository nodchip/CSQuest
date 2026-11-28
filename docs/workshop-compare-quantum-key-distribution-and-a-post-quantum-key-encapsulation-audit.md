# 光で確かめる鍵の分配と、耐量子の計算を比べよう

CS2023 の SEC-Crypto を扱う。工房は光の模型を試し、通常の設備で鍵を分けられる別の方式も確認しました。

## 検証の根拠

- 量子鍵配送の模型。同じ基底を使った位置／鍵の候補にし、公開する一部で誤りを評価する、別の基底を使った位置／この模型では候補から除く、照合する通信／誰と話しているかを確かめる。調べた誤りが大きければ止める。
- 耐量子の標準の確認。ML-KEM-768／1088バイトのカプセルから双方が同じ32バイトを得た、耐量子署名の標準／鍵合意とは別に署名と検証に用いる、既存のRSA・楕円曲線／十分な規模の量子計算が可能になると、前提の問題が影響を受ける。

基底は固定の模型で、光の装置は使っていません。Node v26.13.1 で ML-KEM-768 を実行し、カプセル1088バイト・共有秘密32バイトの一致を確認しました。安全性の証明や通信への移行実施は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST FIPS 203 ML-KEM](https://csrc.nist.gov/pubs/fips/203/final)
- [NIST FIPS 204 ML-DSA](https://csrc.nist.gov/pubs/fips/204/final)
- [NIST FIPS 205 SLH-DSA](https://csrc.nist.gov/pubs/fips/205/final)
