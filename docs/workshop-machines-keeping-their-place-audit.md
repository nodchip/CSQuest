# 止まった場所を覚える仕掛けを試そう

CS2023 の SF-Foundations を扱う。

## 検証の根拠

石の初期値を切り替え、札の進み方を実行して比べる。通信は状態を変える出来事を順に操作し、両端の違いを確認する。ローカルの観測記録は解説の根拠として残す。実際の通信は行わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RFC 9293 TCPの状態機械](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.3.2)
