# 文庫の「分かれる門の道を一つの表にまとめる」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字93頁の AL-Models 1a に対応する。冒険では森の文庫の「文庫と橋を手入れする」から開く。前の [正規表現の演習](archive-regex-work-audit.md) とともに、学習成果15の有限状態機械への変換を一部扱う。

| 場面 | 操作と解説 |
| --- | --- |
| 開始 | A から始め、入力なしの遷移も使うので、開始時の集合は {A, B}。状態を加えるだけで、印を読んだ場所は進めない。 |
| 遷移 | {A, B} から a を読むと {B, C}、b なら空集合。{B, C} では a なら同じ行、b なら {D}。各行と文字の組で、次の行は一つに決まる。 |
| 受理 | 最後の状態に D が含まれると受理する。ab と aab は通り、a と b と aba は通らない。aba は途中で受理状態に達しても、最後は空集合にいる。 |
| 二つの表 | 「１回以上 a、その後 b が１回」の条件を直接表にした DFA と、候補の集合から得た DFA を比較する。到達する４組はすべて受理が一致。{B, C} を誤って受理に変えた表では、最短の反例 a を見つけられる。 |

部分集合構成では、各入力の先頭部分を読んだときに NFA がいられる状態全体が、DFA の一つの状態になる。開始時に ε 遷移で広げ、文字を読み進めるたび、行ける状態を合わせて再び ε 遷移を調べる。この関係は文字を読むたびに保たれ、受理状態を含むかどうかも一致する。空集合も DFA の状態になり、どの文字でも空集合へ進む。もとの状態が n 個なら最大 2ⁿ 個の集合があり、この演習では到達する４集合を作る。[MIT の部分集合構成](https://people.csail.mit.edu/rrw/6.1400-2025/lec2-color.pdf)

二つの DFA の違いは、同じ入力を二つに読ませた状態の組で調べる。組を幅優先で探索し、先に現れた受理の不一致までの入力を記録する。到達できるすべての組で受理が一致するなら、任意の入力の終点も一致する。有限個の例での比較、変換の仕組み、等価性の判定方法を確認する。任意の機械の自由な設計、自由な証明、状態数が指数的に増える言語の構成、プッシュダウンオートマトンと文法の変換は直接評価しない。

`tests/archive-gate-states.test.js` はすべての長さ８以下の入力を、正規表現と二つの有限状態機械に通して照合する。到達不能な状態、空の反例、最短の反例、全選択と途中記録も検査する。`scripts/archive-gate-states.playwright.js` は Edge の213・390・1,200 pxで、誤答、キーボード、途中保存・再開、達成と結末絵を確認する。新規開始からの通し確認には `scripts/story-climax-journey.playwright.js` を使う。

結末絵は内蔵の画像生成で作り、`data/art/result-archive-gate-states.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original 16:9 watercolor anime fantasy quest ending for CSQuest. Use the image only as an appearance reference for Aoi in ochre cloak and teal sleeves, and painterly style. View inside an archive passage from near floor level, with two little pale-blue magical trails coming from distinct stone branching corridors and converging into one inlaid brass pathway. The converging path reaches an open warm-lit door. Aoi and a young traveler, shown in three-quarter profile halfway down the passage, carry the accepted red and blue tokens through the door. Old masonry, silver moon reflection, modest magical light, new cinematic composition. No text, numerals, diagram arrows, logos or UI.

</details>
