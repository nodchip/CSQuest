# 封じた手紙を、印と受付の控えで確かめよう

CS2023 の SEC-Crypto を扱う。

## 検証の根拠

端末内のWeb Cryptoに、架空の手紙、生成した使い捨ての鍵と新しいIVを渡し、開封確認を行う。初回と受付番号の記録は模型で比較する。NodeのWeb Cryptoでも是非を確認した。

## 従来の模型と実測の検証記録

- 暗号の部品。内容を暗号化するだけ／秘密にできる場合があるが、改変が検出できるかは別、認証付き暗号 AES-GCM／暗号文と鍵で認証タグを照合できる、通常の SHA-256 ハッシュだけ／同じデータを照合できるが、攻める側が書き直せる値なら送り手の根拠にならない、HMAC／共通の秘密に基づき、内容を隠さずに認証する。
- 検証の記録と再送。標準の固定試験／AES-GCMで元の16バイトを復元。内容を一部変えた別の試験は認証に失敗、HMACの固定試験／RFC 4231 の既知の認証値と一致、以前に受理した同じ手紙／認証は通っても、今が初回とは限らない。
- Node v26.13.1／OpenSSL 3.5.9。AES-128-GCM 固定ベクトルは暗号文 0388dace60b6a392f328c2b971b2fe78、タグ ab6e47d42cec13bdf53a67b21257bddf に一致し、変更した試験用の暗号文は拒否。RFC 4231 Test Case 1 は b0344c61 で始まる既知の認証値と一致。

実 AES-GCM 対照値と RFC 4231 の HMAC による有限の代替体験です。実運用で守る手段の完全性や方式そのものの安全性は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST SP 800-38D AES-GCM](https://csrc.nist.gov/pubs/sp/800/38/d/final)
- [RFC 4231 HMAC Test Vectors](https://www.rfc-editor.org/rfc/rfc4231.html#section-4.2)
