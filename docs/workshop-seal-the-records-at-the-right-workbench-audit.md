# 確認した封印で記録が届きました

CS2023 の AR-Security を扱う。暗号専用の道具で同じ出力を確かめ、準備の費用と認証、鍵の保管の役割を分けた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| CPU上で暗号の既知結果を比較 | 直接 | x86-64のAES機能を確認し、Clang 23.1.5でAESENCと最終ラウンド命令を使う公開固定例を実行。出力69c4e0d86a7b0430d8cdb78070b4c55aを照合した。NodeのAES-128-GCMの既知ベクトルとタグも照合し、正しいタグで復元、一致しない検証値で拒否を確認した。 |
| 仕事と準備の選択 | 代替 | 専用命令と外付け機の架空の費用を同じ量で比べ、認証・鍵の保護・速度の根拠を区別する。 |

公開ベクトルの固定テスト。暗号命令の性能、消費電力・耐性、外付け暗号モジュールの実測、実運用の鍵管理や自由な暗号実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Intel AES-NI](https://www.intel.com/content/www/us/en/developer/articles/technical/advanced-encryption-standard-instructions-aes-ni.html)
- [NIST FIPS 197 AES](https://csrc.nist.gov/pubs/fips/197/final)
- [NIST SP 800-38D GCM](https://csrc.nist.gov/pubs/sp/800/38/d/final)
