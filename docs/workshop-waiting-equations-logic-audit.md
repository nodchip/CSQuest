# 関数の等式と論理型の探索の対応

CS2023 の FPL-Logic を扱う。工房で同じ等式の例を使い、関数型と論理型を組み合わせる処理を原典に対応づける。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 等式と探索 | 種 Dry と Wet の二つの規則で灯りの数を得る。未知の引数を規則に合わせ、目的の0・1・2で枝の有無を確かめる | [依頼の検証](workshop-waiting-equations-audit.md) |
| 待機と意味的単一化 | 値が来る前は待つ。異なる形の式を値へ評価して一致と不一致を比べる | [既存の判定](../tests/workshop-waiting-equations.test.js) |

二つの構成子と固定の等式。一般の論理関数型言語の実装、自由な規則記述、停止性や任意の探索戦略の証明は直接評価しない。Edge で誤答、途中再開、達成と結末を確認した。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Curry Tutorial Variables](https://www.curry-lang.org/docs/tutorial/html/curry-tutorial.Ch3.S14.html)
