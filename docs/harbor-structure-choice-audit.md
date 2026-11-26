# 港の受付に合う札入れを選ぶ

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=232) 印字231〜232頁の SDF-Fundamentals トピック6・学習成果3と、SDF-Data-Structures トピック1〜3・学習成果2〜3に対応する。風の港町の依頼一覧から入る。

| 場面 | 操作と判断 |
| --- | --- |
| 到着順と取り消し | 待ち行列は先に届いた札を、スタックは最後に積んだ札を取る。 |
| 列とレコード | 位置を指定して置換・削除した列を追う。１件の荷物はレコードの項目で読む。 |
| 辞書と集合 | 同じ鍵の値を置き換え、鍵を削除する。集合では再挿入が重複せず、削除した要素は所属しない。 |
| 受付を組み立てる | 到着札、荷物情報、処理済み番号に、それぞれ待ち行列、辞書、集合を割り当てる。Ａ・Ｂ・Ａ・Ｃを試し、Ａ・Ｂ・Ｃの順に一度ずつ処理する。 |
| 操作数を比べる | 列を読む比較と、準備済みの辞書を引く操作をそれぞれ数える。模型の同じ順で、列は６回・辞書は３回。長い台帳では、検索の繰り返しに対して索引の準備・維持と記憶領域が見合うかも考える。 |

[ECMAScript のキー付きコレクション](https://tc39.es/ecma262/multipage/keyed-collections.html)も参照した。辞書の１回は鍵を用いた抽象操作の回数で、内部比較や実行時間の保証とは区別する。構造を組み合わせて固定の受付処理を試すことを学習成果3の代替評価とした。実言語でプログラムを記述する能力、任意の負荷での性能、自由な説明は直接評価しない。

`tests/harbor-structure-trial.test.js` はスタックを選んだ場合、列で検索する場合、同じ札を重ねて受け付ける場合、正しい受付順、選択途中の保存を確認する。`scripts/harbor-structure-choice.playwright.js` はローカル Edge の幅213・390・1200 pxで依頼一覧、選択と試行、途中保存・再開、結末絵と達成を確認する。新規開始からの通し確認には `scripts/story-climax-journey.playwright.js` を使う。

結末絵は港の既存絵を、人物と画風の参照に使って生成した。

<details>
<summary>画像生成のプロンプト</summary>

Original wide 16:9 quest ending for the CSQuest fantasy game. Existing image as character and hand-painted watercolor-anime storybook style reference only. A fresh slightly elevated view of Ren, the young dark-haired messenger in an ochre cloak and a blue tunic, in a windy morning harbor dispatch office. He stamps a completed cargo ticket onto a neat collection of uniquely colored finished tickets, while two helpers accept sealed parcels in the order they arrived. A shallow inbox of pending tickets, a separate pile of returned tickets, and a small keyed wall cabinet make the operations tangible. Weathered wood, slate blue sea, copper daylight, bright cloth accents and clean readable composition. No legible text or numbers, brand, border, interface or watermark.

</details>
