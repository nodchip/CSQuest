# 見えなくなった型の札を復元する

CS2023 の FPL-Types を扱う。適用から等式を生成し、構成子の分解、置換、除去、衝突と出現検査を用いて型を求める過程を再生する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 制約の生成 | 関数型を引数から未知の結果型への矢印に合わせる。二つの成功と二つの失敗例 | Cornell Type Constraints、既存 applicationBuild |
| 単一化 | 同じ構成子を分解、変数を置換、同じ等式を除去、異なる基本型や循環を拒む | Cornell Solving Constraints、既存 unifyStep |
| 結果の型 | 得られた置換を未知の結果型へ適用し、基本型を確認 | Cornell Finishing Type Inference、Damas・Milner |

固定した小言語の適用と有限の型に限る。推論器を書くこと、let の一般化、型スキーム、再帰型の推論と型システムの健全性の証明は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cornell Type Constraints](https://courses.cs.cornell.edu/cs3110/2021sp/textbook/interp/constraints.html)
- [Cornell Solving Constraints](https://courses.cs.cornell.edu/cs3110/2021sp/textbook/interp/unification.html)
- [Cornell Finishing Type Inference](https://courses.cs.cornell.edu/cs3110/2021sp/textbook/interp/reconstruction.html)
- [Damas・Milner Principal Type-Schemes for Functional Programs](https://doi.org/10.1145/582153.582176)
