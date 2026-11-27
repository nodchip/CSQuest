# いくつもの配達台帳を分担して集計する

谷の依頼 `valley-map-reduce` は「村の配達の控えをしまう場所を決める」の達成後に「荷物と届け先を確かめる」から始める。

| CS2023 原典 | 体験と判定 |
| --- | --- |
| DM-Core CS Core トピック 7、学習成果 8（印字116頁） | 分割、Map、Shuffle、Reduce の札を並べる。薬草名をキーにして担当を分け、合計と件数を集め、件数で重み付けした平均と部分平均の単純な平均を比較する。手元で合計と件数にする結合によって送る札が７枚から４枚になる。１枚を番号で読む場合と全件を集計する場合で方法を選ぶ。 |
| DM-NoSQL Non-core トピック 7（印字120頁） | 村と薬草の小計から、村別の合計を作る二段階の MapReduce を試す。以前の部分集計を再利用し、新しい P8 のみを足す。処理済みの P2 をもう一度足すと誤ることを比べる。 |
| DM-Distributed Non-core トピック 2b（印字122頁） | 固定の仕事量では１係14刻、２係８刻。日と薬草の組で分けて仕事量と係を倍にした場合は４係８刻、薬草だけをキーにすると12刻。スピードアップとスケールアップ、偏りによる時間の違いを選んで確かめる。 |

固定の分散処理の模型。Map と Reduce を順に終えると仮定し、通信、I/O、障害や実機の性能を評価外とする。増分の例は、新しい記録の追加と同じ番号の再送を扱う。既存の記録の更新・削除、並行する取込み、障害時の原子的な集計保存、アルゴリズムの自由記述は評価外。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字116・120・122頁、[MapReduce 原論文](https://www.usenix.org/legacy/event/osdi04/tech/full_papers/dean/dean_html/)、[Apache Hadoop の MapReduce](https://hadoop.apache.org/docs/stable/hadoop-mapreduce-client/hadoop-mapreduce-client-core/MapReduceTutorial.html)、[Incoop の増分計算](https://www.research.ed.ac.uk/en/publications/incoop-mapreduce-for-incremental-computations/)。
- `node scripts/check-valley-map-reduce.mjs` で薬草別、村と薬草別、村別、重複を除いた追加後の４結果を SQLite 3.53.4 と照合した。 `tests/valley-map-reduce.test.js` は平均と部分集計、二段階の処理、重複、４つの所要時間、達成判定を検査する。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。処理順・平均・再送分の誤答からの修正、処理順を選んでいる途中の再開、全６段階、キーボードでの試行、達成ダイアログと依頼専用の結末絵、達成状態の再開を検査した。 `scripts/valley-map-reduce.playwright.js`
