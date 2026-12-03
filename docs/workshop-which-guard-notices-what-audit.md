# 門番と見張りと荷の係に知らせを分けよう

CS2023 の SF-Security を扱う。

## 検証の根拠

門の状態と期限は既存模型で計算し、見本に対して3通りの誤警報・見逃しを数える。荷は無害な記号で点検を模型化する。実ネットワークや検体の操作は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST SP 800-41 Rev. 1 Firewalls](https://csrc.nist.gov/pubs/sp/800/41/r1/final)
- [NIST SP 800-94 Intrusion Detection and Prevention](https://csrc.nist.gov/pubs/sp/800/94/final)
- [NIST SP 800-83 Rev.1 Malware Incident Prevention and Handling](https://csrc.nist.gov/pubs/sp/800/83/r1/final)
