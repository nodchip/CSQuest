# 一つの伝令路をみんなで使う

送る人やくじの数を変え、一人だけ当たる組を全列挙する。返事がなければ札を手元に残す。固定の順と空いた刻を譲る案を、偏った荷で試す。

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=200) 印字200頁、NC-SingleHop の KA Core トピック3と学習成果2に対応する。物語の結末後、空の中継塔の「宛先と送り方を確かめる」から開く。

| 場面 | 操作で確かめること |
| --- | --- |
| 枠の観測 | 送信が０台なら空き、１台なら成功、２台以上なら衝突して失敗する。 |
| ALOHA の動作 | 送信を決めた枠で送り、確認を待ち、確認がなければ知らせを残して次の枠で改めて送信を決める。 |
| ２台の確率 | 各台の送信確率が1/2なら、４通りのうち片方だけが送る２通りが成功。 |
| ４台の確率 | 常に送信待ちがあると仮定。１台だけが送る確率は端末数を n、個々の送信確率を p として n×p×(1−p)^(n−1)。４台の場合は p=1/2 で1/4、p=1/4 で27/64。 |
| 固定時分割・全台が送信 | １台ずつに１枠を割り当てると、４枠で４通届く。 |
| 固定時分割・１台だけ送信 | １台の持ち枠だけが使われる。空いた３枠を使うには再割り当てが要る。 |
| 方式の選定条件 | 枠の同期、端末ごとの負荷、割り当てを調整できるかを検討する。 |

全台の枠は同期し、１通は１枠に収まる。衝突以外の誤りを省き、成功確認は次の枠までに別の仕組みで伝わるとする。ALOHA の選択は端末間・時間枠間で独立で、確率を比較する場面では毎枠の待ち端末数を固定する。TDMA の割り当ては固定で空き枠を譲らない。 [MIT の媒体アクセス講義](https://ocw.mit.edu/courses/6-02-introduction-to-eecs-ii-digital-communication-systems-fall-2012/a352bb61a321060b1a821e145f394196_MIT6_02F12_lec18.pdf)

学習成果2の自由な説明に代えて、送信と再試行の処理を並べ、端末数・確率・割り当て方式ごとに何が起きるかを選ぶ。乱数の生成・検定、実機の同期、可変の待ち行列、アクセス方式の実装は未評価。

`tests/new-entrances.test.js` で７場面の判定、成功率、保存形式を確認し、`tests/tower-gate-quest-groups.test.js` で開放を確認した。`scripts/story-climax-journey.playwright.js` で新規開始から結末を経て依頼を達成した。`scripts/endgame-shared-channel.playwright.js` は検証用の保存データを使い、ローカルの Edge の幅213・390・1200 pxで誤答、キー操作、順序の保存・再開、達成と結末絵を確認した。

既存のアルトの絵を参照して結末絵を生成し、`data/art/result-tower-shared-channel.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original wide 16:9 ending illustration for CSQuest, a Japanese fantasy learning adventure. Use the project-owned reference for Alto's black hair, ochre scarf, blue tunic, and painted anime watercolors only. Fresh sunrise setting in the open courtyard of a mountain relay tower. Alto raises a hand beside a brass bell and a small rotating time dial without markings, while four village couriers wait at different colored lantern stations. One courier at a green lantern speaks into a single shared magical bronze speaking tube, and the other three are holding folded notices, waiting their turns. Clear calm expressions, varied natural poses, simple equipment and amber morning sky. No lettering, numbers, labels, UI, logos or watermark.

</details>
