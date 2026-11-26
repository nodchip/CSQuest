# 文庫の「鏡合わせの門から文法を作る」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字94頁の AL-Models 学習成果15に対応する。森の文庫の「文庫と橋を手入れする」から開く。

| 場面 | 操作と解説 |
| --- | --- |
| 開始変数 | P/R は、P から R に移る間に、元の山札に触れず、追加した札をすべて取り除くような印の列を生成する。P/P だと何も読まずに通れてしまう。 |
| 山札の増減を組にする | P で a に札 X を積み、R で a に対応して X を取る。この対は P/R → a P/R a になる。b も同様。違う札を組にする規則は a#b を通してしまう。 |
| 途中の状態でつなぐ | # は P→M で札 Z を積んだあと、印を読まずに Z を取って R へ進む。R から c を読み、札 C を積んですぐ取ると R に戻る。P/R と R/R を続けて #c を生成する。 |
| 比較 | ab#ba の状態と山札の変化を追い、文法とも照合する。ab#ab と ## は拒否し、a#ca と #cc は受理する。 |

この機械の遷移は札を一枚積むか取り出す。規則は、同じ状態に留まって何もしない ε、途中の状態でつなぐ連結、同じ札を積む動きと取り出す動きを外側に置く組の３種類。追加した最初の札を取り出した時点で分けると、その間は外側を組にでき、残りの動きは連結できる。逆に各規則は、山札を元に戻すそのような道に対応する。文法での照合は、各規則で表せる部分列を表に加え、新しい結果がなくなるまで繰り返す。[CMU の PDA から CFG への変換の講義](https://www.andrew.cmu.edu/user/ko/pdfs/lecture-10.pdf)

学習成果15の代替評価は５依頼で構成する。

- 正規表現の札から、ε 遷移と分かれ道を持つ有限オートマトンを動かす。[正規表現の検証](archive-regex-work-audit.md)
- 非決定性有限オートマトンを部分集合構成で決定性に変える。決定性の表は、各状態と文字の組から行ける状態が一つだけの非決定性の表として読める。[部分集合構成の検証](archive-gate-states-audit.md)
- 決定性有限オートマトンを状態除去で正規表現にする。状態除去の各操作は、ε 遷移や複数の出先を持つ有限オートマトンにも適用できる。[状態除去の検証](archive-state-elimination-audit.md)
- 括弧を組み立てる文脈自由文法を、右辺の展開と終端の照合を行う山札の機械に変える。[文法から機械への検証](archive-nested-work-audit.md)
- 対応する札の積み下ろしと、状態がそろう道の連結から、山札を持つ機械を文脈自由文法にする。

評価は用意した入力と規則札を使う。任意の PDA を空の山札から始める形に正規化する操作、任意の機械や式の自由な構築、自由な証明、処理速度の実測は評価外とした。

`tests/archive-mirror-rules.test.js` で長さ５以下の全入力と長い補助例について、山札の機械、変換で得た文法、区切りの右から c を除いて逆順を比べる方法を照合した。誤った規則、全選択、保存中の選択も検査した。`scripts/archive-mirror-rules.playwright.js` で Edge の213・390・1,200 pxで、試行、途中保存・再開、達成と結末絵を確認した。新規開始からの確認には `scripts/story-climax-journey.playwright.js` を使う。

### Modern Web Guidance

試行結果を追加したとき、結果見出しへフォーカスを移す。試行ボタンをキーボードから操作して確認した。

結末絵は内蔵の画像生成で作り、`data/art/result-archive-mirror-rules.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original landscape 16:9 textured watercolor anime fantasy illustration for CSQuest. Use supplied art as visual character and painting reference only, preserving blonde young adventurer's feathered mushroom-like hat and Aoi's brunette bun and ochre cloak. Entirely new composition. In the clearing outside the forest archive, Aoi and the adventurer stand on opposite sides of a low crystalline basin at blue hour, each holding the end of a long folded concertina strip of parchment. On either side of one white paper fold in the center the parchment is decorated with mirror-order alternating red and cobalt flower seals, no writing. Their newly made folded record is reflected in the dark shallow water. Violet fireflies, glow from a nearby archive window, fresh perspective at eye level, serene achievement. No numerals, written words, logos, interface or watermark.

</details>
