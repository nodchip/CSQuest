# 文庫の「鏡の予言が外れる理由を説明する」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字93〜94頁の AL-Models トピック4・9aと学習成果7・13に対応する。森の文庫の「文庫と橋を手入れする」から開く。

| 場面 | 操作と解説 |
| --- | --- |
| 規則を番号にする | 遷移を５欄の列として表す。数 n は n 個の 1 と区切りの 0 にする。二進数として読んだときに先頭の 0 が消えないよう、列の最初に 1 を追加する。区切りをなくすと、1・11 と 11・1 から欄を復元できない。 |
| 逆の動きを組む | 番号 n から手順を識別し、その番号 n 自体を入力にも使う。鏡が停止と答えたら繰り返し、停止しないと答えたら止まる。 |
| 自身の番号を渡す | 作った機械 D の番号を d とする。D に d を渡すと、鏡が判定するのも (d,d) になる。どちらの予言でも D が反対に動き、万能で正しいという仮定に矛盾する。 |
| 個別の根拠を比べる | ２手だけでは実行中でも５手で停止する例と、決定性の機械が完全に同じ構成に戻る例を分けて調べる。画面に出た停止、反復の根拠、打ち切りを区別する。 |
| 文庫長へ伝える | 万能の判定器を作れるか、自分の番号を使う例でなぜ矛盾するか、現場で試した条件と未確認の条件をどう報告するかを、説明札で順に組み立てる。 |

符号化の例では一定の規約に従って遷移の欄を並べる。表の末尾が不完全なら元の表に戻せない。番号の復元の後、一般の手順の実行には状態・記号・移動・停止の番号について規約をそろえる必要がある。遷移を数に置き換えると、機械の記述を同じ機械への入力として渡せる。停止判定器は仮定に登場し、実際の試行では二つの仮の答えに対する逆の動きだけを調べる。万能の判定器の不可能性と、個別の構成や停止を調べられることは両立する。[Ohio State の符号化の講義資料](https://math.osu.edu/sites/default/files/Turing.pdf) [UC Davis の対角化と停止問題](https://web.cs.ucdavis.edu/~doty/ecs120slides/09b_DiagonalizationHalting-deck.html)

学習成果7では、責任者と同僚への説明を札で組む操作を代替評価とした。学習成果13では、番号への符号化、動きの反転、自己入力での両方の矛盾を順に評価する。任意の数式・証明の自由記述、自在な説明や口頭発表、実験機器の操作は評価外とした。

`tests/archive-halting-review.test.js` で遷移表の符号化と復元、誤った表、仮の両回答、打ち切りと停止、すべての回答候補、途中保存を検査した。`scripts/archive-halting-review.playwright.js` で Edge の213・390・1,200 pxで、試行、途中保存・再開、達成と結末絵を確認した。新規開始からの確認には `scripts/story-climax-journey.playwright.js` を使う。

### Modern Web Guidance

試行結果を追加したとき、結果見出しへフォーカスを移す。試行ボタンをキーボードから操作して確認した。

結末絵は内蔵の画像生成で作り、`data/art/result-archive-halting-review.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original landscape 16:9 watercolor anime fantasy quest ending for CSQuest. Reference is only for the feather-hatted blonde adventurer, Aoi's brunette bun and ochre cloak, and painterly look. New scene in a narrow archive council room at night. Aoi and the adventurer stand before a group of two attentive archive stewards and a clockwork maker. They show a small highly ornate round brass mirror reflecting the same little bird-shaped wind-up toy that sits before it, with the reflection turned around. Toy motion has ended on one side, and the mirror catches a bright spiral reflection of a candle on the other. A tiny rule token sits by the toy. Focus on shared understanding during a demonstration, not a frightening scene. Soft lamplight, deep blues and warm amber, natural faces. No letters, numbers, logos, diagrams or interface.

</details>
