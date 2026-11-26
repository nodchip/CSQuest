# 山の「山の村への最短路を記録する」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字89頁の AL-Foundational 13a に対応する。山道の３依頼を終えたあと、山の中継所の「道の調べ方を比べる」から開く。

| 場面 | 操作と解説 |
| --- | --- |
| ダイクストラ法 | 途中の候補時間を見ながら、S・B・A・G の順に確定する。S から A は最初５分、B の確定後は３分。G は５分で確定する。孤立した Z を確定する必要はない。 |
| 前の地点の記録 | 距離が厳密に小さくなるたびに直前の地点を更新する。控えを G→A→B→S の順にたどってから逆順にし、辺のある S→B→A→G を復元する。 |
| フロイド・ワーシャル法 | 全地点の表で経由地を増やし、更新した費用と最初の行き先を記録する。B→A が −4 の場合、S→G は４から３へ改善し、S→B→A→G となる。最小候補を確定する方法をこの地図に使うと４で早く確定する。 |
| 負の循環 | A→B の費用１を加えると B→A→B が合計 −3 になる。S→G は循環に寄って目的地に進める。Z→G は循環を使えず最小費用６。S→Z は到達不能。 |

ダイクストラ法では、既知の経路で最小候補を選んだあと、他の候補から重みが０以上の辺を足してもそれより小さくならない。そのため確定した値は更新する必要がない。フロイド・ワーシャル法では、経由地 k を増やすたびに、前の表の i→k と k→j の和が i→j より小さい場合だけ更新し、最初の行き先も i→k のものに更新する。頂点数 V に対して O(V³) 時間で、距離・次の行き先に O(V²) 領域を使う。演習は結果の差を表示するために途中の更新も残す。[Princeton の最短路教材](https://algs4.cs.princeton.edu/44sp/) · [フロイド・ワーシャル法の実装資料](https://algs4.cs.princeton.edu/code/edu/princeton/cs/algs4/FloydWarshall.java.html)

負の対角を持つ地点 k を出発地から通れ、その先に目的地がある場合、表の数を最小値として採用せず、有限の最小値がないと判定する。この段階では道順を復元しない。各辺の重みは固定された整数。自由なコード記述、任意の重みについての証明の記述、優先度付きキューの実装や実測は直接評価しない。

`tests/mountain-route-evidence.test.js` は３頂点、６本の有向辺の4,096通りで、全地点間の最小費用・道順・負の循環が及ぶ範囲を独立した単純経路の列挙と照合する。演習の全選択、正答条件、途中記録も検査する。`scripts/mountain-route-evidence.playwright.js` は Edge の213・390・1,200 pxで、誤った確定順、負の辺、途中保存・再開、キーボードとフォーカス、結末絵を確認する。新規開始からの確認には `scripts/story-climax-journey.playwright.js` を使う。

結末絵は内蔵の画像生成を使い、`data/art/result-mountain-route-evidence.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original wide 16:9 watercolor anime fantasy storybook quest ending for CSQuest. Reference image is a character, location and painting style reference only for Sora at the mountain relay. On a pale sunrise ridge, Sora and a small apprentice celebrate reaching a mountain relay with a rope-tied medicine parcel. Behind them two visibly distinct winding trails cross different terrain and the selected lower trail leads directly to the relay's warm lantern. Camera from the outward mountains looking across the relay terrace, with the characters foreground and a distant village far below. Distinct new composition, detailed quiet watercolor textures. No legible text, route overlay graphics, numbers, logos or UI.

</details>
