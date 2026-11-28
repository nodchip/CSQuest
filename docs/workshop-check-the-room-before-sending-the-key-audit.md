# 確認した仕事部屋に鍵が届きました

CS2023 の AR-Security を扱う。保護する仕事部屋の範囲を決め、現在の状態を証拠で確かめてから、正しい受取先へ鍵を届けた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 実際の署名と固定の検証方針を照合 | 直接 | NodeのEd25519で一時鍵を用意し、6件の固定報告を検証した。1件を受理し、別の署名鍵、古い照会、構成不一致、版不足、受取先不一致を個別に拒否した。 |
| 保護される部屋の設計課題 | 代替 | 機器・ファームウェア・ゲスト・確認役を区別し、鍵の承認、版、移動、再開、運用を固定選択で確認する。 |

署名は実ライブラリ、構成や版、受取先は固定の架空報告。実際のTEE報告・ハードウェア分離・証明書経路・安全な鍵転送・移動時の検証・自由な設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IETF RFC 9334 RATS Architecture](https://www.rfc-editor.org/rfc/rfc9334.html)
- [AMD SEV-SNP Firmware ABI](https://www.amd.com/content/dam/amd/en/documents/developer/56860.pdf)
- [NIST Hardware-Enabled Security](https://csrc.nist.gov/pubs/ir/8320/final)
