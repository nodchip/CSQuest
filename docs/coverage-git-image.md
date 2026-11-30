# GIT-Image：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.163–164。全トピックと成果は KA Core。[追跡方法](coverage-status.md)に従い、親子を重複して完成率に数えない。画像・数値の固定例は実画像全般やプログラムを書く能力を評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | 形態学的操作 | 部分 | 139・140・144・232などの固定例を参照。一般の画像・構造要素や実際の輪郭推定は未評価。 |
| 1a | KA Core | 連結成分 | 検証済み | ４近傍と８近傍の探索、未訪問画素、角の接触を照合する |
| 1b | KA Core | 膨張 | 検証済み | 構造要素の中に１があると１になることを使い、実画像の処理で膨らむ方向を照合する |
| 1c | KA Core | 収縮 | 検証済み | 十字と四角の近隣、範囲外0、すべて１を確認して残る点を判断する |
| 1d | KA Core | 面積・周長・重心など | 検証済み | 画素集合の面積・外周・重心を同じ座標と辺の定義で計算する |
| 2 | KA Core | 色ヒストグラム | 部分 | 724で灰色値の画素数と伸張、４画素の RGB 各成分の画素数を操作。一般の画像は未評価。 |
| 2a | KA Core | 色ヒストグラムの表現 | 検証済み | 同じ周辺分布で組の分布が異なることを照合 |
| 2b | KA Core | 正規化によるコントラスト強調 | 検証済み | 端の値の基準、線形伸張、外れ値と範囲外の扱いを判断 |
| 3 | KA Core | 画像の強調 | 部分 | 141・725・808・809等の空間・周波数の固定例。一般の画像やフィルタは未評価。 |
| 3a | KA Core | 畳み込み | 検証済み | 非対称の窓で反転と相互相関を区別し符号を求める |
| 3b | KA Core | ガウス等によるぼかし | 検証済み | 正規化された二次元の窓を一様平均と比較し、二方向に分ける方法を確認 |
| 3c | KA Core | ラプラシアン等による鮮鋭化 | 検証済み | ラプラシアンの符号と鮮鋭化後の値、ノイズへの影響を判断 |
| 3d | KA Core | 周波数フィルタ | 検証済み | ２次元DFTを実際に切り替え、低域・高域・平均と対を比較 |
| 4 | KA Core | 画像の復元 | 部分 | 458・727・810の固定例。一般の劣化・実画像・スペクトル推定は未評価。 |
| 4a | KA Core | ノイズ・劣化 | 検証済み | 空間の混合、加法雑音、量子化を比較し、情報の欠けを判断する |
| 4b | KA Core | インペインティング等の補完 | 検証済み | 既知の境界と欠損マスク、離散ポアソン方程式の反復と勾配による補完を比較する |
| 4c | KA Core | Wiener フィルタ | 検証済み | 実数の一周波数でぼけと雑音を含む最小二乗の倍率を計算し、単純な逆フィルタと比べる |
| 5 | KA Core | 画像の符号化 | 部分 | 110・175・221・811〜813の固定例。実画像の符号化、一般の変換や耐性は未評価。 |
| 5a | KA Core | 冗長性 | 検証済み | 色の並びと頻度を分け、連長や頻出値の圧縮に使える性質を判断する |
| 5b | KA Core | 圧縮 | 検証済み | 接頭語の重ならないハフマン符号の長さを数え、固定長とメタデータ込みの費用を比べる |
| 5c | KA Core | DCT・ウェーブレット・フーリエ変換 | 検証済み | 同じ小さな模様を余弦の直交基底、Haarの尺度、離散フーリエの周期と共役で比較する |
| 5d | KA Core | ナイキストの定理 | 検証済み | ８点の６周期と２周期の別名を比較し、間隔を広げる前の低域通過を選ぶ |
| 5e | KA Core | 透かし | 検証済み | 自作の固定画像のLSBに印を記録し、量子化による検出の限界を比較 |
| 6 | KA Core | 深層学習との関連 | 検証済み | 実データの畳み込み網について、局所窓・重み共有・プールでの形の変化と、学習前後の評価を選ぶ |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | 膨張と収縮で二値画像の縁を平滑化するプログラム | ゲーム内の代替評価を検証済み | 実装済みの二つの順序を画像へ適用し、汚れ・穴・輪郭の違いに合わせて処理を選択する |
| 2 | KA Core | 画像の色相を操作 | ゲーム内の代替評価を検証済み | 実際に描いた四色の見本で、色相の角度だけを変え、無彩色とRGB値の変化を観察する |
| 3 | KA Core | 画像への高域フィルタのプログラム | ゲーム内の代替評価を検証済み | 周波数でそのまま選ぶ処理の工程と、一定画像が０になることと合成の検査を構成する |
| 4 | KA Core | インペインティングで欠損画像を復元するプログラム | ゲーム内の代替評価を検証済み | 固定の画像で実際の反復補完を操作し、更新範囲と初期値、境界の保持、既知の見本との評価を選ぶ |
| 5 | KA Core | 周波数領域の選択的フィルタの結果を評価 | ゲーム内の代替評価を検証済み | 元画像と二種類の逆変換について、残った模様と画素の範囲・表示条件を比較する |

関連検査は `tests/morphology.test.js`、`tests/components.test.js`、`tests/shape-features.test.js`、`tests/image-contrast.test.js`、`tests/image-kernel.test.js`、`tests/image-hue.test.js`、`tests/image-inpaint.test.js`、`tests/emblem-rescue.test.js`、`tests/highpass.test.js`、`tests/convolution.test.js` 等。検査は各教材が定めた模型に限る。

画像処理に関連する22件の依頼では、画素と色、分割、形態操作、フィルタ、補完を扱う。依頼728は、しきい値による分割後に収縮と膨張を組み合わせる固定例。

依頼232は [scikit-image の領域測定](https://scikit-image.org/docs/stable/auto_examples/segmentation/plot_regionprops.html)を参考に、対象画素の中心座標の平均として重心を求める。周囲は各正方形画素の対象外に接する辺の数として定義し、３画像の周囲は８・８・10、重心は列・行の順で (1.5,1.5)・(3.5,3.5)・(2.5,3)。これは格子の辺の長さであり、同ライブラリが輪郭画素の中心を結ぶ周長など、他の推定方法とは値が異なりうる。実画像の分割誤差や一般的な輪郭推定は扱わない。

依頼724は [scikit-image のヒストグラム](https://scikit-image.org/docs/0.21.x/api/skimage.exposure.html#skimage.exposure.histogram)を参考に、同じ４色を別の位置に配置した２×２画像を、赤・緑・青それぞれの値０・１・２の画素数で比較する。どちらも赤と緑は (２,０,２)、青は (３,０,１) で、成分ごとの数だけでは位置を区別できない。３値・４画素の固定例で、一般の色区間、色成分の同時分布や実画像は扱わない。

依頼724の縮小例は [MIT の画像標本化とエイリアシング](https://visionbook.mit.edu/sampling_and_aliasing.html)を参考に、周期的な８画素 (０,２,０,２,０,２,０,２) を２画素ごとに４画素へ間引く。開始位置により直接抽出は全０または全２となり、隣接２画素を平均してから抽出するとどちらも全１となる。平均はこの縞の誤った見かけを抑えるが細部も失う。１次元の固定例であり、一般の標本化定理の証明、２次元画像や実性能を評価しない。

依頼725は [MIT の線形フィルタの説明](https://visionbook.mit.edu/linear_image_filtering.html)を参考に、３×３画素の境界に、左右の重みが −１・０・１ の非対称な核と対称な核を当てる。上下左右に核を反転する畳み込みと、そのままの相互相関は、非対称な核で −４・４、対称な核でどちらも20。固定された画像内の１画素であり、一般の核、境界条件や実画像は評価しない。

依頼808は市松 [3,1;1,3] と横縞 [3,3;1,1] の２×２画像。未正規化 DFT の一様成分は８、市松の両方向成分と横縞の上下成分は４。成分を０か１で選び、逆変換は４で割る。元の81種の小さい画像に対する直接式と、２入力・全16選択の空間側の独立式を照合した。一様のみなら全て２、模様のみなら１と−１。実画像、表示のための負値の処理、一般の複素成分・境界条件は未評価。参考：[University of Edinburgh: Frequency Filters](https://homepages.inf.ed.ac.uk/rbf/HIPR2/freqfilt.htm)。

依頼809は４×４画像で、一様値３、列方向 [0,1,0,-1] と行方向 [1,-1,1,-1] を重ねる。非零の未正規化 DFT は (0,0)=48、(0,1)=−8i、(0,3)=8i、(2,0)=16。各成分を０・１で選び16で割る逆変換を、全16選択について独立した波の合成式と照合した。共役対の片方だけを残す場合に虚部が生じる。固定画像と選択で、一般画像、複素重み、実表示や境界の影響は未評価。参考：[MIT: Fourier Analysis](https://visionbook.mit.edu/image_processing_fourier.html)。

依頼810は信号 ±２ と独立な雑音 ±１ または ±３ がそれぞれ等確率の模型。観測値に一定倍率を掛け、各４通りの平均二乗誤差を比べる。信号の二乗平均４に対し雑音の二乗平均は１・９で、最小倍率はそれぞれ ４/５・４/13、最小誤差は ４/５・36/13。５候補と両場面を独立した式 ４(１−倍率)²＋雑音の二乗平均×倍率² で照合。これは単一実数成分でぼけなし・分布既知の例で、実画像の復元、PSF・スペクトルの推定や各事例での優位性を保証しない。参考：[Stanford: Wiener Filtering](https://web.stanford.edu/class/archive/ee/ee264/ee264.1072/mylecture12.pdf)。

依頼811は一様・縦縞・市松の２×２ブロックを直交正規化 DCT し、一様係数を保存、他３係数を刻み１・４・８・16で量子化する。中間値は０から離れる方へ丸める模型独自の規則。縞と市松の一様成分は20、非零の模様成分は−４。刻み８では−８へ復元され、16では０になり、ともに平均二乗誤差４だが非零係数は２・１個。81入力の変換をコサイン基底と照合し、全12条件を検査。非零係数数は実際のバイト数ではなく、JPEG の８×８、量子化表や符号化・実画像は未評価。参考：[Cornell: JPEG の DCT と量子化](https://www.cs.cornell.edu/zeno/papers/cdp/cdpsurvey.html)。

依頼811の追加模型は [Istanbul Technical University の Haar 変換](https://web.itu.edu.tr/ibayram/ehb372e/HaarDWT/)を参考に、４画素 (８,12,６,14) の隣接組を平均と差の半分に分け、２つの平均をさらに平均と差の半分に分ける。全体の平均10、組の平均の差０、左・右の細部−２・−４を得る。左だけ捨てれば (10,10,６,14)、右だけ捨てれば (８,12,10,10) に復元する。ここでの倍率は直交正規化とは異なる規約。４画素・２段階の例で、一般の画像、他のウェーブレットや実圧縮率は評価しない。

依頼812では量子化済みの２×２係数３組 [20,−4,0,0]・[20,0,0,0]・[24,0,0,−4] を扱う。一様成分の差は20・０・４、模様は (０,−４)・終端・終端・(２,−４)。受信側で元の３組を復元し、末尾の０を途中まで数えてから終端にする12通りと、誤った差・連長・途中記録を検査。７個の抽象的な印は実際のビット数を表さず、JPEG の８×８・長い連長・符号化・ヘッダーや圧縮率は未評価。参考：[Cornell: JPEG の DCT、差分と連長](https://www.cs.cornell.edu/zeno/papers/cdp/cdp_rtij96.pdf)。

依頼813は [8,12,8,12] の最下位ビットを [1,0,1,0] にして [9,12,9,12] とする固定例。そのまま、１画素のビット反転、２×２ DCT の模様を刻み８で量子化して画素を整数に丸める場合、別画像 [14,14,14,14] に既知の印を入れる場合の不一致は０・１・２・０。全256値で上位ビットの保持と変化量を検査。単純な鍵なし方式であり、一致は真正性の証明ではなく、他の透かし方式や実 JPEG の耐性を一般化しない。参考：[KIT: LSB watermarking](https://ies.iar.kit.edu/ies/download/lehre/idc/IDC-13-Dirty-Paper-Codes.pdf)、[Purdue: watermarking](https://engineering.purdue.edu/~ace/water2/digwmk.html)。

操作、検証、評価の範囲は[布の模様をつながりで分け、形の大きさを調べよう](workshop-label-the-patches-of-a-cloth-and-measure-their-shapes-audit.md)を参照。

操作、検証、評価の範囲は[紋章から点を消す方法と、穴を埋める方法を選ぼう](workshop-clean-a-speck-or-fill-a-hole-by-changing-the-order-of-binary-filters-audit.md)を参照。

操作、検証、評価の範囲は[色を数え、絵の濃淡を読み取りやすくしよう](workshop-read-color-histograms-and-stretch-contrast-without-using-outliers-audit.md)を参照。

操作、検証、評価の範囲は[四色の色相を回し、灰色が変わるか確かめよう](workshop-rotate-the-hue-of-four-pigments-and-keep-the-gray-sample-audit.md)を参照。

操作、検証、評価の範囲は[絵の窓を反転し、ぼかした場合と輪郭を強めた場合を比べよう](workshop-flip-a-filter-kernel-and-compare-blur-with-sharpening-audit.md)を参照。

操作、検証、評価の範囲は[大きな縞と細かい市松を、周波数で分けよう](workshop-separate-broad-stripes-and-a-fine-checker-pattern-by-frequency-audit.md)を参照。

操作、検証、評価の範囲は[ぼけとノイズを分け、絵の細かい部分を復元しよう](workshop-restore-a-painted-panel-without-magnifying-its-noise-audit.md)を参照。

操作、検証、評価の範囲は[欠けたモザイクの九つのマスを、周りから補おう](workshop-restore-missing-mosaic-cells-by-solving-a-discrete-poisson-problem-audit.md)を参照。

操作、検証、評価の範囲は[繰り返す色をまとめ、絵の記録を何ビット減らせるか調べよう](workshop-compress-repeated-image-values-and-count-the-cost-of-the-codebook-audit.md)を参照。

操作、検証、評価の範囲は[三つの変換で、布の模様がどの成分に現れるか比べよう](workshop-compare-cosine-wavelet-and-fourier-coefficients-for-small-patterns-audit.md)を参照。

操作、検証、評価の範囲は[布の縞を読み違えない点の数と、残る絵の印を調べよう](workshop-prevent-false-stripes-and-test-whether-a-small-authorship-mark-survives-audit.md)を参照。

操作、検証、評価の範囲は[覚えた窓で、画像の数字を見分ける流れをたどろう](workshop-follow-the-image-operations-of-a-trained-digit-recognition-model-audit.md)を参照。
