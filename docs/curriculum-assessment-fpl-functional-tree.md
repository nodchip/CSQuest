# FPL-Functional：構造化データと木の集約の教材評価

2026-11-06 に [CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) の CS Core トピック３・３a と依頼773を照合した。両方の判定は「部分」。

空の枝の答えは０、節では左右の枝の結果と節の値を組み合わせる。空の木、固定された３節の木の値の合計と節の数を、それぞれ枝から根へ集める。節の値を使う合計と、節ごとに１を加える個数の２種類を比較し、元の木は変えない。[Cornell の木の fold の説明](https://courses.cs.cornell.edu/cs3110/2021sp/textbook/hop/fold_trees.html)にある空と節を分ける構造と対応する。

`tests/tree-fold.test.js` の３テストは空の木と２集約、各80通りの依存関係を満たす処理順、不正な順序と答え、復元を検査する。公開版390px幅で３つの集約と振り返りを操作し達成を確認した。

木・値・集約は固定され、任意の木や利用者が定義した関数、一般のデータ型、実言語での開発や自由な説明は評価しない。この固定例だけで学習成果全体を達成したとはいえない。

## 2026-11-27 の再検証

現行の「入れ子の箱に合う数え方を選ぶ」では、札１枚、空の箱０枚、子を持つ箱を分け、子へ同じ数え方を適用して親の答えを求める。CS Core トピック3.aは、この範囲をゲーム内で検証済みとした。親項目３は集計対象の子項目と重複するため別に数えない。

`tests/endgame-recursion.test.js` とローカルの Edge（幅213・390・1200px）の `scripts/workshop-recursion-choice.playwright.js` で、空箱を含む構造と答え、誤答、途中の保存と再開を確認した。任意のプログラムを書く能力と自由な説明は評価外。[現行の依頼の記録](workshop-recursion-choice-audit.md)

画面の確認に用いたコードは[評価時点の画面実装](https://github.com/nodchip/CSQuest/blob/4970cfa94641dcb4d311a3c2b54a21c7477e7763/src/app.js)に記録している。
