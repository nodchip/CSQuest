# 文庫の調べ方を比べる

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=232) 印字232頁の SDF-Algorithms トピック1〜3、学習成果1・3に対応する。学習成果2・4の既存の探索教材も補強する。

| 場面 | 操作と判断 |
| --- | --- |
| プログラムの手順 | 入力が変わっても適用でき、成功・不在の結果が決まる手順を選ぶ。 |
| 二つの探索 | 番号順の棚で同じ番号を順番探索と二分探索で調べる。60は６対２回、25は７対３回で両方とも不在、10は１対３回。 |
| 入力と手間 | 目的の番号や規模によって手間が変わる。整列の前提がない棚では、順番探索を選ぶ。 |
| 安定な整列 | 2A・2B・1を、等しい札を追い越さない挿入ソートで１・2A・2Bの順にする。比較相手は先頭と最小を交換する選択ソートの例。 |
| 木とグラフの走査 | 子を先に訪ねる木の後行順と、待ち行列で近い所から訪ねるグラフの幅優先を判断する。循環では候補に入れた印を使う。 |
| 時間と空間 | 同じ二分探索でも、再帰版は呼び出しの控えを増やし、反復版は同じ変数を使い回せる。 |

試行は既存の `replaySearch` を再利用し、比較回数と成功・不在を表示する。整列と走査は [MIT のアルゴリズム講義](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2008/pages/lecture-notes/) を参照した。決められた入力への実行と選択を評価し、一般の証明、自由な説明や実装、実際の処理時間やメモリ使用量は直接評価しない。

`tests/archive-algorithm-trial.test.js` は３入力での比較回数、正答と誤答、後行順、選択の保存を検証する。`scripts/archive-algorithm-choice.playwright.js` は文庫の現在の依頼一覧から、試行と誤答、キーボードフォーカス、選択途中の保存・再開、達成と結末絵を確認する。新規開始からの通し確認には `scripts/story-climax-journey.playwright.js` を使う。

結末絵は文庫の既存絵を人物と画風の参照に使って生成した。

<details>
<summary>画像生成のプロンプト</summary>

Original wide 16:9 quest-ending illustration for CSQuest. Existing picture is reference for Aoi (brown hair in a loose bun, dark teal sleeves and golden ochre cloak) and detailed watercolor anime storybook style only. New scene in the library’s upper illuminated map room, three-quarter view. Aoi and a child apprentice compare neatly ordered rows of small tile markers on two parallel wooden desks beside an ornate brass sandglass. A wooden branching display of shelves stands behind them near a narrow window looking out onto woods in late afternoon. You can see they reached the same matching book by two routes and are pleased. Warm honey sunlight, soft shadows, meaningful small gestures. No readable letters, digits, charts, interface, brands, or watermark.

</details>
