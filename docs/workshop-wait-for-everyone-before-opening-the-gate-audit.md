# 四人の荷がそろってから門を開こう

CS2023 の AR-Performance-Energy を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 全員の到着 | 三人以下では門を開けず、四人の荷を合わせて10を得る。 |
| 読取り後の同期 | 前の回を読み終えるまで上書きを止め、次の荷をそろえて20を読む。 |
| 同期の役割 | 二点間の通知、排他のための鍵、バリアを比較する。 |
| 世代と重複 | 同じ係を二度数えず、現在の四人を確認する。 |

既存のWin32同期バリアの4スレッド・二回の合計10/20と不一致0の検査を参照する。同期待ちの性能や独自実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microsoft Synchronization Barriers](https://learn.microsoft.com/en-us/windows/win32/sync/synchronization-barriers)
- [OpenMP Barriers](https://www.openmp.org/spec-html/6.1/openmpse146.html)
