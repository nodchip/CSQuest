# 部屋を確かめてから番人の鍵を渡そう

CS2023 の AR-Security を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 信頼範囲 | 稼働の状態と道具の確認を別々に変更する。 |
| 証明 | 固定報告の五つのフィールドを期待値と比較し、相違の理由を返す。 |
| 受取先 | 確認した受取先に限って許可する判定を比較。 |
| 変更後 | 以前の報告と、今の照会に対する異なる構成を区別。 |

実在の署名・サービスと接続しない模型。実機の秘密解放、移行と監査の運用は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IETF RFC 9334 RATS Architecture](https://www.rfc-editor.org/rfc/rfc9334.html)
- [AMD SEV-SNP Firmware ABI](https://www.amd.com/content/dam/amd/en/documents/developer/56860.pdf)
- [NIST Hardware-Enabled Security](https://csrc.nist.gov/pubs/ir/8320/final)
