# 文庫の「巻物の重なる合図を見つける」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字89頁の AL-Foundational 16a に対応する。冒険では森の文庫の「文庫と橋を手入れする」から開く。

| 場面 | 操作と解説 |
| --- | --- |
| KMP | ABAB の各接頭辞の表を選び、完全一致後に末尾 AB を残して ABABAB の１文字目と３文字目の一致を見つける。AABAAAAB と AAAB の例では、不一致のたびに巻物の位置を戻さず、合図の見直し位置だけを戻す。 |
| Boyer–Moore の一致した末尾 | XBABABA の先頭で ABABA を右から比べると BABA が一致し、左端で X と A が外れる。不一致文字の送りは１、一致した末尾の送りは２。２文字送れば３文字目で一致し、３文字送ると見落とす。 |
| Boyer–Moore の不一致文字 | ZZZZZABABA と ABABA では右端の Z が合図にないため、５文字送れる。１文字ずつ送る場合と比べ、試す開始位置が減ることを確認する。 |
| 計数 | 各開始位置を左から比べる方法、KMP、Boyer–Moore を同じ巻物と合図で比較する。AAAAAAA に AAAAA が重なる場合の回数は順に15・７・15。ZZZZZABABA に ABABA を探す場合は10・10・６。 |

KMP の表はそれぞれの接頭辞と同じ末尾で、接頭辞全体より短いもののうち最長の長さを記録する。不一致なら比較中の巻物の位置は同じで合図の一致長が縮み、一致なら巻物の位置が１つ進む。合図の一致長を増やした回数以上には縮められないため、前処理を含め O(n+m) 時間で n 文字の巻物から m 文字の合図を照合できる。[Knuth・Morris・Pratt の原論文](https://www.cin.ufpe.br/~paguso/courses/if767/bib/KMP_1977.pdf)

Boyer–Moore は、右から比べて異なった文字を合図の最後の出現位置へ合わせる規則と、すでに一致した末尾をもう一度合図の中または先頭に重ねる規則を使う。同じ末尾が合図の中に再出現する場合は、その直前も同じ不一致になる候補を除ける。各規則で除ける開始位置を計算し、送り幅の大きい方を採る。全体が一致したあとは合図の接頭辞と接尾辞を重ねて次を探す。両規則の前処理を実行し、巻物での比較とは別に扱う。本教材の全件探索は、重複する一致の再比較を避ける Galil の規則などの追加最適化を省いている。同じ文字が多く重なる入力では O(nm) の比較を要しうる。[Boyer と Moore の原論文案内](https://www.cs.utexas.edu/~moore/best-ideas/string-searching/) · [両表の実装と解析](https://www-igm.univ-mlv.fr/~lecroq/string/node14.html)

問題は英大文字の固定例。規則の選択、途中の状態と失敗例、比較回数を評価する。Unicode の正規化・書記素での照合、一般の証明や自由なコード記述、実機での性能測定は直接評価しない。

`tests/archive-pattern-work.test.js` は合図の末尾の表を可能な送りの全列挙と比較し、２種類の文字から作った、長さ８以下の巻物と長さ１〜５の合図の全組合せで両照合結果を直接探索と比較する。重なった一致、全選択、正答と途中記録も検査する。`scripts/archive-pattern-work.playwright.js` は Edge の213・390・1,200 pxで誤答、キーボード、途中保存・再開、達成と結末絵を確認する。新規開始からの確認には `scripts/story-climax-journey.playwright.js` を使う。

結末絵は内蔵の画像生成を用い、`data/art/result-archive-pattern-work.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original 16:9 watercolor anime fantasy storybook ending for CSQuest. Use the provided image only for Aoi's brown bun, ochre cloak and teal clothing and the hand-painted aesthetic. In the forest library's dim scroll vault, Aoi and the apprentice have uncovered a matching repeating pattern using a short strip laid over a much longer unfurled parchment. The matching marks are simple repeated abstract red and gold geometric sigils, exactly two clearly aligned groups, without readable text. Their expressions suggest recognition, with fingertips holding the overlap in place. View across the scroll on a slanted lectern from close up, candlelight, deep shelves in the background, fresh framing. No numbers, UI, logos or text.

</details>
