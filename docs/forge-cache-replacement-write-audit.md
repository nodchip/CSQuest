# 記憶棚の入替えと書込み

CS2023 AR-Memory の CS Core トピック5.c（印字105頁）を、現在の星鉄の鍛冶街の依頼で照合した。

- `forge-cache-temporal` では空の２枠に０・１を入れ、０をもう一度読み、２を要求する。最近使った０を残す LRU の規則に従い、１を外す。`forge-cacheways-two` は同じ組に対応する二つのまとまりを２ウェイの空き枠に入れ、直接対応での追い出しと比較する。
- `forge-writepolicy-compare` では、手元の棚の A を０から１、２へ更新する。ライトスルーはそのたびに奥の記憶へ書き、A が棚から外れる前の値も２で、書込みは２回。ライトバックは棚から外れるまで奥の値が０で、変更済みの印が付いた A を外すときに値２を書き戻す。書込みは１回。
- 固定例では LRU と固定の対応先、二つの書込み方針を比較する。書込みミスで棚に入れるか、書込み待ちをまとめる仕組み、複数プロセッサの一貫性と実メモリの時間、自由な実装はこの検証の範囲外。

出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) と [Cornell のキャッシュ教材](https://www.cs.cornell.edu/courses/cs3410/2026sp/notes/caches.html)。

2026-11-27、ローカルの Edge の幅213・390・1200pxで、入替え、組の違い、二つの書込みと比較を確認した。誤操作の差し戻し、途中保存、比較の開放、達成後の再開を検査。操作は `scripts/endgame-cache.playwright.js`、`scripts/endgame-cache-ways.playwright.js`、`scripts/endgame-write-policy.playwright.js`、判定は `tests/endgame-cache.test.js`、`tests/endgame-cache-ways.test.js`、`tests/endgame-write-policy.test.js` を参照。
