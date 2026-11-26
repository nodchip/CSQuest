# 山の「集落をつなぐ工事の費用を抑える」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字89頁の AL-Foundational 13b に対応する。山道の３依頼を終えたあと、山の中継所の「道の調べ方を比べる」から開く。

| 場面 | 操作と解説 |
| --- | --- |
| プリム法 | A から始め、木の内と外をつなぐ最安の辺を選ぶ。初めの候補は AB・AC、次は BC、最後は BD・CD。費用が同じ候補はどちらも受け付ける。 |
| クラスカル法 | 全体で最安の BC から始める。AB または AC を選んだら、残った AB または AC は同じ集まりを結ぶため見送る。BD・CD のいずれかを加え、３辺で総建設費７になる。 |
| 目的の違い | 例えば最小全域木 AB・BC・BD で A から D へ行くと費用６。未建設の候補を含む元の地図では、直通 AD の費用５が最短になる。 |
| 分断された地図 | A・B・C と D・E に分断すると、A から伸ばすプリム法は前者だけをつなぐ。全ての辺を対象にクラスカル法を使うと、二つの連結成分を別々につなぐ森になる。総建設費は６。 |

両手法は、すでに確定した辺を保ちつつ、分かれた頂点集合の間を渡る最小重みの辺を使う。選んだ最安辺がある最小全域木に含まれない場合、その辺を足してできる循環から、同じ切断を渡る既存の辺を除けば、総費用を増やさずに選択を取り込める。等しい重みの場合、最安の辺を含む最小全域木は存在しても、すべての最小全域木にその辺が含まれるとは限らない。[Princeton の最小全域木の教材](https://algs4.cs.princeton.edu/43mst/index.php)

この試行では候補辺と連結成分をその都度調べる。効率を重視した実装はプリム法なら優先度付きキュー、クラスカル法なら辺の整列と互いに素な集合を管理する Union–Find を使える。試行は頂点・辺が固定の無向グラフで、自由な証明・コード記述、他の重みモデル、実機での性能測定は直接評価しない。[Princeton の PrimMST](https://algs4.cs.princeton.edu/code/javadoc/edu/princeton/cs/algs4/PrimMST.html) · [Princeton の KruskalMST](https://algs4.cs.princeton.edu/code/javadoc/edu/princeton/cs/algs4/KruskalMST.html)

`tests/mountain-spanning-work.test.js` は４頂点で各辺が未接続・費用１・費用２の729通りの地図について、独立した辺集合の全列挙と最小建設費を照合する。誤選択、同費用の複数順と途中保存も検査する。`scripts/mountain-spanning-work.playwright.js` は Edge の213・390・1,200 pxで、到達、誤答、キーボード、途中保存・再開、達成と結末絵を確認する。新規開始からの確認には `scripts/story-climax-journey.playwright.js` を使う。

結末絵は内蔵の画像生成を用い、`data/art/result-mountain-spanning-work.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original 16:9 watercolor anime fantasy storybook quest ending. Reference image for mountain guide Sora and painterly style only. From a high overlook, show Sora and the apprentice celebrating a newly finished modest wooden footbridge between mountain hamlets. A network of three narrow branching paths in the valley connects four tiny clusters of houses without forming a loop. The new bridge is the focus, with a worker carrying away a spare beam and welcoming lanterns along the other paths. Clear late-afternoon mountain air, slate cliffs and colorful wildflowers, physically plausible terrain, distinct distant landscape composition. No legible text, numerals, overlays, logos, or interface.

</details>
