# 町の識別子で、別の台帳の記録をつなげられました

CS2023 の AI-LRR を扱う。IRIを使った結合と、追加の記録がない場合の問い合わせ結果を確かめた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 二つの台帳のRDFとSPARQL | 固定の問い合わせ | 北と西が同じ :harbor を使う。南の :otherHarbor には地方の記録がない。時刻は西にだけあり、OPTIONALなら北は未束縛のまま残る。 ローカルで RDFLib 7.6.0 に二つの Turtle 記録を読み込ませ、OPTIONALを使う場合の2行と、必須条件として指定した場合に西だけになる1行を確認した。 |

例示のローカルな記録を照合する。外部Webの取得や、任意のSPARQLの記述と評価、同一性を推論する設定は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AI-LRR 対応表](coverage-ai-lrr.md)
- [W3C RDF 入門](https://www.w3.org/TR/rdf-primer/)
- [W3C SPARQL 1.1](https://www.w3.org/TR/sparql11-query/#optionals)
