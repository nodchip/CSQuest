# 記憶の行を開き、次に読む記録を用意する

星鉄の鍛冶街の依頼 `forge-memory-maintenance` は「命令とデータに合う記憶棚を選ぶ」の達成後に受けられる。

| CS2023 原典 | 体験と判定 |
| --- | --- |
| AR-Memory CS Core トピック2（印字104頁） | バンクで行を開き、行バッファから列０・１の値３・５を順に読む。行０に42を書き、行を閉じて行１を開き、別の値９を読む。リフレッシュの前は行を閉じ、リフレッシュ後に元の値を読む。開いていない行の読取り、別の行の二重起動、開いたバンクのリフレッシュは差し戻す。 |
| AR-Memory CS Core トピック5.d（印字105頁） | 棚に見つからなかったまとまりの次を先に運ぶ。隣の０・１を読む列では要求ミスが２→１で転送合計２→２。０・２を読む列では２→６、転送合計２→12。先読みした１が場所を使い、２が届いた時点で後で読む０を追い出す。実際の待ちを判断するには、転送の数と要求前に届いたかを調べる。 |

DRAM は１バンク・２行・各２列で、行を開く、列を読む・書く、行を閉じる、リフレッシュする操作の順を評価する。時刻は模型値。複数バンクの遅延・帯域は[記憶棚の依頼](forge-memory-workloads-audit.md)を参照。実 DDR の複数のタイミング条件、装置固有のリフレッシュ方式、転送の重なりは評価外。先読みは２枠 LRU を使い、要求時までに先読みが終わる模型で、実機の時間や他方式の最適性は評価しない。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)、[Micron の HBM2E のコマンド](https://assets.micron.com/adobe/assets/urn%3Aaaid%3Aaem%3A275edf31-79e3-4b6c-8bbd-a233babe9281/renditions/original/as/micron-hbm2e-memory-wp.pdf)、[DDR5 のリフレッシュの資料](https://in.micron.com/content/dam/micron/global/public/products/white-paper/ddr5-new-features-white-paper.pdf)、[ミシガン大学の先読みとキャッシュへの影響の研究](https://www.cse.umich.edu/techreports/cse/99/CSE-TR-389-99.pdf)。
- `tests/forge-memory-maintenance.test.js` は列の読取りと別の行への書込みの分離、リフレッシュと誤操作、４つの先読み条件のミス・転送・置換、進行と開放を検査する。
- `scripts/forge-memory-maintenance.playwright.js` はローカルの Edge で幅213・390・1200pxを使い、キーボード、誤操作の差し戻し、手順の順番の保存、各読取り結果、結末絵と達成の保存を確認する。
