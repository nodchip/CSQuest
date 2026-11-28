# GIT-Modeling：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.158–159。すべて KA Core。[追跡方法](coverage-status.md)に従い、原典の子項目と例示学習成果を区別する。既存模型の前提と検査は [記録](git-modeling.md) を参照。固定例の操作は一般の形状やモデリングツールを実装する能力を直接評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | 二次元図形の交差・近接判定 | 検証済み | 有限線分の交差、不交差、共線区間と、内外の最近点を数値で判断 |
| 2 | KA Core | 曲面の表現とモデル | 部分 | 142・145・722・1174の限られた２次元例と空間分割。一般の曲面モデルは未評価。 |
| 2a | KA Core | 曲面の分割 | 検証済み | 四角の三角形分割、立方体の面の共有、法線の向きを判定 |
| 2b | KA Core | メッシュ表現・平滑化・生成 | 検証済み | 点からのデローニー・等値面からの三角形・頂点平均による平滑化を比較 |
| 2c | KA Core | パラメトリックな多項式曲線・曲面 | 検証済み | tとu,vから多項式曲線・曲面上の座標を計算 |
| 2d | KA Core | 曲線・曲面の陰的表現 | 検証済み | ゼロになる等式と定義域で曲線・曲面の点を判定 |
| 2e | KA Core | 空間分割 | 検証済み | ３次元の８分割から点の入る二箱と省ける箱を求める |
| 3 | KA Core | 体積の表現とモデル | 部分 | 143・723・1174の固定模型。143で立方体・球の各27標本点の集合演算。一般の体積表現や連続境界は未評価。 |
| 3a | KA Core | ボリューム・ボクセル・点表現 | 検証済み | 点群、格子の値、補間した体積の情報を区別 |
| 3b | KA Core | 符号付き距離場 | 検証済み | 球の符号付き距離と、集合演算後の符号と正確な距離の違いを判断 |
| 3c | KA Core | 疎なボリューム | 検証済み | 密と階層を比較し、既定の背景と負担、OpenVDB の考え方を判断 |
| 3d | KA Core | CSG 表現 | 検証済み | 立方体と球の和、共通、差を標本の集合と式で比較 |
| 4 | KA Core | 手続き的な表現とモデル | 部分 | 1175で有限段の曲線と枝分かれ。一般の手続き的な形状は未評価。 |
| 4a | KA Core | フラクタルの手続き表現 | 検証済み | 置換で増えるコッホ曲線の本数と長さを計算 |
| 4b | KA Core | L システム | 検証済み | 並行書き換えと、描画の括弧で位置・向きを保存して戻す処理を選ぶ |
| 5 | KA Core | 多重解像度モデリング | 検証済み | 投影後の誤差の上限と三角形数から距離別の詳細度を判断 |
| 6 | KA Core | 走査・写真測量などからの復元 | 検証済み | レーザー走査と写真の対応、走査どうしの位置合わせ、見えない部分を区別 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | 陰的・パラメトリックな曲線・曲面の比較 | ゲーム内の代替評価を検証済み | 曲線と曲面を両表現で読み、生成と点検に使い分ける |
| 2 | KA Core | 曲面分割による多面体モデルの作成 | ゲーム内の代替評価を検証済み | 六つの面から三角形、共有頂点・辺と外向き法線を固定選択で組み立てる |
| 3 | KA Core | 陰的曲面からメッシュを作成 | ゲーム内の代替評価を検証済み | 四面体の辺から交点を補い、一つの三角形と隣接セルの共有を組み立てる代替 |
| 4 | KA Core | 手続き的手法でフラクタルや地形を作成 | ゲーム内の代替評価を検証済み | 線の置換と世代、枝の書き換えの結果を固定操作で作る代替 |
| 5 | KA Core | レーザー走査点からメッシュを作成 | ゲーム内の代替評価を検証済み | 実測点の局所投影と三角形の索引、元の３次元頂点への復帰を固定操作で選ぶ代替 |
| 6 | KA Core | 基本立体による CSG モデルを作成 | ゲーム内の代替評価を検証済み | 基本立体の内外から三つの合成と対応する符号式を選ぶ代替 |
| 7 | KA Core | 方式の時間・空間計算量と画像品質を比較 | ゲーム内の代替評価を検証済み | 表面、密な体積、手続き表現について保存量、生成・描画費用、質と見え方を比較 |

関連検査には `tests/bezier.test.js`、`tests/tessellation.test.js`、`tests/shape-csg.test.js`、`tests/ray-bounds.test.js` がある。各固定模型に限った検査であり、原典の全範囲を証明しない。

依頼1174は [Stanford の空間分割の解説](https://graphics.stanford.edu/papers/tpurcell_thesis/tpurcell_thesis_lowres.pdf)を参考に、1173の３つの値を含む固定の３次元格子を８分割し、空でない領域を再分割する。`tests/sparse-octree.test.js` は64点の一対一の座標対応、占有、保存と達成を検査。ノード数はバイト数ではなく、透明性は転送関数に依存する。723の距離場は `tests/signed-distance.test.js` の格子と境界までの距離で確認した。

依頼1175は [Prusinkiewicz の L システムの図形への応用](https://algorithmicbotany.org/papers/graphical.gi86.html)を参考に、F の同時書換えとタートル描画、枝の保存・復元を操作する。コッホ曲線は線分長を世代ごとに３分の１にする。`tests/lsystem-garden.test.js` は各世代の本数、両端、分岐の復帰と保存・達成を検査する。有限段・固定規則の模型であり、極限や実植物を検証しない。

依頼1179では手前・奥の各形状について詳細度を２段階から選び、仮定した三角形数と合計を比べる。実際に異なる解像度のメッシュを生成・表示せず、三角形数から処理時間や画質は保証できない。詳細と検証は [GIT-Immersion の記録](coverage-git-immersion.md)を参照。

依頼723は [Carnegie Mellon: Marching Squares](https://15462.courses.cs.cmu.edu/fall2015/article/8) を参考に、１マスの四隅の値を −１・＋１ として、辺の線形補間で０になる交点を求める。16通りの符号配置と保存・再挑戦を検査し、交点が２つのときだけ直線で結ぶ。４辺に交点がある対角配置は接続が曖昧なため、この模型では接続しない。一般の補間値・隣接セル・格子点上の０・実際の３次元曲面メッシュは対象外。

依頼143の追加課題は [MIT: Computational Geometry](https://ocw.mit.edu/courses/2-158j-computational-geometry-spring-2003/d64e5ea96af50644936365c71c26eeeb_lecnotes1_fixed.pdf) の立体と集合演算を参考に、立方体 [0,1]³ と中心 (1,1,1)、半径１の球について、各座標が０・１・２の27点を３層で調べる。形の境界を含め、和・共通部分・両方向の差を選ぶ。集合演算の点ごとの結果と12層の判定、保存を検査した。これは限定的な標本点の分類で、連続立体の境界生成やモデリングソフトの利用を評価しない。

依頼723の四面体の課題は [TU Delft: 等値面抽出](https://3d.bk.tudelft.nl/courses/backup/geo1004/2020/data/handout7.1.pdf) を参考に、四隅の −１・＋１ を線形に補間し、０になる辺の中点を三角形に結ぶ。四角形になる場合は対角線で２枚に分ける。16配置の辺、交点、三角形数と接続を検査した。１四面体の例であり、一般の値、面の向き、隣接セルの接合、曲面全体の品質は評価しない。

同じ依頼の隣接する２四面体の課題では、共有する３辺の交点と各セルの三角形を求め、同じ辺上の交点を一つとして数える。[Jülich Supercomputing Centre の報告](https://www.fz-juelich.de/en/jsc/education/master-students/guest-student-programme/2012-guest-student-programme/2012-proceedings/%40%40download/file) は共有辺の交点の重複を指摘している。32配置で共通辺と三角形の参照を検査した。固定された２セル・±１の模型で、多数セルや面の向き、一般の値、全体の品質は評価しない。

さらに１本の辺について、両端の値をそれぞれ −３・−２・−１・１・２・３ から選び、線形補間で０になる割合を求める。[Carnegie Mellon の等値線の教材](https://15462.courses.cs.cmu.edu/fall2015/article/8)を参考に、異符号ならＡの絶対値を両端の絶対値の和で割り、同符号なら交点なしとする。36通りと両端を反転した場合の整合性を検査した。辺の端点が０の場合、非線形補間、異なる値を用いた３次元メッシュ生成は対象外。

操作、検証、評価の範囲は[交わる線と、一番近い位置を見つけた](workshop-find-segment-crossings-and-nearest-points-on-the-workshop-floor-audit.md)を参照。

操作、検証、評価の範囲は[三角形で六つの面を張り、立方体を作った](workshop-tessellate-six-faces-and-orient-the-triangles-outwards-audit.md)を参照。

操作、検証、評価の範囲は[同じ値の境目を三角形で張り、輪郭を残した](workshop-mesh-an-implicit-surface-and-smooth-the-result-without-losing-its-border-audit.md)を参照。

操作、検証、評価の範囲は[曲線と曲面を、点を作る式と条件を調べる式で表した](workshop-represent-the-same-curve-and-surface-with-parameters-or-an-equation-audit.md)を参照。

操作、検証、評価の範囲は[値のある箱だけを細かく記録した](workshop-store-point-samples-and-voxels-in-a-sparse-spatial-hierarchy-audit.md)を参照。

操作、検証、評価の範囲は[立方体と球から、重なる形やくり抜いた形を作った](workshop-classify-points-by-signed-distance-and-combine-solid-shapes-audit.md)を参照。

操作、検証、評価の範囲は[簡単な規則を繰り返し、細かい曲線と枝を作った](workshop-grow-a-finite-fractal-and-restore-branch-positions-in-an-l-system-audit.md)を参照。

操作、検証、評価の範囲は[見る距離に合わせて塔の細かさを選んだ](workshop-choose-mesh-detail-from-screen-error-and-compare-modeling-costs-audit.md)を参照。

操作、検証、評価の範囲は[実際の走査点をつなぎ、測れなかった場所を残した](workshop-build-a-small-surface-from-real-laser-scan-points-audit.md)を参照。
