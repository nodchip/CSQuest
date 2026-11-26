# 文庫の「二種類の入れ子を山札で確かめる」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字93〜94頁の AL-Models 1b と 2b に対応する。森の文庫の「文庫と橋を手入れする」から開く。学習成果15のうち、文脈自由文法からプッシュダウンオートマトンへの変換を固定の例で扱う。

| 場面 | 操作と解説 |
| --- | --- |
| 山札 | 開き括弧を積み、対応する閉じ括弧で一番上から取り出す。山札の途中から取る誤った規則は、交差した ([)] も通す。空の入力は受理し、閉じ括弧の不足や余りは拒否する。 |
| 文法 | S を丸括弧の組、角括弧の組、空のいずれかに置き換える。組を作る規則の最初の S は括弧の中、後ろの S は次の組に当たる。交差する規則を選ぶと ([)] も通る。 |
| 山札で展開する文法 | 最初の S を規則の右辺に置き換える。右辺は左端から読めるよう逆順に積む。入力の次の文字と山札の終端記号が一致すれば双方を進める。空規則では S を取り除き、入力と山札がともに空なら受理する。 |
| 深さ | (([])) の山札は３枚まで増える。深さを２枚に制限すると、正しい巻物を３文字目で拒否する。 |

各規則は、正しい並びの前後に対応する括弧を置くか、正しい並び同士をつなぐ。逆に、空でない正しい並びは、最初の開き括弧に対応する閉じ括弧で区切ると、その内側と後ろに分解できる。この分解を繰り返すと空までたどれる。これが、文法と山札による直接の検査が同じ並びを扱える理由になる。

文法から作る機械は、S を展開する際に候補の規則ごとに分かれ、入力を使い切って山札が空になる経路が一つあれば受理する。括弧の種類を山札に記録する直接の検査では、入力の一文字と山札の一番上から操作が決まる。演習では両方を試し、任意の文法や機械の自由な設計、機械から文法への一般の変換、自由な証明、性能の実測は評価外とする。[MIT OpenCourseWare のプッシュダウンオートマトンと文脈自由文法](https://ocw.mit.edu/courses/18-404j-theory-of-computation-fall-2020/resources/pushdown-automata-cfg-2194-pda/)

`tests/archive-nested-work.test.js` は、長さ７以下のすべての括弧列について、山札による検査と文法の判定が、隣り合う対応括弧を消す方法と一致することを確認する。誤った規則、深さ制限、全選択の正答判定、保存中の選択も検査する。`scripts/archive-nested-work.playwright.js` で、Edge の213・390・1,200 pxで誤答、途中保存・再開、達成表示と結末絵を確認した。新規開始からの確認には `scripts/story-climax-journey.playwright.js` を使う。

### Modern Web Guidance

試行結果を追加したとき、結果見出しへフォーカスを移す。試行ボタンをキーボードから操作して確認した。

結末絵は内蔵の画像生成で作り、`data/art/result-archive-nested-work.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original wide 16:9 hand-painted watercolor anime fantasy storybook ending. Supplied painting is only a character and art style reference for Aoi the librarian and the small adventurer. In an archive alcove they finish nesting two pairs of differently colored wooden arch-shaped tokens, one smaller arch fitting correctly within a larger arch, then stack remaining tokens beside an open notebook. Aoi smiles toward the child from the opposite side of a low desk. Focus on the warm windowsill and nested red and blue arches, amber lamp light and mossy stone. Distinct setting and framing from reference. No written words, letters, numbers, diagrams, watermark, branding or interface.

</details>
