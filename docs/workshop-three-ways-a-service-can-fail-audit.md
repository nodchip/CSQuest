# 工房の記録と受付に起きた三つの問題を調べる

CS2023 の SF-Security を扱う。例は固定された工房の観察記録を用いる。起きたことと影響を区別し、個々の問題と複数の影響が重なる場合を扱うための分類を練習する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 無断の処理と守るもの | 代替 | ウイルス、ワーム、トロイの木馬の特徴と、盗み見・改変・可用性への影響を候補から判断する。 |
| 受付の容量 | 直接 | 架空の同じ容量4に対し、正規の依頼の受理が3、2、0となることを照合する。 |

ゲーム内でシステムの安全問題を分類する代替評価。実マルウェアの収集・解析、通信への操作、ネットワークでの高負荷の実験、自由記述での事例調査は含まない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST SP 800-83 Rev.1 Malware Incident Prevention and Handling](https://csrc.nist.gov/pubs/sp/800/83/r1/final)
- [NIST CSRC Denial of Service](https://csrc.nist.gov/glossary/term/denial_of_service)
