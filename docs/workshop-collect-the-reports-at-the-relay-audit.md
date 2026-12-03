# 中継塔に届いた知らせをまとめよう

CS2023 の AR-Heterogeneity を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 通信量 | 収穫を実際に足し、別送・集約の二つで通数と同じ合計を比べる。 |
| 欠落と再送 | 到着順を処理し、133になる無条件加算と、回と場所で絞る23を比べる。 |
| 帳面 | 幅による巡回と400、未着の区別を試す。 |
| 情報 | 詳細を保つ荷と集約結果の待ち時間を比較する。 |

可変の遅延や実験環境のネットワーク設定を構築する技能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [P4 Portable Switch Architecture](https://p4.org/wp-content/uploads/sites/53/p4-spec/docs/PSA-v1.2.html)
- [SwitchML proceedings](https://www.usenix.org/conference/nsdi21/presentation/sapio)
