# 文庫の「二つの巻物から同じ順に印を拾う」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字89頁の AL-Foundational 16b と印字90頁の AL-Strategies 1e-iv に対応する。冒険では森の文庫の「文庫と橋を手入れする」から開く。

| 対象 | 操作と解説 |
| --- | --- |
| 最長共通部分列 | ABCBDAB と BDCABA では、途中の文字を飛ばして BCAB・BCBA・BDAB を拾える。先頭部分どうしの表を、空・末尾が同じ・異なる場合の規則で埋める。ABC と ACB の右下では、末尾が違い上と左の長さが同じなので、上を選ぶと AB、左を選ぶと AC を復元する。 |
| 動的計画法 | 問いを二つの先頭部分の長さの組とし、依存する小さい問いを解く。ABCD と WXYZ では再帰だけで139回、メモ化で33回問い合わせ、うち９回は保存済みの答えを返す。ABCBDAB と BDCABA では152回から42回になり、うち12回は保存済み。表を順に埋める方法とも比べる。 |

二つの末尾が一致する場合、その文字を最後に取る最長解を少なくとも一つ選べるため、両方の末尾を除いた解に１を足せる。末尾が違う場合、最長解は少なくとも片方の末尾を使わずに作れる。したがって片方ずつ外した場合のうち長い方を使う。同じ長さを持つ枝は、どちらを選んでも最長解の長さを保つ。文字数を m と n とすると、表方式は O(mn) 時間・領域。長さだけを求める２行方式は短い巻物を列にして O(min(m,n)) の補助領域を使う。７文字と６文字の例では空の行・列を含む表56マスに対し、２行は14マス。表を逆にたどる復元には以前の行を残す。[MIT の最長共通部分列の講義](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/28461a74f81101874a13d9679a40584d_MIT6_006S20_lec16.pdf)

同じ動的計画法でも、最長共通部分列では二つの長さが状態で、0/1 ナップサックでは見た品物の数と使える重さが状態になる。部品ごとの答えを再利用するには、残りの最適解を決める条件をすべて状態に含める。計数は呼出しの回数で、最初の問いと空の場合を含む。実行時間、キャッシュ管理の費用、任意の問題の状態設計、自由な実装や証明、最長解のすべてを列挙する能力は直接評価しない。[MIT の動的計画法の設計手順](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/665523227a175e9e9ce26ea8d3e5b51c_MIT6_006S20_lec17.pdf)

`tests/archive-common-work.test.js` は２種類の文字から作った長さ５以下の列を全組合せで検査する。最長の長さ、二つの復元方法、メモ化と２行方式を、独立した部分列の全列挙と照合する。全選択の判定と保存形式も検査する。`scripts/archive-common-work.playwright.js` は Edge の213・390・1,200 pxで、誤った部分列、表の規則、複数の答え、キーボード、途中保存・再開、結末絵を確認する。新規開始からの確認には `scripts/story-climax-journey.playwright.js` を使う。

結末絵は内蔵の画像生成を使い、`data/art/result-archive-common-work.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original wide 16:9 watercolor anime fantasy storybook quest ending. Reference for Aoi's brown bun, ochre cape, teal sleeves and art style only. On the forest archive's low round reading table are two separate rows of differently colored symbol tablets taken from two opened scrolls. The tablets share three bright symbols in the same order with other tablets in between. Aoi and the young apprentice arrange the shared three in a small velvet tray, looking pleased. Low side view, cool moonlight and candlelit hands, detailed wooden and woven textures, novel scene. No legible letters, numbers, charts, UI, logos or watermark.

</details>
