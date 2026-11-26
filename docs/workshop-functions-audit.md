# 給油の計算を関数にまとめる

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=231) 印字231頁の SDF-Fundamentals、CS Core トピック4と学習成果2に対応する。工房の初期依頼から、引数を受け取る関数を命令札で設計し、実行結果から誤りを見つける。

| 場面 | 操作と正答 |
| --- | --- |
| 呼び出し | 必要数と在庫数の仮引数に７と３を渡し、戻り値を受け取る。 |
| 関数の組み立て | 必要数から在庫数を引き、負の差を０にし、結果を返す。動かすと不足・余り・同数の３例で期待値と戻り値が表示される。 |
| ２つの棚 | 引数を変えて同じ関数を使う。入力（７、３）は４、（２、５）は０を返す。 |
| 結果のずれ | （５、２）で０が返る誤りについて、差を０に直す前の値と引数の対応を調べる。 |
| 変数の範囲 | 関数の局所変数に４を入れて返しても、同名の呼び出し元の変数は９のまま。 |
| 給油器の操作 | 残数照会と検査付きの取り出しを公開し、在庫を直接書き換えられないようにする。 |
| クラスと個体 | 同じクラスの２台の在庫は別々。３本の取り出しは、在庫５の個体では成功し在庫２の個体では失敗する。 |
| 実装の入れ替え | 内部の記録方法を変えても、名前、引数、戻り値、失敗時の動作を保てば既存の呼び出しが使える。 |

仮引数と戻り値やクラスの説明は [ECMAScript の関数とクラス](https://tc39.es/ecma262/multipage/ecmascript-language-functions-and-classes.html)を参照した。試行には用意した命令札と３入力を使う。任意のプログラム、クラスの定義、自由な説明や実際の開発環境でのデバッグは直接評価しない。

`tests/workshop-function-trial.test.js` は０〜８の２引数からなる81通り、差を取る順が逆の場合、早すぎる戻り、代入や戻りが欠けた場合の結果を確認する。`scripts/workshop-functions.playwright.js` は導入からの到達、誤った札の出力、試行の必須条件、キーボードでの選択とフォーカス、途中保存・再開、結末絵と達成表示を確認する。

結末絵はリラとノノの既存絵を、人物と画風の参照に使って生成した。

<details>
<summary>画像生成のプロンプト</summary>

Original 16:9 quest-ending illustration for the CSQuest fantasy adventure. Use the existing picture solely for the painted watercolor anime storybook style and shared characters: Lira, curly brown hair, white daisy hairpins, moss green tunic and cream apron, and little glowing golden leaf spirit Nono. New setting, a side courtyard of the workshop on a soft misty morning. Wide oblique view down a stone pathway with two separate brass-and-glass oil dispensers mounted on different workbenches. At the nearer bench, Lira tests a small hand lever while filling a brass lamp on a drip tray; Nono floats near the farther, visibly independent dispenser with its own closed reservoir and a few lamps. Show translucent golden oil, aged copper, blue-grey morning light, moss, and a recently finished workshop job. No readable text, numbers, writing, diagrams, interface, border, brand or watermark.

</details>
