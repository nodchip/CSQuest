# 帳面を読む人と書く人の順を決める

CS2023 の PDC-Coordination を扱う。

## 検証の根拠

複数の読み手と排他的な書き手を動かす。順序番号の変化を調べる読取り、旧版を保持する読取り、同じ所有者の再取得を別の短い模型で比較する。番号札の順を固定し、毎回確認する場合と、合図の時だけ確認する場合の回数を計算する。各方式の完全な実装、しきい値の実測、任意の公平性は対象外。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 共有ロックのC++実行 | 直接 | 別スレッドが読み取り中のshared_mutexを排他的に取得できないこと、読み手の解放後に書き手が取得できることを確認した。他の方式は固定の条件比較。 |

固定の役割と一つのC++例。各方式の完全な実装、メモリモデルや公平性、しきい値の実測と一般の使用条件は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft shared mutex](https://eel.is/c++draft/thread.sharedmutex.requirements)
- [Linux sequence locks](https://docs.kernel.org/locking/seqlock.html)
- [Linux RCU](https://docs.kernel.org/RCU/whatisRCU.html)
