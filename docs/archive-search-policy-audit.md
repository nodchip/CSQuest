# 文庫の「番号棚で最初の一冊を探す」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字89頁の AL-Foundational 11a・11b と印字91頁の AL-Complexity 1c に対応する。境目の仕様は、挿入位置より左で全要素が対象未満、右で対象以上となる [Python の bisect_left](https://docs.python.org/3/library/bisect.html#bisect.bisect_left) と同じ。冒険の「文庫と橋を手入れする」から、依頼「番号棚で最初の一冊を探す」を開く。

| 対象 | 操作と解説 |
| --- | --- |
| AL-Foundational 11a | 順不同の棚で最初の一致、最後まで探す不在、比較をしない空の棚を試す。整列を仮定して大きい番号で打ち切ると `60、10、40、20、20` の最初の20を見逃す。各冊を高々１回だけ比べ、不在なら全 n 冊を比べるので、最悪比較回数は Θ(n)。 |
| AL-Foundational 11b | 番号順の棚で、目的以上の位置と未確認の範囲を区別する手順を選ぶ。中央が目的以上なら中央を境目の候補として記録し、その左だけ調べる。中央が目的未満なら中央までを除く。範囲が空になるまで境目を残し、最後の一致を確認する。中央で止まると同番号の先頭を見失う例を提示する。範囲を絞る比較は最大で毎回半分以下に減り、最悪で Θ(log n) 回。 |
| AL-Complexity 1c | 入力の規模を冊数、基本操作を番号の比較とする札を選び、目的未満の番号が棚に１冊もない不在探索を７・８・16・64冊で試す。線形は７・８・16・64回、二分は３・４・５・７回。二分の数字は範囲を絞る比較のみ。整列と最後の一致確認は別に扱う。 |

二分探索の未確認範囲は半開区間 [left, right)。最初は [0, n)。境目の取りうる位置には right も含まれる。左半分の大きさは毎回 ⌊k/2⌋ 冊で、右半分はそれ以下。対象が棚の最小値より小さい場合は常に左半分が残るため、空でない n 冊からの範囲比較は最悪で ⌊log₂ n⌋ + 1 回。０冊なら０回。目的以上の本が棚になければ境目は棚の末尾の直後になる。一致を確認しない規則は、空の棚でも本があると誤報する。

固定された規則の選択と実行で理解を確かめる。自由にコードや一般の証明を組み立てること、比較の費用が一定にならない媒体、整列・索引作成の総費用、実機での所要時間は直接評価しない。

`tests/archive-search-policy.test.js` は小さな棚の全配置・目的、境目を範囲内に保つこと、比較ごとの縮小、すべての選択の組合せ、保存形式を検証する。`scripts/archive-search-policy.playwright.js` は213・390・1,200 pxの Edge で、間違った手順の結果、正答、キーボードから試行結果へのフォーカス、途中保存・再開、達成と結末絵を確認する。導入と結末をつなぐ確認には `scripts/story-climax-journey.playwright.js` を使う。

結末絵は内蔵の画像生成を用い、生成結果を `data/art/result-archive-search-policy.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Generate an original wide 16:9 ending painting for a fantasy storybook quest. Existing image is a character and watercolor anime art style reference only. At dusk in the forest library, Aoi (brown hair in a loose bun, ochre cloak and dark teal sleeves) pulls the first of two matching short blue books from the middle of an orderly low shelf. The apprentice hands her a small brass shelf marker. Thin brass brackets bracket just the small remaining range of books. A warm lantern lights the row and an arched window reveals forest silhouettes. Make the solved action clear, with visually distinct composition from reference, warm expression and detailed hand-painted paper texture. No legible text, numbers, charts, interfaces, logos, or watermark.

</details>
