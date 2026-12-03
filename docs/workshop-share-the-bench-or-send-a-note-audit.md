# 机を並べ、伝言筒で木札を送る

CS2023 の OS-Concurrency を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 同じ机 | 東と西を別々に進め、各職人の手数と二人が使う札束を確認する。 |
| 三つの受け渡し | 共用札に2を足す、写しを9に直す、伝言筒に4を入れて別の部屋で2を足す。机の札と手元の結果に加え、返事を送る時点を見る。 |
| 待ちを使う | 待っている間に台を譲る場合と、二つの台を使う場合を同じ二件で比較する。待ちを使わない場合は6刻、交代を一刻で行う場合は5刻、別々の台なら4刻で終わる。 |
| 仕事の組み方 | 2件目の荷が届く時刻と、控えの束を渡すか合計だけを送るかを変える。筒に合計だけを入れ、両方の荷が届くまで待つと、控えを出さずに合計5が届く。 |

WindowsでのNode.js実行例では、Workerと親は同じPID、別プロセスは異なるPIDだった。ゲームでは値の動きを模型で再現し、OSの動作をその場で測定しない。任意の並行プログラムの作成や実機の切り替え費用は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js worker_threads](https://nodejs.org/api/worker_threads.html)
- [Node.js child_process](https://nodejs.org/api/child_process.html)
