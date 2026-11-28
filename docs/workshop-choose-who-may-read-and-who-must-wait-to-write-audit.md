# 帳面の読み手と書き手を無理なく受け入れられました

CS2023 の PDC-Coordination を扱う。帳面を読む場合と書く場合を分け、どのように取得を待つかを選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 共有ロックのC++実行 | 直接 | 別スレッドが読み取り中のshared_mutexを排他的に取得できないこと、読み手の解放後に書き手が取得できることを確認した。他の方式は固定の条件比較。 |

固定の役割と一つのC++例。各方式の完全な実装、メモリモデルや公平性、しきい値の実測と一般の使用条件は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft shared mutex](https://eel.is/c++draft/thread.sharedmutex.requirements)
- [Linux sequence locks](https://docs.kernel.org/locking/seqlock.html)
- [Linux RCU](https://docs.kernel.org/RCU/whatisRCU.html)
