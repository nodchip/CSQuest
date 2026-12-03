# 荷が届いてから旗を上げよう

CS2023 の AR-Performance-Energy を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 通知の順 | 既存のhandoffReplayで、順序のない通知で0を読み、順序を保つと1を読むことを確認する。 |
| 通知の対応 | 今の番号と前の番号で、対応する荷を読めるか比較する。 |
| 読取りの確認 | 受け手の返事があるまで、同じ窓口を再利用できない。 |
| 次の回 | 古い返事で上書きする場合と、今の返事を待つ場合を比較する。 |

既存のWindows上のCによる1万回の確認とAArch64の命令出力を保つ。CPU一般の全挙動、実機の待ち時間や任意の同期設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ISO C Working Draft N2310](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n2310.pdf)
- [Rust Atomic Ordering](https://doc.rust-lang.org/std/sync/atomic/enum.Ordering.html)
