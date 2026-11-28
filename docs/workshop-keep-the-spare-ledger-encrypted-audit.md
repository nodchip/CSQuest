# 鍵を使って、工房の台帳と別に置いた写しを守る

CS2023 の OS-Advanced-Files を扱う。保存時にどの範囲を暗号化するかを決める。対象の外に残るメタデータ、開錠して使う時の権限、別の写しの扱いを考える。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 一時ファイルの認証付き暗号 | 直接 | Node.jsのAES-GCMで作った36バイトのファイルを読み、正しい鍵でworkshop、改変と別の鍵で拒否を確認。 |
| 実際のファイルシステムの仕様 | 代替 | Linux fscryptの対象と残るメタデータを確認し、開いた後の権限と別の保存先の写し、鍵を管理する場合を選ぶ。 |

実験は一つのアプリが仮のファイルに認証付き暗号を使った例。Linux fscryptと同じ仕組みではなく、全ファイルシステムの完全性、鍵管理の運用や実際の保護の保証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux fscrypt](https://docs.kernel.org/filesystems/fscrypt.html)
- [NIST GCM specification](https://csrc.nist.gov/pubs/sp/800/38/d/final)
- [Node.js Crypto](https://nodejs.org/api/crypto.html)
