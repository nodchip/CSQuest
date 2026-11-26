# 港の「港の道と出航の順番を調べる」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字89頁の AL-Foundational 15a・15b に対応する。冒険では風の港町の「知らせと荷物を運ぶ」から開く。地図の同じ矢印を、移動の可否と作業の前提という二つの意味で扱う。

| 対象 | 操作と解説 |
| --- | --- |
| AL-Foundational 15a | 始めは直接の道を記録し、経由地を A、B の順に許す。B の段階では A→B と B→D を使い A→D を加える。D も使える段階になると、すでに加えた A→D と D→E から A→E を加えられる。D→B を足して１本以上の道を通る場合に、B と D が自分に戻れることと、出発できない E・F は戻れないことを確認する。 |
| AL-Foundational 15b | 入次数０の作業から順に選ぶ。A の後は B と C のどちらを先にしてもよい。D は両方を待つ。D→B があると A・C だけが進み、B・D の循環とその後の E が残る。E は循環上にないことを到達可能性で確かめる。 |

Warshall 法の各段階では「すでに使用できる経由地だけで到達できる組」を保存する。新しい経由地 k を含む場合は、k への区間と k からの区間に分けて、その段階より前の結果を使える。既存の経路を保ち、両区間があるときだけ新しい組を追加する。頂点数を V とすると、V 個の経由地に対してそれぞれ V² 組を調べるため O(V³) 時間。実用の行列を１枚または２枚で保持する実装は O(V²) 領域で、演習用の検証は各段階の記録も持つ。[Warshall の原論文](https://doi.org/10.1145/321105.321107)

Kahn 法の残り入次数は未処理の前提の件数に等しい。入次数０のものを取り除き、それを前提とする作業だけを更新する。残りがあるのに入次数０がなければ、前提を逆にたどると有限の頂点のどこかへ戻るので循環がある。隣接リストと入次数０の待ち列を使う実装は各頂点と各辺を定数回処理するため O(V+E) 時間。演習は選択可能な作業の一覧を表示のため記録し、循環のメンバーの確認には別に推移閉包を使う。[Kahn の原論文](https://doi.org/10.1145/368996.369025) · [Princeton の TopologicalX](https://algs4.cs.princeton.edu/code/javadoc/edu/princeton/cs/algs4/TopologicalX.html)

段階ごとの結果の選択、作業順の組み立て、循環の判定を使って理解を確かめる。一般の証明やコードの自由記述、実行時間の測定、最短経路や作業時間の最適化は直接評価しない。

`tests/harbor-dependencies.test.js` は３頂点の全512有向グラフを列挙し、各経由段階を独立した到達探索と、作業順を全順列と照合する。全回答、複数正答、保存復元も検査する。`scripts/harbor-dependencies.playwright.js` は Edge の213・390・1,200 pxで誤答、キーボード、途中保存と再開、もう一方の正答順で進んだ保存、達成と結末絵を確認する。新規開始からの通し確認には `scripts/story-climax-journey.playwright.js` を使う。

結末絵は内蔵の画像生成を用い、`data/art/result-harbor-dependencies.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original wide 16:9 watercolor anime fantasy storybook quest ending. The given image is only a character and style reference for Ren, the friendly harbor coordinator, and the small adventurer. In cool dawn light, show a small lantern-lit dispatch quay with two wooden piers meeting at an outbound pier. On the near side Ren and the adventurer hand the last dispatch satchel to a small boat while two completed bundles of gear and lamps rest side by side. Show all three connected walkways and the outbound boat receding into pale sea fog. Fresh composition and setting, softly textured painted paper, no readable text, numbers, charts, logos or UI.

</details>
