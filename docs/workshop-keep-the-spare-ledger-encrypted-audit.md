# 遠くの蔵の写しにも封をしよう

CS2023 の OS-Advanced-Files を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 原本と写し | 封が付いた原本と封のない写しで、運ぶ係と閲覧する係に見える内容を比べる。 |
| 封と鍵 | 正しい組合せ、内容の変更、別の鍵を切り替える。Windows の Node.js AES-GCM 実験で成功・拒否・拒否を再確認した。 |
| 守る範囲 | 蔵の範囲、選ぶ台帳と名札、持ち出す写しの違いを確かめる。 |
| 預けた鍵 | 元の鍵をなくしたときに備えた鍵を選び、使う係の許しも確かめる。 |

封と鍵は認証付き暗号・権限管理の模型。実際の方式で暗号化される範囲、メタデータ、過去に鍵を持った人が自分の控えを保持した場合の保護は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux fscrypt](https://docs.kernel.org/filesystems/fscrypt.html)
- [NIST GCM specification](https://csrc.nist.gov/pubs/sp/800/38/d/final)
- [Node.js Crypto](https://nodejs.org/api/crypto.html)
