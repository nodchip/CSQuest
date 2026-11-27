# 庭の片道と枝道を地図にする

CS2023 の MSF-Discrete のトピック 7 と学習成果 7a〜7d を、同じ道の見取りと別の関係のモデル化で確かめる。木の走査の操作には「枝の順に灯す」（forest-tree-traversal）も対応する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 片道の地図 | 閉路、途中を通る道、孤立点を含む説明を選ぶ | 有向辺 B → D の逆はなく、A → B → D → A は閉路、A → C → E は道。F の入辺・出辺はともにない。無向、重み付き、多重辺の意味も説明する |
| 幅優先・深さ優先 | 同じ表から訪問順をそれぞれ並べる | 幅優先は A, B, C, D, E。深さ優先は A, B, D, E, C。同じ頂点を発見時に記録するので、閉路や合流で二度訪れない |
| 道の比較 | 二つの発見経路の長さの保証を選ぶ | 幅優先は 2 辺の A → C → E、深さ優先は 3 辺の A → B → D → E。区間ごとの時間が異なる場合は辺の数と時間が別の尺度 |
| 二分木 | 三つの記録に後行・先行・中間の順で名前を割り当てる | 既存の木の走査と同じ計算で各順序を作る。既存依頼では 2 種類の木で各走査を実行する |
| 通信・階層・友だち | 3 つの状況に適切な頂点と辺の意味を割り当てる | 有向重み付きグラフ、根付き木、無向グラフ。記録から省いた要素（ファイル間のリンクなど）を追加する場合はモデルを見直す |
| 木の辺の証明 | 基底、帰納法の仮定、組み立てを順に並べる | k 個の空でない部分木の辺はそれぞれ nᵢ − 1。根からの k 本を足すと辺は Σnᵢ、頂点は 1 + Σnᵢ |
| 二歩の歩き方 | A からの二歩を最初の辺ごとに数える | B を経由すると 3 通り、C を経由すると 2 通り。頂点を繰り返さない道なら A へ戻る 2 通りを引く |

提示されたグラフと二分木で、探索順や証明を札で組み立て、モデルの候補を選ぶ。初見の問題から頂点や辺を自由に定義する力、探索を汎用プログラムで実装する力、証明・説明を自分の言葉で書く力は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.042J Mathematics for Computer Science](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/mit6_042js15_textbook.pdf)
- [MIT 6.006 幅優先探索](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-13-breadth-first-search-bfs/index.html)
- [MIT 6.006 深さ優先探索](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/d9265b3b33d238ff914b0223ac8e7628_MIT6_006S20_r10.pdf)
