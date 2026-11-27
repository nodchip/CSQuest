# 使わなくなった箱をいつ片付けるか決める

CS2023 の FPL-Translation と FPL-Run-Time を扱う。既存の根からの走査と参照カウントを使い、到達可能性、循環、作業の停止や記憶、外の資源を明示的に閉じる理由を比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 到達可能性 | 根Aから残すAとB、回収候補のCとDの輪およびEを選ぶ。参照計数だけの輪も確認 | src/garbage-collection.js、src/reference-counting.js |
| 停止と費用 | 固定の棚で作業7を一度に行う場合と2/2/2/1に分ける場合を比べ、状態の追跡を説明 | V8 Orinoco、固定の作業数の模型 |
| 届く箱と資源 | Bへの参照が残る場合と、外の仕事台を使い終わりに閉じる場合を分ける | [工房の例外と片付け](workshop-module-boundaries-audit.md)、JVMS §2.5.3 |

固定の強参照のグラフと作業数を使う。実際の停止時間やメモリ量、回収時点の予測、自動回収方式の実装は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [V8 Orinoco Trash Talk](https://v8.dev/blog/trash-talk)
- [V8 Concurrent Marking](https://v8.dev/blog/concurrent-marking)
- [Java Virtual Machine Specification Heap](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html#jvms-2.5.3)
