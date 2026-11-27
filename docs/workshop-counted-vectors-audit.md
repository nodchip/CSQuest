# 長さを守る石の箱を作る

CS2023 の FPL-Types を扱う。入力値に依存する関数の結果型、長さを添える依存対、連結の結果型、範囲内だけを表す位置の型を試す。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 依存関数と全称 | 指定した0・2・3で結果が列(0)・列(2)・列(3) | Theorem Proving in Lean 4、既存 vectorReplicate |
| 依存対と存在 | 数と列を組にし、正しい数で開ける。長さの違う添え札を拒む | Lean の Σ 型。ゲームは構成的解釈のデータの模型 |
| 結果型と境界 | 空を含む連結では長さを加え、範囲外の位置を拒否 | 既存 vectorAppend、vectorIndex、Lean の Vector と Fin |

ゲームの位置は1始まり。固定個数を実行時に照合し、実言語で型レベルに同じ制約を置く方法を概念として体験する。Lean の Sigma と Prop の存在が同じ型であるとは扱わず、一般の依存型、証明、言語実装、コードや式の自由記述は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Theorem Proving in Lean 4 Dependent Type Theory](https://lean-lang.org/theorem_proving_in_lean4/Dependent-Type-Theory/)
- [Lean Foundational Types](https://lean-lang.org/doc/api/foundational_types.html)
