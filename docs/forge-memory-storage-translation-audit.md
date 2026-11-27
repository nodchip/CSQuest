# 永続記憶とハードウェアによるページ変換

CS2023 AR-Memory の CS Core トピック3（印字104頁）と7（印字105頁）を、現行の冒険で照合した。

- 永続記憶は `forge-memory-latencies` で、手元の主記憶と、読取り口の移動・回転待ちがあるディスクを区別する。`forge-flashshelves-combined` はフラッシュでの頁への別位置書込み、論理・物理の対応切替え、有効頁の退避、ブロック単位の消去を操作する。更新は１回でも、退避でさらに２頁への書込みが加わる。`forge-memory-workloads` にある図では、作業中の記憶と、電源を切っても残す控えの役割を区別する。電源断途中のデータ保証、実機の性能や摩耗は範囲外。[フラッシュ教材の記録](endgame-flash-shelves-audit.md) [記憶と通信の遅延](forge-memory-latencies-audit.md)
- 仮想記憶のハードウェア支援は `station-tlbjourney-unsafe`、`station-tlbjourney-flush`、`station-tlbjourney-tagged` で確認する。仮想頁10が二つの空間で別の物理枠に対応し、変換の控えに命中しない場合は現在の頁表を参照する。空間を切り替えるたびに控えを消去する方式と、空間の印で照合する方式で、変換の正しさと命中の違いを確かめる。ページの権限、控えの容量や置換と、実際のプロセッサは範囲外。[変換キャッシュ教材の記録](endgame-tlb-journey-audit.md)

出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)、[OSTEP のフラッシュ SSD](https://pages.cs.wisc.edu/~remzi/OSTEP/file-ssd.pdf)、[OSTEP の TLB](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-tlbs.pdf)。

2026-11-27、ローカルの Edge の幅213・390・1200pxで、フラッシュの更新・退避・消去、空間切替え時の三つの変換方式、誤操作の差し戻し、途中保存、達成後の再開を確認した。操作は `scripts/endgame-flash-shelves.playwright.js` と `scripts/endgame-tlb-journey.playwright.js`、判定は `tests/endgame-flash-shelves.test.js` と `tests/endgame-tlb-journey.test.js` を参照。
