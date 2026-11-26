# 文庫の「受け取る巻物のない門を比べる」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字93〜95頁の AL-Models トピック10と学習成果8・14・16・17に対応する。森の文庫の「文庫と橋を手入れする」から開く。

| 場面 | 操作と解説 |
| --- | --- |
| 新しい門 | 0 以外は拒否する。0 なら元の機械を固定の入力で模倣し、停止したときに受理する。５手で停止する例は、２手で打ち切ると誤って拒否する。 |
| 答えの関係 | 元の機械の停止を待たず、新しい門の手順を書ける。元が停止するなら受理集合は {0}、停止しないなら ∅。仮定した空言語判定器の答えを反転して元の停止を判定できてしまう。 |
| 等価性 | 常に拒否する門と受理集合を比較し、等しければ元の受理集合は空だと分かる。常に受理する門を相手にすると、今回の空の例と {0} の例を区別できない。 |
| 代表例 | 停止と受理は拒否して止まる機械で答えが違う。停止のときに受理する機械を構成すれば、停止を受理に変換できる。空言語と等価性も調べる。有限オートマトンの等価性は、状態の組の有限探索で判定できる。 |
| Rice の定理 | 「0 を受理する」と「受理集合が空」は、どちらも例によって異なる性質で、∅ と {0} で答えが逆になる。状態数のように、同じ集合を受理する手順の書き方で変わる性質には、この定理は適用されない。 |

写像帰着である停止問題から空言語問題の補集合への変換は、元の機械と入力の記述だけで門を作り、元の問いの答えと非空の答えを一致させる。空言語判定器を仮定すると、返った答えを反転するだけで非空を判定できる。空言語問題から等価性への写像帰着では、元の機械と何も受理しない機械の組を作る。等価性の答えは、空言語問題の答えと一致する。[Illinois の帰着と Rice の定理](https://courses.grainger.illinois.edu/cs373/fa2010/lectures/notes17.pdf)

Rice の定理では、受理集合の性質がすべての認識可能な言語で同じ答えなら、その答えを返せる。そうでなければ、空集合での答えと異なる認識可能な言語を一つ固定できる。停止を調べたい元の機械と入力から作る新しい機械は、まず元を模倣する。元が止まらなければ新しい機械は何も受理しない。止まれば、固定していた言語の認識器を新しい入力に対して動かす。この性質を常に判定できれば、空集合での答えと比べて元の停止を判定できる。[Washington の Rice の定理](https://courses.cs.washington.edu/courses/cse431/22wi/Rice.pdf)

用意した機械・入力・構成札を操作する代替評価とした。表示する受理集合の ∅ は、指定された例で元の機械が反復し続けるという条件に基づく。有限時間の未受理から一般の空言語を判定する操作は評価外。任意の機械の符号化や自由な帰着・証明、計算履歴による別の証明方法も評価外とした。

`tests/archive-reductions.test.js` で０以外の拒否、打ち切りと遅い停止の差、比較先による結果の差、正答、途中記録を検査した。`scripts/archive-reductions.playwright.js` で Edge の213・390・1,200 pxで、試行、誤答、途中保存・再開、達成と結末絵を確認した。新規開始からの確認には `scripts/story-climax-journey.playwright.js` を使う。

### Modern Web Guidance

試行結果を追加したとき、結果見出しへフォーカスを移す。試行ボタンをキーボードから操作して確認した。

結末絵は内蔵の画像生成で作り、`data/art/result-archive-reductions.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original landscape 16:9 richly textured watercolor anime fantasy quest ending for CSQuest. Reference for appearance of librarian Aoi in ochre and blonde feather-hatted traveler, and illustrative style only. Fresh scene in a miniature bridge inspection gallery. Aoi and the traveler compare two distinct elaborate green bronze letterboxes under a cedar arcade. The near left box is empty with open compartment, the box on the right contains just one visible small gold-edged parchment seal behind a window. A delicate clockwork case with a very small motion gear connects to the right box. The characters are showing the different contents after finishing their investigation, expressive and relaxed. New aisle composition, cool morning blue and deep moss, faint gold. No written words, numbers, labels, branding, diagrams, or interface.

</details>
