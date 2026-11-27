# 精霊へ渡した箱がどう戻るか確かめる

CS2023 の FPL-Abstraction と FPL-Semantics を扱う。五つの引数渡しによる別名、書き戻し、遅延評価、例外を試し、別の単位へ値を渡す方法を整理する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 値を渡す仕組み | 同じ値、同じ場所、局所の値と書き戻しを比較。参照を値でコピーする場合も扱う | C++ Working Draft、Clangによる3つの固定例 |
| 評価の時点と呼び出しの終わり | 0回、2回読む場合の評価と共有。例外後の外側の箱も比較 | 工房の計算共有の依頼、固定の例外と書き戻しの規則 |
| 単位をまたぐ情報 | 局所・非局所・大域の区別と、公開関数の import を引数・戻り値と比較 | [副作用の検証](workshop-shared-lanterns-audit.md)、[モジュールの検証](workshop-module-boundaries-audit.md) |

固定の擬似言語で五つの方式を比較する。値結果の書き戻し順と例外時の振る舞いは教材で定めた方式。各言語の引数のエイリアス制約や例外保証、新規コードを自由に作る能力は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ Working Draft Initialization of references](https://eel.is/c++draft/dcl.init.ref)
- [C++ Working Draft Function call](https://eel.is/c++draft/expr.call)
