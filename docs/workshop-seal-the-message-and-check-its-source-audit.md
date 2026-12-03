# 封を開けた記録から知らせを確かめよう

CS2023 の SF-Security を扱う。

## 検証の根拠

AES-256-GCMとEd25519についてNode.jsで事前検証した元・改変・宛先・鍵の記録を、プレイヤーが受信条件に応じて照らす。ゲームで暗号を発行せず、実鍵、TLS設定や署名の実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST SP800-38D GCM](https://csrc.nist.gov/pubs/sp/800/38/d/final)
- [RFC 8032 Ed25519](https://www.rfc-editor.org/rfc/rfc8032.html)
- [RFC 8446 TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446.html)
