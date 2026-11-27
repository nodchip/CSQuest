# 港と谷の並列作業の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) の PDC-Programs（印字219頁）、PDC-Coordination（222–223頁）、PDC-Algorithms（225–226頁）を、現行冒険の依頼に対応付けた。

| 対象 | 体験と判定 |
| --- | --- |
| PDC-Programs CS Core トピック1.a、1.b、1.c | 「港の道と出航の順番を調べる」では、点検のあと灯りの準備と荷物の準備がどちらからでもできる。両方を待つ積込みと、さらにその後の出航連絡は先行できない。矢印のある有向非巡回グラフで依存を読み、循環を足すと当事者と後続の停止を見分ける。「札を分けて数える」では、整数札の独立した変換と、どちらから先に足しても合計が一致する二つの小計を試す。 |
| PDC-Programs CS Core トピック3.d | 「変えてから数を合わせる」では、札を変える段階を完了してから集計を開始し、二つの小計ができてから合計を出す。途中で始めると受け付けられないことを確認する。 |
| PDC-Programs CS Core トピック4.a | 「荷数の札を調べる」では、二人の読み・加算・書戻しを選ぶ。両方が古い値を読んでから書くと結果は１、片方が書き終えた値を次が読めば２になる。 |
| PDC-Coordination CS Core トピック1.a、学習成果1 | 代替評価。共有札では、同じ鍵を取得してから読み、書き戻してから放す順を選び、どちらの担当が先でも二人分残せる。結果を送る依頼では、決められた仕事が全部終わるまで合流を待つ。 |
| PDC-Algorithms CS Core トピック1.a、学習成果2 | 代替評価。港で別々の札に同じ処理を適用し、二つの部分和を合流する。谷の「台帳の調べものを二人で分ける」では頁を重複なく分け、条件に合う値の合計と件数を担当ごとに求める。大小が異なる部分の平均値をそのまま平均する方法と、合計を全体の件数で割る方法の違いを確かめる。 |

この演習の変換は共有値を変更せず、各札は一度だけ扱う。図で依存がない例も、同じ道具や共有領域を使うなどモデル外の前提が加わると同時には進められない場合がある。小計は小さな整数の和で検証し、丸め誤差のある演算や任意の集約、実言語による並列実装・修復、一般の進行保証は評価外とする。

- 解説の比較には [Blelloch の並列集約](https://www.cs.cmu.edu/~guyb/papers/Ble93.pdf)、[Dean と Ghemawat の MapReduce](https://research.google.com/archive/mapreduce-osdi04.pdf)、[PostgreSQL の並列計画](https://www.postgresql.org/docs/18/parallel-plans.html) を用いた。
- `tests/harbor-dependencies.test.js`、`tests/endgame-parallel-map.test.js`、`tests/endgame-cooperation.test.js`、`tests/valley-parallel-queries.test.js` は、依存を変えたときの開始条件、順序で変わる更新、待ちと排他、部分結果の合流を検査する。
- 2026-11-27 にローカルの Edge で `harbor-dependencies`、`endgame-parallel-map`、`endgame-cooperation`、`valley-parallel-queries` の Playwright スクリプトを実行し、幅213・390・1200pxで誤操作、途中保存と再開、達成を確認した。
