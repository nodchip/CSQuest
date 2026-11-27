# 終わりの見えない調査で、確かに言えることを残す

CS2023 の FPL-Analysis を扱う。任意の処理の停止判定を到達判定に帰着し、固定の区間で健全な近似がどの値を保つか検査する。拡大後の安定と結果の精度を比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 停止と到達 | Pの直後に識別する印を置き、Pが止まる場合とそうでない場合を比較 | 停止問題の帰着。教材は固定の P を二種類だけ扱う |
| 健全な近似 | 0〜3は値4を見落とす。全整数では負も含む。0以上・上限なしで両方の問題を避ける | 既存 interval-widening の述語を再利用 |
| 更新の終了 | 各回に上限が広がり続ける場合と、拡大して次も同じ区間になる場合を比較 | Cousot・Cousot の抽象解釈、固定の整数ループ |

停止の限界は一般の帰着例、具体的な解析は無限精度を仮定した数学上の整数と一つの反復。任意の証明、解析器の実装、桁あふれや拡大の一般性能は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cousot and Cousot Abstract Interpretation](https://www.di.ens.fr/~cousot/COUSOTpapers/POPL77.shtml)
- [Simon Fraser University Interval Analysis](https://www.cs.sfu.ca/~wsumner/teaching/886/dataflow-interval.html)
