# 三本の工具を順番に貸す

CS2023 の OS-Concurrency を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 鍵の輪 | 既存の鍵の模型で東だけが待つ状態と、二人が別々の鍵を持ったまま互いを待つ状態を記録する。 |
| 回復と予防 | 止まった状態を保存した区切りへ戻し、西が鍵を返すと東が進める。その後は同じ色から借りる決まりで、待つ輪ができない手順も試す。 |
| 工具三本 | 一人一本を持つ状態から、一人ずつ貸出・返却する。最大数は東3本、西2本。東へ貸すと安全な順序を作れない。西から終える場合は返った工具も手に取り、東まで作業を完了する。 |
| 受付順 | 五刻の貸出で新しく来た職人を先にする場合と先着順を比べる。貸した道具が返らない場合は、先着順にしても誰も借りられない。 |

最大要求数が既知で、終了時に工具が返る有限の例。安全な順番が見つからない状態と、すでに鍵を待ち合う状態は別に観察する。任意の資源要求の分析や待ち時間の保証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OSTEP Common Concurrency Problems](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf)
- [Dijkstra, The Mathematics Behind the Banker's Algorithm](https://www.cs.utexas.edu/~EWD/transcriptions/EWD06xx/EWD623.html)
