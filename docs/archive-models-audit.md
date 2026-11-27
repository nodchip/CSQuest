# 文庫の「四つの門が扱える巻物を比べる」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字93〜94頁の AL-Models トピック3、学習成果1a・1b・5a・5bに対応する。 印字141頁の FPL-Syntax トピック6aにも対応する。森の文庫の「文庫と橋を手入れする」から開く。

| 場面 | 操作と解説 |
| --- | --- |
| 記憶の比較 | 有限オートマトンは入力を読み、有限個の状態を使う。プッシュダウンオートマトンは山札の先頭を操作する。線形拘束オートマトンは入力長に応じた帯を読み書きする。一般のチューリング機械にはその範囲の制限がない。 |
| 正規言語 | a だけを通す門では、aba を読むと A → A → D → D。空の列と aaa は通る。右線形文法は A → aA と A → ε で a を増やし、b は生成できない。 |
| 文脈自由言語 | aabb を読んだときの山札は、深さ０から２まで増え、０に戻る。aab では札が残る。文法は S → aSb と S → ε で、対応する a と b を外側に付ける。 |
| 文脈依存言語 | 帯の文字を X、Y、Z に変えながら進む。aabbcc はすべて書き換えられ、aabbc は途中で c が足りない。１型文法でも、前者を生成でき、後者は生成できない。 |
| 帰納的可算言語 | 手順と入力を組にして停止まで模倣する。一手で停止する組は受理する。一手の試行では動いていても二手で停止する組と、完全に同じ構成に戻る組を比べる。０型文法では補助記号を消して終端列を得られる例を操作する。 |
| 階層 | 有限状態、山札、入力長に制限された帯、一般の機械が扱う各言語の範囲を比べる。a だけの列はどの範囲にも属する。 |

aⁿbⁿ の a を読んだ後に同じ状態になる長さが、有限個の状態には必ずある。同じ数の b を続けると二つの長さを区別できない。aⁿbⁿcⁿ に文脈自由言語のポンピング補題を適用すると、長い三色列の中で繰り返す短い区間は三色すべてに届かず、三色が同数という条件を保てない。停止する機械と入力の符号の集合は模倣で認識できる。その集合の帰属が判定できると停止問題が解けるが、文脈依存言語の帰属は常に判定可能なので、その範囲を超える。[Wellesley の階層と機械の講義資料](https://cs.wellesley.edu/~cs235/fall05/lectures/tr34.pdf) [Brown の文脈依存言語の講義資料](https://cs.brown.edu/courses/csci1810/fall-2024/resources/ch2_readings/automata_theory_and_formal_languages.pdf)

停止例の実行器は二つのマスを使う教材用模型で、機械の手順の一般的な符号化は扱わない。０型文法の画面例は小さな巻物言語を生成する。停止する組に対する一般的な文法の存在は、チューリング認識と０型文法の等価性に基づく。固定入力で表や途中の記録を読み、理由を選ぶ操作を説明の代替評価とした。任意のオートマトンや文法の設計、自由な説明と証明は評価外とした。[巻物の０型文法の検証](archive-list-scrolls-audit.md)

`tests/archive-models.test.js` で、有限状態の全短入力、山札と帯の途中、受理・停止の例、全選択と保存中の選択を確認した。`scripts/archive-models.playwright.js` で Edge の213・390・1,200 pxで、試行、誤答、途中保存・再開、達成と結末絵を確認した。新規開始からの確認には `scripts/story-climax-journey.playwright.js` を使う。

### Modern Web Guidance

試行結果を追加したとき、結果見出しへフォーカスを移す。試行ボタンをキーボードから操作して確認した。

結末絵は内蔵の画像生成で作り、`data/art/result-archive-models.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original 16:9 rich watercolor anime fantasy concept art for a CSQuest ending. The image reference gives only the two characters and painted look: Aoi with brunette bun and ochre cloak, young blonde elfin traveler in a feather hat. Entirely different setting, composition and subject. Panoramic aisle in a vaulted historic forest archive exhibit, dramatic low angle, three stained-glass arches framing the fourth largest back arch. In the four alcoves are a small tiny dial gate with state tokens, a stack of colored wooden tiles, a finite strip of carved tiles, and a long winding ribbon disappearing through the final window. The traveler's small figure and Aoi stand side by side admiring the finished exhibition from center-left, Aoi holding a lantern. Glowing peach stained glass, blue slate, ivy and dust in shafts of light. No writing, numerals, diagrams, logos, or modern interface.

</details>
