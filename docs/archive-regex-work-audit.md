# 文庫の「巻物を通す印の規則を作る」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字89頁の AL-Foundational 16c、印字93頁の AL-Models 2a-i、印字94頁の AL-Models 学習成果3に対応する。冒険では森の文庫の「文庫と橋を手入れする」から開く。

| 対象 | 操作と解説 |
| --- | --- |
| AL-Models 2a-i | まず A、B または CD の繰り返し、最後に E の順で連結する。AE・ABE・ACDE・ABCDE は通るが、C を単独で含む ACBE は通らない。別の場面で B を０回または１回、C・D を合わせて１回以上とする。 |
| AL-Models 学習成果3 | 条件文を読み、正規表現の札を順番つきで組んでから、合う例と外れる例で試す。A→中間→E の順序、B と CD のまとまり、反復回数を評価する。候補から組む代替評価のため、任意の条件や構文について、式を何もない状態から書く能力は直接評価しない。 |
| AL-Foundational 16c | A(B または BC)*E では、AB を読んだあと B を一組として終えた候補と、BC の途中の候補を同時に残す。次の印の候補は B・C・E。全体の照合と部分一致を XABCEZ で比べ、同じ入力位置と状態に着いた経路は一つにまとめる。 |

理論上の表現を、文字を読む矢印と、入力を消費しない矢印（ε 遷移）を持つ非決定性有限オートマトンへ変換する。最初と文字を一つ読んだ直後には、ε 遷移で到達できる状態をすべて加える。星では中の式を通らずに終わる道と、続きを読む道がある。? は空との選択、+ は一回分と星の連結として作る。入力全体なら最後に受理状態にいれば一致する。途中を探す場合は次の入力位置から始める候補も加え、受理状態に着く位置があれば一致する。[Thompson の原論文](https://doi.org/10.1145/363347.363387)

m 個の状態を持ち、各状態からの遷移が定数個のこの構成では、n 文字の照合は O((n+1)m) 時間で、状態の集合を一つの文字位置ごとに更新する。本来の照合処理の補助領域は O(m)。ゲームは解説に使う状態数の履歴も保持する。扱うのは英大文字のモデルで、実際の処理系の方言、捕捉グループ、任意の式の自由な入力、実時間の測定は直接評価しない。[有限状態を使う照合の解析](https://arxiv.org/abs/1907.04752)

`tests/archive-regex-work.test.js` は６種類の文字から作る長さ５以下のすべての入力で、４種類の正規表現の全体・部分照合を独立した正規表現と照合する。空の反復、全選択、札の順序、途中記録も検査する。`scripts/archive-regex-work.playwright.js` は Edge の213・390・1,200 pxで、誤った式、キーボード操作、途中保存・再開、達成と結末絵を確認する。新規開始からの通し確認には `scripts/story-climax-journey.playwright.js` を使う。

結末絵は内蔵の画像生成を使い、`data/art/result-archive-regex-work.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original 16:9 watercolor anime fantasy storybook quest ending. The supplied painting is a style and character reference for Aoi only. At a vaulted archive sorting door, the robed librarian and her small apprentice celebrate as a correctly assembled strip of carved symbol blocks opens a warm lantern-lit shelf. The strip has a distinctive first token, two visibly alternating groups of middle tokens and a last token. Spare rejected slips are in a nearby wooden tray. Show carved wood, old stone, vines and candles from a new three-quarter composition. Symbols are abstract leaves and simple geometric marks. No readable words, numbers, screens, logos, charts, or UI.

</details>
