# 文庫の「巻物を縮めて門の限界を調べる」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字93〜94頁の AL-Models 8a・8b と学習成果12に対応する。森の文庫の「文庫と橋を手入れする」から開く。

| 場面 | 操作と解説 |
| --- | --- |
| 分割を選ぶ順 | 相手が補題の p を示す。その p に合わせてこちらが語を選ぶ。相手が制約を満たす分割を選んだあと、こちらが繰り返し回数を選ぶ。 |
| 有限状態 | aᵖbᵖ の最初の p 文字にある空でない y を０回にする。a だけが減り、b は p 個のまま。p=3 の６分割を動かして確かめる。 |
| 山札 | aᵖbᵖcᵖ の中で vxy の長さは p 以下、v と y は合わせて空でない。vxy が三色すべてに届くには p+2 文字以上必要。少なくとも一色は残ったまま、別の色が減る。p=3 の121分割を試す。 |
| ほかの分割 | aabb の a だけを繰り返すと同数が崩れる。境目の a と b を一つずつ繰り返す分割なら、どの回数でも同数。 |
| 補題の逆 | 三色が順にまとまり、a がちょうど１個のときだけ b・c が同数である言語を調べる。この言語は正規言語の補題の条件を満たす。b の個数が異なる接頭辞を、片方にだけ合う数の c を付けて区別できるので正規ではない。 |

有限状態の場合は先頭 p 文字の途中で同じ状態に戻る区間を繰り返せる。文脈自由の場合は、十分長い導出木の枝で繰り返し現れる非終端記号が、二か所を同時に増減できる理由になる。補題は一つの語に対して制約を満たす分割の存在を主張する。反証には相手が選べるすべての分割を退ける必要がある。演習では任意の p で成り立つ理由を札で選ぶ。有限個の分割を動かす表示は具体例とし、自由な証明は評価外とした。[Columbia の文脈自由言語のポンピング補題](https://www.cs.columbia.edu/~aho/cs3261/Lectures/L10-PL_for_CFLs.html) [Virginia Tech の正規言語のポンピング補題](https://opendsa-server.cs.vt.edu/ODSA/Books/FLAnotes/html/NonRegular.html)

逆の例には p=2 を使える。a が１個なら先頭の a を増減し、２個なら aa を増減する。３個以上なら最初の a だけを外しても２個以上残る。a が０個なら先頭の b または c を増減してもそのまま。既存の体験では、ab を繰り返して a と b が交互になるときも、個数の条件だけで通していた。色の順番も検査するよう修正した。

`tests/archive-pumping.test.js` と既存の二つの補題のテストで、許された分割の列挙、対照例、順序を崩す誤答、全選択、順番を含む途中記録を検査した。`scripts/archive-pumping.playwright.js` で Edge の213・390・1,200 pxで、試行、途中保存・再開、達成と結末絵を確認した。新規開始からの確認には `scripts/story-climax-journey.playwright.js` を使う。

### Modern Web Guidance

試行結果を追加したとき、結果見出しへフォーカスを移す。試行ボタンをキーボードから操作して確認した。

結末絵は内蔵の画像生成で作り、`data/art/result-archive-pumping.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original 16:9 richly textured watercolor anime fantasy quest ending for CSQuest. Character and painterly style reference only: Aoi the brunette librarian in ochre and the small blonde traveler with a feathered hat. Completely new close scene in an evening archive bindery. Across a workbench lie several short strings of smooth craft beads used as counterexamples, one row three color runs of equal lengths and another shorter row with a visibly missing red bead. Aoi and the traveler hang the uneven bead string from a copper peg beside a balance scale and smile at their solved experiment. Single low warm lantern, dusky slate and greens, diagonally framed, tender children’s illustrated book texture. No text, labels, diagrams, digits, logos or UI.

</details>
