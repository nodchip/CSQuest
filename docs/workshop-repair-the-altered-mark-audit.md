# 確認用の印を使って、変わった記録を見つけて直す

CS2023 の SF-Reliability を扱う。既存の七ビット・八ビットのモデルと三装置のパリティを用いる。通信での訂正はこの小さい前方誤り訂正の例で、再送が必要な検出だけの方式と比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 一つの誤りを直す | 直接 | 既存のHammingとSECDEDを実行し、位置6の修正と、二重誤りでは訂正しない結果を確認する。 |
| 通信と装置の役割 | 代替 | CRC、受け手の訂正、RAID型の一台分の復元を比較し、足りる冗長性と限界を選ぶ。 |

例は一ビットと二ビットの誤り、故障位置が分かる小さな保存模型。実際のECCメモリやRAIDの管理操作、三重以上の一般的な訂正、符号の設計を自由記述で評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RFC 6363 Forward Error Correction Framework](https://www.rfc-editor.org/rfc/rfc6363.html)
