# 入れ子の札とつながりから探す

CS2023 の DM-Querying を扱う。木の経路と述語で節を選ぶ XPath と、RDF の共有変数で関係を結ぶ SPARQL の結果を比べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| XMLの木 | 村 id=east の子をたどる。荷の count が2以上の場合に名前の節を返す | W3C XPath 3.1 の経路・述語 |
| 同じ値を持つ節 | 別の荷に付いた月草の節を二つ返す | W3Cの節の同一性 |
| RDFの関係 | 採集と産地を表す二つの三つ組の草を共有して照合。別の識別子では該当なし | W3C SPARQL 1.1 の基本グラフパターン、既存 rdfJoin |

選択肢の式と固定データの結果を評価する。任意の XPath・SPARQL 文、実行エンジンの設定、グラフの推論規則・同一性の統合・複数グラフは評価対象外。

３本の XPath 式は .NET の XML 実装でも実行し、結果の値の列と順序が模型と一致することを確認した。SPARQL 部分は W3C の基本グラフパターンの規則と固定三つ組の照合テストで確認した。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [W3C XPath 3.1](https://www.w3.org/TR/xpath-31/)
- [W3C SPARQL 1.1](https://www.w3.org/TR/sparql11-query/)
