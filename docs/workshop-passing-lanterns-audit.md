# 精霊と黒板に残る数を調べる

CS2023 の FPL-Abstraction と FPL-Semantics を扱う。五つの引数渡しによる別名、書き戻し、遅延評価、例外を試し、別の単位へ値を渡す方法を整理する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 値を渡す仕組み | 直接書くか写すかを選び、写した数字を書き戻す順番を変える。渡した札だけを書き換える場合も試す | その場で実行する計算と札のモデル。C++ Working Draft の参照初期化と呼び出し |
| 評価の時点と呼び出しの終わり | 0回、2回使う場合で道具を動かす回数を比べる。作業を中断するか最後まで続けるかを選び、机の黒板を見る | 評価回数と書き戻しを条件ごとに計算するモデル |
| 単位をまたぐ情報 | 隣の工房の職人とリラの工房の職人が巻物を使い、数字が返るか、帳面が更新されるか、借りられるかを比べる | 公開する手順だけを渡すモデル。[副作用の検証](workshop-shared-lanterns-audit.md)、[モジュールの検証](workshop-module-boundaries-audit.md) |

値結果の書き戻し順と例外時の振る舞いは、この教材のモデルで定めている。各言語の引数のエイリアス制約や例外保証、新規コードを自由に作る能力は評価対象外。静的スコープや共有名は[副作用の依頼](workshop-shared-lanterns-audit.md)でも扱う。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ Working Draft Initialization of references](https://eel.is/c++draft/dcl.init.ref)
- [C++ Working Draft Function call](https://eel.is/c++draft/expr.call)
