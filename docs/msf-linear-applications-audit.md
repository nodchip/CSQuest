# 線形代数の応用と三つの塔の PageRank

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字191–192頁の MSF-Linear KA Core 8 と学習成果8.fを照合した。

| 応用 | 依頼と判定 |
| --- | --- |
| PCA と SVD | [光の絵を少ない数字で残す](garden-compress-patterns-audit.md)。長方形行列の特異成分を一方向に減らして復元し、中心化した観測と12マスの絵を少数の係数で表す。 |
| PageRank | [三つの塔を巡る光を調べる](endgame-pagerank-journey-audit.md)。各塔の流れのうち３／５は矢印の先へ、２／５は三塔に均等に送る。反復２回の割合と、一回変換しても変わらない割合を比較し、後者が T v=v を満たす固有値１の固有ベクトルであることを選ぶ。 |
| グラフィックス | [庭の矢印の行列変換](msf-linear-operations-audit.md)。図形を構成する点の座標にせん断や回転を適用し、適用順によって表示される図が変わると確かめる。 |

PageRank の代替評価では、同じ初期割合 (1,1,1)／3 から、東案で２回後に (10,31,34)／75、西案で (34,31,10)／75 を求める。固定点 (16,55,49)／120 と (49,55,16)／120 を更新式に入れると元の分布に戻る。リンクを複数出す場合、リンクのないページや収束の一般証明、大規模な実装は評価外。

- `tests/endgame-pagerank-journey.test.js` で東と西の分布、固定点、正答と保存を確認。2026-11-27 のローカル Edge では `scripts/endgame-pagerank-journey.playwright.js` で幅213・390・1200pxの依頼への到達、誤操作、保存・再開、達成を確認した。
- 参考は [Page らの原論文](https://storm.cis.fordham.edu/~gweiss/selected-papers/classic-pagerank-paper.pdf)。
