# AL-Foundational：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.88–90。[追跡方法](coverage-status.md)に従い、親子を別に記録し、重複は集計時に検討する。依頼の存在は一般の入力に対する正しさや学習成果の達成を示さない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | CS Core | 抽象データ型と操作 | 部分 | 174で辞書の操作を比較。一般の抽象的な仕様と実装は未評価。 |
| 1a | CS Core | 抽象データ型・辞書操作 | 検証済み | 登録・更新・削除・検索・存在確認の固定操作と、整列配列／ハッシュ表の内部表現の違いを比べる。 |
| 2 | CS Core | 配列 | 部分 | 173で３×３配列の配置、1129で文字表現の固定例を比較。一般の型・実装は未評価。 |
| 2a | CS Core | 数値・非数値配列、文字列 | 検証済み | 数と名前の配列、Unicodeの符号単位、コードポイント、書記素を比較。 |
| 2b | CS Core | 一次元・多次元配列 | 検証済み | 2×3表を行優先と列優先で一次元に置き、同じ位置を違う添字で取得。 |
| 3 | CS Core | レコード・タプル・オブジェクト | 検証済み | 港で位置を使うタプルと名前を使うレコードの違いを試し、工房で状態と操作を持つオブジェクトを作る。[検証記録](harbor-manifest-tools-audit.md) |
| 4 | CS Core | 連結リスト | 部分 | 171・911で参照の変更を操作。一般の実装は未評価。 |
| 4a | CS Core | 単方向・双方向、直線・循環リスト | 検証済み | 片方向の直線、双方向の直線・循環、隣接更新と空の番兵の扱い。 |
| 5 | CS Core | スタック | 検証済み | 変更前の記録を積み、一番上を取り出さずに読み、取り出して直前の変更を戻す。空の場合も考える。[検証記録](harbor-manifest-tools-audit.md) |
| 6 | CS Core | キュー・両端キュー | 部分 | 79・559で操作。一般の実装と費用は未評価。 |
| 6a | CS Core | ヒープによる優先度付きキュー | 部分 | 79・559・164で操作。一般の実装と費用は未評価。 |
| 7 | CS Core | ハッシュ表 | 部分 | 19・345〜347・1342・1343で衝突と拡張を操作。一般の実装と費用は未評価。 |
| 7a | CS Core | ハッシュ表、衝突処理と計算量 | 検証済み | 連鎖・線形探索での衝突、削除印、容量変更と費用、偏りや高い使用率を比較する。 |
| 8 | CS Core | グラフの性質 | 部分 | 56で有向辺と閉路を操作。一般の性質は未評価。 |
| 8a | CS Core | グラフの隣接表・隣接行列 | 検証済み | 方向と重み0・辺なし、循環と孤立、隣接表と隣接行列の費用の比較。 |
| 9 | CS Core | 木 | 部分 | 57・164・348・915で木の限定例を操作。一般の構造と証明は未評価。 |
| 9a | CS Core | 二分・多分木・探索木 | 検証済み | 二分木と探索木の大小順、2子の削除で後継を使う方法、三つの枝を持つ節を比較する。 |
| 9b | CS Core | 平衡木・ヒープ | 検証済み | AVL回転、赤黒木の色と黒の高さ、完全木形のヒープでの親子順を固定例で比較する。 |
| 10 | CS Core | 集合 | 検証済み | 重複なし、和・積・差、有限のビット表現と別表現を比較する。 |
| 11 | CS Core | 探索アルゴリズム | 部分 | 08・21・29・88で固定例を操作。一般の分析は未評価。 |
| 11a | CS Core | 線形探索 | 検証済み | 順不同の棚、空の棚、不在、同番号の最初の一致に同じ手順を適用し、不在の比較は冊数に比例することを確かめる。[検証記録](archive-search-policy-audit.md) |
| 11b | CS Core | 二分探索 | 検証済み | 整列済みの棚で目的以上の最初の位置を求め、範囲の半減と最悪比較回数を確認する。同番号が続く場合と不在を区別する。[検証記録](archive-search-policy-audit.md) |
| 11c | CS Core | 木の深さ・幅優先探索 | 検証済み | 固定木でDFS/BFSの訪問順、層の広さ、道の深さ、全節を調べる場合と枝選択を区別する。 |
| 12 | CS Core | 整列アルゴリズム | 部分 | 05・55・713・894・909で固定例を操作。一般の正しさと分析は未評価。 |
| 12a | CS Core | 二次時間の整列 | 検証済み | 挿入ソート・選択ソートの整列済み部分を追い、同値の順序と昇順・逆順での比較回数を試す。反復ごとの比較回数から最悪二次となる根拠を確かめる。[検証記録](archive-sort-work-audit.md) |
| 12b | CS Core | 対数線形時間の整列 | 検証済み | マージソートの段数、クイックソートの基準による偏り、TimSort の順序列検出、短い列の挿入、隣接する列の安定な併合を試す。[検証記録](archive-run-sorting-audit.md) |
| 13 | CS Core | グラフアルゴリズム | 部分 | 09・32・913で最短路と全域木の例。一般の証明は未評価。 |
| 13a | CS Core | 最短路 | 検証済み | ダイクストラ法の確定と道順の逆引き、フロイド・ワーシャル法の段階更新と次の行き先の復元を試す。負の辺・影響する負の循環・到達不能を区別する。09・138・913・1309〜1312の既存演習も参照。[検証記録](mountain-route-evidence-audit.md) |
| 13b | CS Core | 最小全域木 | 検証済み | 同じ地図でプリム法とクラスカル法の辺を選び、複数の最小解を試す。工事と移動の費用を分けて比べ、分断された地図で最小全域森を作る。[検証記録](mountain-spanning-work-audit.md) |
| 14 | KA Core | 追加の整列アルゴリズム | 部分 | 165〜168でヒープ・桶・計数・基数整列の固定例。一般の分析は未評価。 |
| 14a | KA Core | ヒープ整列 | 検証済み | 配列で表した最大ヒープを下から作り、最大値を同じ配列の末尾から順に確定する。構築・取り出しの比較を４規模で調べ、同値が安定しない反例を操作する。[検証記録](archive-heap-work-audit.md) |
| 14b | KA Core | 桶・計数・基数整列 | 検証済み | 同値を保つ計数整列と各桁の安定な基数整列、箱内を整えるバケット整列を試す。番号の範囲・桁数・分布が比較や割り当ての回数に与える影響を調べる。[検証記録](archive-distribution-work-audit.md) |
| 15 | KA Core | 追加のグラフアルゴリズム | 部分 | 56・170で順序付けと推移閉包。一般の証明は未評価。 |
| 15a | KA Core | 推移閉包 | 検証済み | Warshall 法で経由地を増やし、以前の段階の経路を組み合わせる。循環で自分に戻る場合と、孤立した地点を区別する。[検証記録](harbor-dependencies-audit.md) |
| 15b | KA Core | トポロジカルソート | 検証済み | Kahn 法で入次数０の作業を選び、複数の正しい順を試す。循環上の作業と、その後で待つ作業を区別する。[検証記録](harbor-dependencies-audit.md) |
| 16 | KA Core | 照合 | 部分 | 154・169・714・914で文字列の固定例。一般の実装と分析は未評価。 |
| 16a | KA Core | 効率的な文字列照合 | 検証済み | KMP の重なり表と Boyer–Moore の不一致文字・一致した末尾による送りを試す。重複した一致を検出し、入力による比較回数と前処理を区別する。[検証記録](archive-pattern-work-audit.md) |
| 16b | KA Core | 最長共通部分列 | 検証済み | 印を飛ばして共通する並びを選び、接頭辞ごとの表を作る。表の同値から異なる最長解を復元し、長さだけの場合の記憶量と比べる。[検証記録](archive-common-work-audit.md) |
| 16c | KA Core | 正規表現照合 | 検証済み | 選択・繰り返しの規則を作り、文字を読むたびに候補の状態を更新する。巻物全体を読む場合と途中を探す場合を比較する。[検証記録](archive-regex-work-audit.md) |
| 17 | Non-core | 暗号関連アルゴリズム | 検証済み | SHA-256のパディング、32ビット語の生成、圧縮更新、既知の256ビットの出力を比較する。 |
| 18 | Non-core | 並列アルゴリズム | 検証済み | 累積和で段階ごとの同期、整列で分担と併合、幅優先探索で同じ距離の辺の分担と重複除外を検証した。任意の並列コードや性能の保証は評価外。 [同期と累積和](workshop-finish-the-running-total-one-round-at-a-time-audit.md)、[部分整列と併合](workshop-merge-sorted-piles-and-check-when-helpers-pay-off-audit.md)、[距離ごとの探索](workshop-mark-the-next-trail-frontier-without-counting-a-place-twice-audit.md) |
| 19 | Non-core | 合意アルゴリズム | 部分 | 607で固定難易度の枝を比較。実際の分散合意は未評価。 |
| 19a | Non-core | 作業証明・ステーク証明 | 検証済み | 有効な履歴の仕事量と預けた重みの承認、決定の条件と資源を固定例で比較する。 |
| 20 | Non-core | 量子計算のアルゴリズム | 部分 | 610・820〜822で限定例を操作。一般の入力、実機と証明は未評価。 |
| 20a | Non-core | オラクルを用いる量子アルゴリズム | 検証済み | Deutsch–Jozsa、Bernstein–Vazirani、Simonの入力の約束と出力を区別する。 |
| 20b | Non-core | QFT による高速化 | 検証済み | QFTによる周期の推定とShorの古典後処理を、15と底2の固定例に照合する。 |
| 20c | Non-core | 振幅増幅による高速化 | 検証済み | 4候補1解の理想の例、オラクル、試行回数の条件を区別する。 |
| 21 | Non-core | FFT | 検証済み | 8点の偶奇分割・位相を含む合成、直接DFTとの出力の一致と計算の再利用を操作する。 |
| 22 | Non-core | 差分進化 | 検証済み | 別の三候補の差、組み替え、評価と置換、同じ世代の固定と再現条件を操作する。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | CS Core | 各データ構造の性質と操作を説明 | 部分 | 171・174などの固定例。全構造と自由な説明は未評価。 |
| 1a | CS Core | 各データ構造の定義・性質・表現・操作を説明 | ゲーム内の代替評価を検証済み | 各データ構造の既存演習と、位置・キー・順序・関係の総合比較を選ぶ。自由な説明は評価外。 |
| 1b | CS Core | 操作による状態変化を段階的に説明 | ゲーム内の代替評価を検証済み | 辞書・配列・連結リスト・各種キュー・木・グラフ等で操作前後と保つ条件をたどる。自由な説明は評価外。 |
| 2 | CS Core | 各アルゴリズムの動作を段階的に説明 | ゲーム内の代替評価を検証済み | CS Coreの探索・整列・グラフの検証済み個別依頼を利用し、前提・中間処理・結果を総合して選ぶ。自由な説明は評価外。 |
| 3 | CS Core | 各手法の代表例を適用 | ゲーム内の代替評価を検証済み | 入力ごとの探索を選び、二種の整列の途中と、最短路と最小全域木の別の結果を確認する。任意の適用は評価外。 |
| 4 | CS Core | 複数の解法を作成し要件に照らし選択 | ゲーム内の代替評価を検証済み | 整列配列・平衡木・ハッシュ表の固定案を操作要件で比較し、次の試験を選ぶ。自由な設計は評価外。 |
| 5 | CS Core | 衝突回避と解決を説明 | ゲーム内の代替評価を検証済み | キーの偏り、使用率や再ハッシュと、衝突後の置き方・削除の違いを固定例から選ぶ。自由な説明は評価外。 |
| 6 | CS Core | 効率以外の選択要因を説明 | ゲーム内の代替評価を検証済み | 開発期限、既存の標準道具と試験、引継ぎ、ほぼ整列・同値の入力を含めて候補を評価する。 |
| 7 | CS Core | ヒープの性質と優先度付きキューを説明 | ゲーム内の代替評価を検証済み | 親子の順を保ち、次の優先値を読み、追加・取り出し後の交換を操作する。自由な説明と実装は評価外。[検証記録](endgame-heap-audit.md) |
| 8 | KA Core | 各手法の代表例と動作を説明 | 部分 | 56・165〜170の固定例。全手法と自由な説明は未評価。 |
| 8a | KA Core | 各手法の代表例を説明 | ゲーム内の代替評価を検証済み | KA Coreの七項目の個別検証と、整列・道・照合の代表入力の選択を組み合わせる。自由な説明は評価外。 |
| 8b | KA Core | 各手法の動作を段階的に説明 | ゲーム内の代替評価を検証済み | KA Coreの七項目で、途中の範囲・経由・前提・文字列の読みを操作する。自由な説明は評価外。 |
| 9 | Non-core | 量子計算と応用への理解 | ゲーム内の代替評価を検証済み | 三系統の用途・仮定・観測・追加費用を固定例で選ぶ。自由な説明や実機は評価外。 |

固定例の検査には `tests/hash.test.js`、`tests/min-heap.test.js`、`tests/merge-sort.test.js`、`tests/odd-even-sort.test.js`、`tests/quantum-order.test.js` などがある。個別テストの成功は原典全体の網羅や一般的な説明・設計能力の証明ではない。

依頼915は赤黒木に赤い節を挿した後の３例で、一直線・折れ曲がり・赤いおじの場合を色変更と回転で修復する。`tests/red-black-repair.test.js` は各段階の探索木の順序、最終的な根・赤い親子・黒の数、具体的な枝と色、および途中保存を検査。左側の固定例のみで、一般の挿入・削除や高さの証明は未評価。参考：[MIT: Red-black Trees](https://ocw.mit.edu/courses/6-046j-introduction-to-algorithms-sma-5503-fall-2005/resources/lecture-10-red-black-trees-rotations-insertions-deletions/)。

依頼894は２〜８個の値を選んで挿入ソートを操作し、同じ値の順序を比較する。`tests/insertion-workshop.test.js` は４個・５値の全625入力と、長さ２〜８の固定乱数入力について整列・安定性・反転数と交換回数を検査。これは一般の正しさの証明ではない。

依頼914は Horspool 法の右からの比較と、窓の右端の文字による送り幅を操作する。３例の照合開始位置はそれぞれ 0・2・6、0・4、0・2。２例目は右端以外の不一致文字 A ではなく、右端の D によって４文字送る。３例目では一致位置 0・2 の重なりを見つける。`tests/horspool-search.test.js` は送り表、各手順、一致位置を単純な全位置走査と照合し、誤操作と保存を検査。完全な Boyer–Moore 法、任意の文字列や計算量の証明は未評価。参考：[Rose-Hulman: Horspool's Algorithm](https://www.rose-hulman.edu/class/cs/csse473/201540/Slides/Day24-StringSearch-Horspool.pdf)。

依頼913は３頂点の有向グラフ２例で、前段階の表から中継 A・B・C を許す更新を順に計算する。負の閉路がない例の最終行列は (0,4,2)、(1,0,−2)、(3,7,0)。もう一方は A→B→C→A の合計が −1 で、対角の負値を表示し、閉路を通れる経路の有限値を最短と主張しない。`tests/floyd-workshop.test.js` で各段階の行列、負の対角、単純路による独立照合と保存を検査。一般の経路復元や負の閉路の影響を受ける全ての組の分類は未評価。参考：[Princeton: FloydWarshall](https://algs4.cs.princeton.edu/code/javadoc/edu/princeton/cs/algs4/FloydWarshall.html)。

依頼912は４頂点・５辺の無向グラフで、建設費用が最小の木と、A からの最短距離を維持する木のうち建設費用が最小のものを作る。前者の最小費用は５、後者は６で、前者の一例では C・D への距離が元の３・４から４・５に増える。`tests/network-objectives.test.js` は全32辺集合の距離を別の単純路列挙と照合し、両条件の正解数・費用と保存を検査。２つの目的が常に対立するとは主張せず、一般の設計と証明は未評価。参考：[Princeton: Minimum Spanning Trees](https://algs4.cs.princeton.edu/43mst/)、[Shortest Paths](https://algs4.cs.princeton.edu/44sp/)。

依頼911は A・B・C の双方向の輪で、X の挿入と B の切離しに必要な前後の参照を選んで変更する。途中の参照の不一致と A からの両方向の到達を表示し、目標状態では外した B の参照を消す。各場面４変更の全24順序、途中状態、両方向の巡回、保存の再生を `tests/circular-list.test.js` で検査。全手紙を名前で直接選べる固定模型で、一般の実装、番兵、並行操作やメモリ管理は未評価。参考：[Open Data Structures: Doubly-Linked List](https://opendatastructures.org/ods-cpp/3_2_Doubly_Linked_List.html)。

依頼910は２つの連結な無向グラフで、A から木の内外を結ぶ最小費用の辺を選ぶ。５頂点の最小費用は10、同重みを含む４頂点の最小費用は５。`tests/prim-tree.test.js` で同重みの選択を含む全ての正しい選択順を探索し、各結果を全域木の総当たり計算と照合した。不適切な辺と保存時の履歴も検査する。一般の正しさの証明、優先度付きキューや非連結グラフは未評価。参考：[Princeton: Minimum Spanning Trees](https://algs4.cs.princeton.edu/43mst/)。

依頼909は基準より小・同・大の３組を別に作り、小・大の２組を左から再び分ける。整列済み７個は先頭基準で21回、中央位置基準で10回、重複のある７個は先頭基準で８回比較する。ここでの比較は基準以外の各値を分類する回数であり、他の分割実装の比較回数とは限らない。`tests/quick-partition.test.js` で最終列・各組・比較回数・途中記録を検査。一般の入力や平均計算量の証明は未評価。参考：[Princeton: Quicksort](https://algs4.cs.princeton.edu/23quicksort/)。

20a・20c は原典の例示と、[量子教材の操作・検証記録](ar-quantum.md)および `tests/bernstein-vazirani.test.js`、`tests/simon-period.test.js`、`tests/grover-search.test.js`、`tests/grover-scale.test.js` を照合した。いずれも限定例のため「部分」であり、量子アルゴリズム全般や高速化の証明の達成を意味しない。

依頼908は親 (0,0)、基点 (2,1)、差を取る２個体 (4,1)・(1,5) を固定し、変異候補を基点＋F×差で作る。F＝0.5・1 と横のみ・両成分の交叉を比較し、試行候補の二乗誤差を親と比べて選択する。４条件の変異・交叉・選択と途中保存を `tests/differential-evolution.test.js` で検査した。集団の乱択、複数世代、他の目的関数や収束は扱わない。参考：[SciPy の差分進化](https://docs.scipy.org/doc/scipy/reference/generated/scipy.optimize.differential_evolution.html)。

依頼794は、葉２、右の子９.５を持つ節９、および両方の子を持つ根８の削除を操作する。根を削除する際は後継９の鍵を写し、元の節９を取り除いて右の子９.５を節10の左へつなぐ。途中の重複は削除が終わるまでの一時的な状態である。各完成後の鍵と順序を `tests/bst-delete.test.js` で照合した。固定木の例であり、一般の入力、重複鍵、平衡化や自由な証明は扱わない。参考：[Princeton: Binary Search Trees](https://algs4.cs.princeton.edu/32bst/)。

依頼794ではさらに、右の子自身が後継で右の子孫を持つ場合、根を一つの子で置き換える場合、最後の根を削除して空になる場合を扱う。節と左右の枝を入れ子で表示し、６固定例の途中復元と削除後の順序・残る鍵を検査する。旧版の途中記録は既存の３場面を維持し、新３場面を未着手として再開する。旧版のクリア記録は維持されるため、新場面の達成を意味しない。参考：[Cornell: Binary Search Trees](https://www.cs.cornell.edu/courses/cs2110/2026sp/lectures/lec17/)。

依頼980は８冊と４組の要求について、順次探索の比較回数、整列済み索引での二分探索、衝突しないと仮定したハッシュ索引を比較する。索引作成点・必要領域・開発日数を固定した架空の費用模型で、整列の実費用、衝突、更新、保守性や実測は評価しない。`tests/search-tradeoffs.test.js` で検索回数、制限と４条件の選択を検査する。参考：[Python bisect](https://docs.python.org/3/library/bisect.html)（整列済み列を前提とする二分探索）。

依頼980に存在しない９を２回探す条件を追加。順次探索は各８比較、二分探索は各４比較で、仮定した準備費用を含めると両方16点となる。両方を正解として扱い、比較した番号の順を表示する。ハッシュは不在でも１回とする仮定であり、衝突や空き位置探索の一般的な費用ではない。`tests/search-tradeoffs.test.js` で不在の経路、同点と旧版の途中記録を検査する。旧版でのクリア記録は維持されるため、この新条件の達成を意味しない。

依頼1128は [Rust のタプル](https://doc.rust-lang.org/stable/reference/types/tuple.html) と[名前付きフィールド](https://doc.rust-lang.org/stable/reference/types/struct.html)を参考に、２地点を位置で読む札と名前で読む札を比較する。タプルでは値の位置を交換し、レコードでは項目名と値を組にしたまま表示順を入れ替える、異なる操作である。表示と読取りは同じ模型のデータから生成する。記憶配置、特定言語の全型規則や名前を誤って対応付けた場合の防止は保証しない。	ests/tuple-record-route.test.js は４条件・予測・復元を検査する。

依頼1129は [MDN の JavaScript 文字列の長さ](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length) と [Unicode の文字区切り](https://www.unicode.org/reports/tr29/)を参考に、実際の JavaScript 文字列から UTF-16 符号単位と符号位置を取り出す。A、狐、e と結合用アクセントの３例を比較し、見た目の区切りと符号位置が一致するとは限らないことを示す。	ests/text-units.test.js は値・観察状態・復元を検査する。一般の書記素分割、あらゆる文字や表示環境は評価しない。

依頼1309は [Princeton の負の閉路と最短路](https://algs4.cs.princeton.edu/44sp/) を参考に、５地点の有向グラフで２種類の実際の旅と５組の分類を操作。B→C→B の合計は −2 で、A→D は０と −2 の旅を作れる。A→E は４、E→D と B→E は到達不能。`tests/negative-cycle-journey.test.js` は全25地点組を独立した到達関係表と照合し、８種類の周回・復元を検査する。任意のグラフに対する証明や実社会の費用は評価しない。

依頼1310は依頼1309と同じ道で１本を封鎖し、A から D・E の両方に有限の最小費用があるかを比較する。C→B を封じたとき D は０、E は４で、B→C を封じると D へは到達できない。`tests/negative-cycle-repair.test.js` は全５本の封鎖の結果と配達・途中保存を検査する。任意のグラフでの修復最適化は扱わない。参考：[Princeton: Shortest Paths](https://algs4.cs.princeton.edu/44sp/)。

依頼1311は４地点・５本の有向辺を自由に開閉し、負の辺を使う有限の道、影響する負の閉路、到達できても目的地に至らない負の閉路を作る。`tests/negative-cycle-gates.test.js` は全32通りを独立した到達条件と単純経路の費用で照合し、３条件と保存を検査。任意のグラフでの証明は未評価。参考：[Princeton: Shortest Paths](https://algs4.cs.princeton.edu/44sp/)。

依頼1312は1311の門から２地図を選び、中継 A・B・C・D を増やす経路表を各段階の更新前の値から作る。閉路なしでは A→D は１、閉路ありでは B→C→B の合計が −2 で A→D は下限がない。`tests/floyd-gate-workshop.test.js` は手計算した閉路なしの行列、閉路ありの負の対角、誤操作と復元を検査。閉路がある場合の途中表の値は最小値を意味しない。任意グラフでの証明・経路復元は扱わない。参考：[Princeton: Shortest Paths](https://algs4.cs.princeton.edu/44sp/)。

依頼1342は [Princeton の線形探索ハッシュ表](https://algs4.cs.princeton.edu/code/edu/princeton/cs/algs4/LinearProbingHashST.java.html) を参考に、３棚から７棚へ広げる固定例で、旧位置のコピーと新しい棚数での再ハッシュを比較する。`tests/hash-resize-workshop.test.js` は配置・探索経路・予測と保存を検査する。一般の衝突分布、削除、償却計算量や実装性能は評価しない。

依頼1343は1342を発展させ、０〜８から異なる３鍵を選び、３棚から７棚へのコピーと再ハッシュの配置・探索経路を比較する。`tests/hash-resize-lab.test.js` は異なる３鍵の順列504通りで再ハッシュ後に全鍵を検索できることと、コピーの成功例・失敗例を検査する。一般の鍵・棚数、削除や実装性能は評価しない。

依頼1344は [MDN の文字列の区切り](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter) と [正規化](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/normalize) を参考に、３文字列の UTF-16 符号単位・符号位置・書記素クラスタを実際のブラウザ機能で比較し、正規化前後の等値を調べる。区切り機能がない環境ではその旨を表示する。`tests/grapheme-workshop.test.js` は固定文字列の個数、比較、未対応時と保存を検査する。一般の言語・表示やすべての文字列を評価しない。

原典の11cには深さ・幅優先木探索の計算量を O(log_b n) と記すが、一般の木探索では探索する節数に依存し、この値を一般保証とは扱わない。依頼369の右端を最後に調べる完全二分木では、深さが d のとき幅優先・深さ優先とも 2^(d+1)−1 個を調べる。深さ d は節数の対数程度だが、調査数は節数そのものとなる。これは反例であり、一般の探索順やグラフの計算量の証明ではない。

操作、検証、評価の範囲は[札の登録、削除、検索を正しく使えました](workshop-find-a-record-without-knowing-which-shelf-holds-it-audit.md)を参照。

操作、検証、評価の範囲は[数の表と名前の列を、正しい位置から読めました](workshop-read-the-right-value-from-a-row-column-or-string-audit.md)を参照。

操作、検証、評価の範囲は[札を外しても、残る札を前後からたどれました](workshop-unhook-a-card-without-breaking-its-neighbors-audit.md)を参照。

操作、検証、評価の範囲は[同じ場所に当たる札も、削除の後に探せました](workshop-keep-finding-keys-after-two-records-choose-the-same-slot-audit.md)を参照。

操作、検証、評価の範囲は[同じ道を、一覧と表から探せました](workshop-read-the-same-routes-from-a-list-and-a-grid-audit.md)を参照。

操作、検証、評価の範囲は[札の並びを保ちながら、木から取り出せました](workshop-choose-the-branch-and-replace-a-tree-root-audit.md)を参照。

操作、検証、評価の範囲は[三つの木で、保つ順序と形を見分けられました](workshop-choose-what-a-balanced-tree-must-keep-true-audit.md)を参照。

操作、検証、評価の範囲は[二つの場所で見つけた花の種類を比べられました](workshop-keep-one-entry-for-each-kind-of-flower-audit.md)を参照。

操作、検証、評価の範囲は[深さと幅の違いを使い、探す費用を比べられました](workshop-follow-a-tree-path-or-check-every-branch-audit.md)を参照。

操作、検証、評価の範囲は[工房の記録に合う構造と、その操作を選べました](workshop-choose-a-structure-and-follow-what-its-operations-change-audit.md)を参照。

操作、検証、評価の範囲は[探す、並べる、道を選ぶ手順を使い分けられました](workshop-show-how-the-archive-solves-search-sort-and-route-tasks-audit.md)を参照。

操作、検証、評価の範囲は[使う人と仕事の条件に合う方法を選べました](workshop-pick-an-archive-design-the-next-keeper-can-maintain-audit.md)を参照。

操作、検証、評価の範囲は[七つの手法から、例と正しい途中の操作を選べました](workshop-review-seven-specialized-ways-to-solve-archive-tasks-audit.md)を参照。

操作、検証、評価の範囲は[三つの文字から照合用の印を計算できました](workshop-follow-the-archive-mark-through-a-hash-block-audit.md)を参照。

操作、検証、評価の範囲は[二つの方式で、記録を選ぶ根拠を見分けられました](workshop-compare-two-ways-the-council-accepts-a-ledger-audit.md)を参照。

操作、検証、評価の範囲は[量子計算の三つの手法を使い分けられました](workshop-choose-the-quantum-method-that-matches-the-puzzle-audit.md)を参照。

操作、検証、評価の範囲は[繰り返す波を小さく分けて計算できました](workshop-combine-the-two-small-patterns-into-one-spectrum-audit.md)を参照。

操作、検証、評価の範囲は[候補を組み替え、谷の案を少しずつ改善できました](workshop-improve-the-valley-plan-by-combining-differences-audit.md)を参照。
