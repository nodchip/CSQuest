# 同じ注文を二度数えずに届けよう

CS2023 の OS-Faults を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 時間と場所 | 一時的に道が閉じる場合と蔵が止まる場合で、待って送り直す・別の蔵へ頼む結果を試す。 |
| 同じ注文 | 最初の返事を失って再送し、同じ番号と内容では値6が保たれ、内容だけ変えた依頼は拒否されることを確かめる。Windows の SQLite の別接続でも再現。 |
| 異常と備え | 返事の遅れ、係の停止、蔵の喪失に対し、待機、再開、控えから復元する対応を変える。 |
| 費用と復旧 | 同期した複製、再送だけ、定期的な控えで、蔵が止まったあとに戻る値と平常時の費用を比較する。 |

設定と時間は有限の模型。SQLite の実験は直列の再送で、競合時や電源断後の保証、実際のOSの運用は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SQLite Atomic Commit](https://www.sqlite.org/atomiccommit.html)
- [IETF HTTP Semantics, Idempotent Methods](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2)
- [Linux RAID and md](https://docs.kernel.org/admin-guide/md.html)
