# 入れ子の箱に合う数え方を選ぶ

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=231) 印字231頁の SDF-Fundamentals、CS Core トピック8と学習成果8に対応する。既存の[工房の再帰教材](endgame-recursion-audit.md)が扱う呼び出しと戻りを、問題に合う方法の選択に結び付ける。

| 場面 | 何を判断するか |
| --- | --- |
| 入れ子の箱 | 子へ同じ関数を適用し、札は１、空箱は０の基底条件で止まる。 |
| 子の結果の集計 | 親が直接持つ札１枚、子箱の２枚、空箱の０枚を加えて３を返す。 |
| 一列の呼び出し | 列 [3, 2] から [2]、次に空へ進み、戻り値０、２、５を順に受け取る。 |
| 再帰が止まらない例 | 空の基底条件だけでは、同じ非空の入力を呼び直す誤りを防げない。 |
| 長い一列 | 各呼び出しに計算を残す方法と、位置と合計を更新する繰り返しを比べる。 |
| 参照の輪 | 場所を一度だけ処理する課題では、調べ始めた場所を記録して再訪を止める。 |
| 深い箱 | 呼び出しの深さに制限があるなら、未調査の箱を明示的な作業リストに保存する。 |

直線的な再帰と反復、枝分かれする再帰については [SICP §1.2.1](https://sicp.sourceacademy.org/chapters/1.2.1.html) と [§1.2.2](https://sicp.sourceacademy.org/chapters/1.2.2.html) を参照した。自由な説明や任意の再帰関数の実装、一般の停止性の証明と実測は直接評価しない。学習成果9の再帰関数の開発は、後半の「止まらない手順を直す」で扱う。[検証記録](endgame-recursion-audit.md)

`tests/endgame-recursion.test.js` は選択肢と順序の正答・誤答、途中保存に加え、既存の模型で呼び出し、戻り、空箱、停止しない条件を検証する。`scripts/workshop-recursion-choice.playwright.js` はローカル Edge の幅213・390・1200 pxで初回の導入からの到達、誤答、キーボード操作、選択途中の保存・再開、結末絵、達成表示を確認する。

結末絵はリラとノノの既存絵を、人物と画風の参照に使って生成した。

<details>
<summary>画像生成のプロンプト</summary>

Original wide 16:9 ending illustration for CSQuest, textured hand-painted watercolor fantasy anime storybook. Existing image as character and painting reference only: Lira in moss-green tunic and cream apron, curly brown hair with white daisies, and Nono the little golden leaf spirit. New scene inside a quiet attic archive at blue hour. Three different-sized open cedar boxes nest one within another, with an empty shallow inner box and colorful wax-sealed delivery slips laid beside it. Lira holds the smallest box up to catch the warm light while Nono hovers near an adjacent straight row of sorted slips. Three-quarter composition with dark wooden rafters, lively hand gestures, a blue circular window behind them, ample warm and cool contrast. No legible writing, numerals, interface, framing, branding or watermark.

</details>
