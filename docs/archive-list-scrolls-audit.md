# 文庫の「受理された巻物を帳面に載せる」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字93頁の AL-Models 2d に対応する。森の文庫の「文庫と橋を手入れする」から開く。

| 場面 | 操作と解説 |
| --- | --- |
| 認識と判定 | a が二つ続くか末尾が b なら受理する。b と aa は両方の機械が受理する。ba と空の列で、認識器は止まらず、判定器は拒否して止まる。 |
| 候補を公平に調べる | 空の列から短い順、同じ長さなら a を先にする順で候補を出す。毎巡、新しい候補を一つ追加し、残っている候補を一手ずつ進める。一本ずつ最後まで待つ方法では、最初の空の列から進めない。 |
| 帳面から認識する | 帳面に印が載るたびに探している列と比べる。bb は５巡の時点で未掲載、10巡では掲載済み。aaaa は bbb より先に載る。掲載される順を使って打ち切ることはできない。 |
| ０型文法 | Q は調べる場所、H は受理後に右へ動く印、K は左へ戻る印。QbR を bHR に置き換えて末尾の b を受理する。HR → K、bK → Kb、LK → ε で補助記号を消す。 |

各候補は有限回目の巡に追加される。受理までの手数も有限なら、追加された後の各巡で一手ずつ進むので、いつか帳面に載る。逆に帳面に載らなければ、認識器は出力を待ち続けられる。この例の言語は、どちらの条件も有限回で調べられるので判定可能である。認識器が止まらない例は同じ言語に対しても作れる。[Illinois の列挙器の講義資料](https://courses.grainger.illinois.edu/cs475/sp2023/ALL-lectures/Lectures/Day10.pdf)

文法では、G で候補の a・b を作り終えると G を消す。Q が aa を見つけるか、末尾の b を読んだときだけ H に変えられる。H が右端に達すると K に変わり、右端の印を消す。K が左端に着くと残りの補助記号を消し、印だけが残る。長さを減らす規則も使う０型文法の例であり、一般に０型文法が生成する言語はチューリング機械が認識する言語と一致する。一般の機械や文法の構築と自由な証明は評価外とした。[Brown の計算モデル講義資料](https://cs.brown.edu/courses/csci1810/fall-2023/resources/ch2_readings/automata_theory_and_formal_languages.pdf)

`tests/archive-list-scrolls.test.js` で長さ６以下の全入力を別の判定式と照合した。例の文法には、決して消えない a・b を目標の先頭から増やす規則しかないため、補助記号が残る候補の探索を目標の長さで絞れる。正答判定、列挙の順序、途中保存も検査した。`scripts/archive-list-scrolls.playwright.js` で Edge の213・390・1,200 pxで、試行、途中保存・再開、達成と結末絵を確認した。新規開始からの確認には `scripts/story-climax-journey.playwright.js` を使う。

### Modern Web Guidance

試行結果を追加したとき、結果見出しへフォーカスを移す。試行ボタンをキーボードから操作して確認した。

結末絵は内蔵の画像生成で作り、`data/art/result-archive-list-scrolls.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original wide 16:9 richly textured watercolor anime fantasy illustration for CSQuest. Reference image is only for the blonde feather-hatted adventurer, brunette librarian Aoi in an ochre cloak, and painted style. Use a fresh atmospheric bird's-eye composition in the middle of the forest archive. Several old parchment scrolls lie open around a large circular oak workbench, each weighed down by different enchanted copper lanterns as they are examined in turn. The lantern over one scroll only flickers faintly, others glow with bright gold rings. Aoi and the young adventurer place the completed scrolls into an illuminated open catalogue tray, contented expressions. Moss-green floor tiles, shaded midnight-blue shelves, contrasting amber lantern pools. No legible markings, text, numbers, diagrams, logos or interface.

</details>
