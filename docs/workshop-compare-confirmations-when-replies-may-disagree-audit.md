# 食い違う返事があっても、信頼の条件を区別できました

CS2023 の PDC-Communication を扱う。停止と矛盾の違いを確かめ、どの証拠と前提で決定を扱うか比べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定ラウンドの閾値 | 直接 | 4か所の3要素集合を全列挙し、2組は少なくとも2箇所重なる。規則を破る場所が最大1なら、そのラウンドの同じ決定で両方に票を入れない正しい参加者が少なくとも1いる。 |

固定ラウンドと認証済みの発信元を仮定。BFT全体の安全性・活性、作業証明の実運用、攻撃の手順、実電力や公開ネットワークの性能は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Castro and Liskov Practical Byzantine Fault Tolerance](https://www.usenix.org/conference/osdi-99/practical-byzantine-fault-tolerance)
- [Bitcoin P2P Electronic Cash System](https://bitcoin.org/bitcoin.pdf)
