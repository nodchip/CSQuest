# 文庫の「三色の帯を決められた広さで照合する」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字93頁の AL-Models 1c と 2c に対応する。森の文庫の「文庫と橋を手入れする」から開く。学習用の三色の帯と規則は依頼697・698の実装を共用する。

| 場面 | 操作と解説 |
| --- | --- |
| 帯に印を付ける | a、b、c の順で色がまとまるか確認する。各色の未処理の印を一つずつ X、Y、Z に変え、左に戻る。aabbcc は６マスだけで照合できる。aabbc は c が不足し、abcabc は色の順が異なる。 |
| 文法を使う | S → aSBC、S → aBC、CB → BC の順で aaBBCC にする。左隣の印と一緒に書き換える規則で aabbcc にする。順を間違えると、指定された位置に規則の左側が現れない。 |
| 二つの結果を比べる | 正の n の aⁿbⁿcⁿ を機械も文法も扱う。帯の機械は空の列を受理する。既存の文法で空の列も作るなら、右辺に現れない新しい開始記号を置いて、S と ε への規則を追加する。 |
| 探索の終わり | 長さを減らさない文法では、目標より長い途中列を調べる必要がない。帯の機械では、状態とヘッドの位置と帯の内容を記録し、再訪した組の探索を省ける。 |

帯の機械は、処理を一周するごとに三色を一つずつ書き換える。不足や余りを検出し、それ以外では有限回で全部を処理する。使えるマスは入力の長さに応じて増える。文法では、S を使うたびに a と材料 B・C を同じ数だけ増やし、並べ替えをして小文字へ変える。B を小文字にするには a または b が直前にあり、C を小文字にするには b または c が直前にある必要がある。このため、材料をすべて小文字にできた列では a、b、c が順にまとまる。任意の正の n で、材料をすべて増やしてから並べ替え、小文字にすれば語を生成できる。

ここで使うのは長さを減らさない１型文法の形。たとえば CB → BC は隣接する二文字を一緒に変える。単一の非終端記号だけを書き換えて前後を保つ、狭義の文脈依存規則の形にも等価な文法がある。一般の対応では非決定性の線形拘束オートマトンを使う。分岐がある機械でも、有限の構成のグラフに対して受理への到達を調べると判定できる。到達可能性を調べる外側の手順は、機械と同じ量の作業領域で動くとは限らない。[Brown の計算モデル講義資料](https://cs.brown.edu/courses/csci1810/fall-2024/resources/ch2_readings/automata_theory_and_formal_languages.pdf)

評価は固定の帯と規則札で行う。機械から文法への一般の変換、非決定性の機械の自由な構成、任意の文法の記述、自由な証明は評価外とした。演習で使う探索の実装は、位置を選ぶ既存の演習と同じく12文字を上限とする。

`tests/archive-bounded-scroll.test.js` で長さ６以下の全入力を別の判定式と照合し、長い補助例、順序の全候補、途中保存を検査した。`scripts/archive-bounded-scroll.playwright.js` で Edge の213・390・1,200 pxで、試行、間違った順の保存・再開、達成と結末絵を確認した。新規開始からの確認には `scripts/story-climax-journey.playwright.js` を使う。

### Modern Web Guidance

試行結果を追加したとき、結果見出しへフォーカスを移す。試行ボタンをキーボードから操作して確認した。

結末絵は内蔵の画像生成で作り、`data/art/result-archive-bounded-scroll.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original wide 16:9 richly textured watercolor anime fantasy CSQuest quest ending. Reference image is for likeness of Aoi and the small blonde feather-hatted adventurer and painting style. Create a new scene at early morning. A guarded forest archive drawbridge opens as Aoi hands the young adventurer a narrow wooden strip with exactly six inset rectangular tiles paired by three colors, two brick red tiles, two lapis blue tiles, two moss green tiles. Close side view of the strip on a carved counter, hands reaching towards it, open drawbridge and dew-covered plants just beyond. Each color has a subtle distinct motif. No writing of any kind, no numerals, no logos or UI. Illustrative hand-painted finish and atmospheric warm morning light.

</details>
