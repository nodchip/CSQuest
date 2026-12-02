# 離れた二つの窓口で空き席を確かめよう

CS2023 の SPD-Web を扱う。

## 検証の根拠

- 東で予約を一件確定させ、西で共有台帳を読む場合と、窓口の写しを読む場合を検証する。窓口の写しは自動では更新されず、取り直した時点の値になる。
- 通信を止め、共有台帳は開けないが窓口の写しは読めることを確かめる。その後、再接続して写しを取得する。実際の契約、料金、オフライン対応製品の運用は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST SP 800-145 The NIST Definition of Cloud Computing](https://csrc.nist.gov/pubs/sp/800/145/final)
