# 村に合計を記した一通が届きました

CS2023 の AR-Heterogeneity を扱う。同じ回の報告を一度ずつ集め、村に必要な合計を中継から一通で届けた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 中継を通る報告を照合する | 直接 | WindowsのNodeでループバックUDPの中継を実行。6件から別回と再送を一件ずつ除外。今の回の送信元4件で合計23。ペイロードの比較は4×12＝48対1×12＝12バイト。 |
| 中継に置く計算の条件 | 代替 | 合計の幅、未到着と0の区別、保持する内訳、比較する区間と待ち時間を選ぶ。 |

実行したのはループバックのソフトウェア中継。ペイロードだけを数え、回線性能、パケット損失への実運用対応、実スイッチのパイプラインと資源は計測していない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [P4 Portable Switch Architecture](https://p4.org/wp-content/uploads/sites/53/p4-spec/docs/PSA-v1.2.html)
- [SwitchML proceedings](https://www.usenix.org/conference/nsdi21/presentation/sapio)
