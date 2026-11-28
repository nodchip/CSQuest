# GIT-Rendering：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.157–158。すべて KA Core。[追跡方法](coverage-status.md)に従う。既存模型の詳細と検査は [記録](git-rendering.md) を参照。ゲーム内の操作は実際の描画プログラムを書く能力を直接評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | 物体とシーンのモデリング | 部分 | 26・83・637の固定図形と親子変換。一般の物体表現・シーン構築は未評価。 |
| 1a | KA Core | ポリゴン・パラメトリック等の物体表現 | 検証済み | 多角形の頂点と曲線の制御点、曲線の中間と近似を比較 |
| 1b | KA Core | アフィン・座標系の変換 | 検証済み | 局所座標から世界座標への回転・移動、順序、同次座標を判定 |
| 1c | KA Core | シーングラフ | 検証済み | 台座、腕、灯と別の枝で親変換が伝わる先を計算 |
| 2 | KA Core | カメラと投影のモデリング | 部分 | 64・636で固定点の投影と横移動を比較。一般の姿勢や投影モデルは未評価。 |
| 2a | KA Core | ピンホールカメラ・相似三角形・投影 | 検証済み | 穴から仮想の面までの距離と、点の奥行きの比から像の横位置と高さを選ぶ。 |
| 2b | KA Core | カメラモデル | 検証済み | 正面の面への透視と平行投影を比べ、面の距離、カメラの場所と90度の向きを選んで像を確かめる。 |
| 2c | KA Core | 射影幾何 | 検証済み | 同じ光線上で尺度だけ異なる点は同じ像になる。庭の平行な２辺の像が消失点へ近づくことを確かめる。 |
| 3 | KA Core | 放射測定と光のモデル | 部分 | 1258・1259で一様な代表値を使う固定近似。一般の放射輸送や積分は未評価。 |
| 3a | KA Core | 放射測定 | 検証済み | 輝度・照度・束と面積・立体角・余弦を計算で区別 |
| 3b | KA Core | レンダリング方程式 | 検証済み | 二領域の反射、放出・遮蔽と、間接光・半球積分の関係を数で判定 |
| 3c | KA Core | 自然界での放出・散乱等 | 検証済み | 発光・反射・空気中の散乱を光の経路で判断 |
| 4 | KA Core | レンダリング | 部分 | 83・641・871等の固定例。一般の描画手法や API の実装は未評価。 |
| 4a | KA Core | 三角形のラスタ化 | 検証済み | 辺の向きと中心の位置で判定する。共有辺が二重に塗られる場合と、上側・左側の規則で１回ずつ塗る場合を試す。 |
| 4b | KA Core | シェーダーを用いる API による描画 | 検証済み | 実WebGLの頂点・索引・頂点／フラグメントシェーダーを割り当てる |
| 4c | KA Core | 可視性・遮蔽と解決方法 | 部分 | 506・641で深度比較と視線交差、869で描画順序と深さ判定を比較。一般の３次元・透過は未評価。 |
| 4d | KA Core | テクスチャの縮小・拡大 | 検証済み | 最近傍と二線形補間、縮小、ミップレベル間補間を数値で比較 |
| 4e | KA Core | 描画への空間データ構造の適用 | 検証済み | 境界体積階層の枝刈りと、近い実交点を使う探索、準備更新の費用を判定 |
| 4f | KA Core | レイトレーシング | 検証済み | 符号付き距離から最初の交点を選び、影・反射へ向かうレイを区別 |
| 4g | KA Core | 標本化・アンチエイリアス | 検証済み | 中心だけで塗る場合と４点で被覆率を出す場合を比較する。時刻の標本で異なる波形が同じ記録となる例も扱う。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | 光輸送の問題を説明・図示 | ゲーム内の代替評価を検証済み | 光源→相互作用→観測を固定経路で構成し、方向・角度・面積を説明 |
| 2 | KA Core | 基本的な描画パイプラインを説明 | ゲーム内の代替評価を検証済み | 頂点の変換、ラスタ化、色、深さの順と役割を選ぶ |
| 3 | KA Core | 前方・後方レンダリングを比較 | ゲーム内の代替評価を検証済み | 光から追う方法と画素から探す方法の開始点、経路、利点を比較 |
| 4 | KA Core | ２次元図形を表示するプログラムを作成 | ゲーム内の代替評価を検証済み | 固定の描画パスを作る命令順を選び、実際のCanvasの２次元表示を確認する代替 |
| 5 | KA Core | ３次元モデルを表示するプログラムを作成 | ゲーム内の代替評価を検証済み | バッファ・索引・シェーダーを固定選択で準備し、描いた立方体を見る代替 |
| 6 | KA Core | 相似三角形から透視投影を計算 | ゲーム内の代替評価を検証済み | 代替評価。奥行き２と８を使い、横と縦の位置を z で割る二つの結果を選ぶ。自由な計算や導出は評価外。 |
| 7 | KA Core | ２・３次元の点にアフィン変換を適用 | ゲーム内の代替評価を検証済み | ２次元と３次元の固定点に90度回転と移動を順に計算 |
| 8 | KA Core | ２次元変換を３次元へ拡張 | ゲーム内の代替評価を検証済み | 奥行き・回転軸・行列の大きさ・点と方向を選ぶ固定操作 |
| 9 | KA Core | テクスチャ・標本化・アンチエイリアスの定義と例 | ゲーム内の代替評価を検証済み | 表面への対応、点で標本化する条件、平均とレベル間補間で誤った見え方を抑える例を選ぶ |
| 10 | KA Core | 可視性についてレイトレーシングとラスタ化を比較 | 部分 | 641で２線分の投影と視線交差を比較。一般の３次元と性能は未評価。 |
| 11 | KA Core | ２次元変換・クリッピングを行うプログラムを作成 | ゲーム内の代替評価を検証済み | 並進、枠との交点、中の区間を描く固定処理を順に組む代替 |
| 12 | KA Core | 頂点バッファ・シェーダーを使う実時間描画を実装 | ゲーム内の代替評価を検証済み | 角度と深さ設定で実際にフレームを再描画し、頂点バッファを再利用する手順を選ぶ代替 |
| 13 | KA Core | 描画手法を比較 | ゲーム内の代替評価を検証済み | ラスタ化、交点からの描画、経路標本化で表せるものと計算の特徴を比較 |
| 14 | KA Core | カメラ変換とモデル変換を比較 | ゲーム内の代替評価を検証済み | 代替評価。模型ひとつとカメラを別々に動かし、二つの像のどこが変わるか判断する。自由な比較は評価外。 |

関連検査には `tests/raster.test.js`、`tests/scene-hierarchy.test.js`、`tests/texture-filter.test.js`、`tests/render-pipeline.test.js`、`tests/transform-space.test.js`、`tests/visibility-paths.test.js` がある。各固定模型の範囲を検査し、一般的な描画や実装能力の証明ではない。

依頼1258は [Physically Based Rendering の光輸送方程式](https://pbr-book.org/4ed/Introduction/Photorealistic_Rendering_and_the_Ray-Tracing_Algorithm)と[放射測定の積分](https://pbr-book.org/4ed/Radiometry%2C_Spectra%2C_and_Color/Working_with_Radiometric_Integrals)を参考に、各１ sr の２領域の代表値と一定 BRDF を用いた粗い数値近似を扱う。`tests/rendering-equation.test.js` は５条件の寄与と合計、誤答・復元を検査する。残りの方向は入射光０と仮定し、一般の積分、複雑な材質、スペクトル、間接光の計算と実装は扱わない。

依頼1259は [Physically Based Rendering の放射測定](https://pbr-book.org/4ed/Radiometry%2C_Spectra%2C_and_Color/Radiometry)を参考に、一様な代表値と一定の余弦による近似で、面積・方向の広がり・角度・放射輝度を変えて放射照度と放射束を比較する。`tests/radiometry-lantern.test.js` は全16組合せ、５比較、誤答と復元を検査する。一般の分布の積分、実測、距離による立体角の変化、スペクトルや測光は扱わない。

依頼638の追加課題は [Khronos glTF 仕様の標本化](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html) を参考に、４×４画像の２×２平均による縮小と、中央位置での各レベル内の線形補間・レベル間の補間を操作する。詳細度０・0.5・１の３条件と保存・再挑戦を検査した。縮小方法は教材上の仮定で、一般の画像、実装の精度、色空間、詳細度の自動選択や異方性フィルタは未評価。

依頼 `garden-sampling-studio` の操作、検証、評価の範囲は[花の形と灯りを記録する](garden-sampling-studio-audit.md)を参照。

依頼 `garden-viewing-geometry` の操作、検証、評価の範囲は[庭をいろいろな場所から写す](garden-viewing-geometry-audit.md)を参照。

操作、検証、評価の範囲は[頂点と曲線の形を、画面に描く順を組んだ](workshop-build-two-dimensional-shapes-from-points-and-curve-controls-audit.md)を参照。

操作、検証、評価の範囲は[回転と移動を、平面と立体に順に使った](workshop-rotate-and-translate-shapes-in-two-and-three-coordinate-dimensions-audit.md)を参照。

操作、検証、評価の範囲は[親の動きを伝え、窓から見える線だけを残した](workshop-pass-parent-motion-to-a-lamp-and-clip-lines-to-the-window-audit.md)を参照。

操作、検証、評価の範囲は[灯から届く光の道と測る量を区別した](workshop-trace-light-through-emission-reflection-and-scattering-audit.md)を参照。

操作、検証、評価の範囲は[二つの方向から来た光と、面が出す光を合わせた](workshop-add-emission-and-two-reflected-light-directions-audit.md)を参照。

操作、検証、評価の範囲は[頂点とシェーダーをつないで立方体を描いた](workshop-assemble-webgl-buffers-and-shaders-and-rotate-a-model-audit.md)を参照。

操作、検証、評価の範囲は[見る側と光の側からたどる描画を比べた](workshop-find-the-first-ray-hit-and-compare-rendering-directions-audit.md)を参照。

操作、検証、評価の範囲は[遠くの模様を保ち、近くの画素のつなぎ方を比べた](workshop-sample-a-texture-up-close-and-blend-mipmap-levels-at-a-distance-audit.md)を参照。

操作、検証、評価の範囲は[大きな箱で光が通らない候補を先に省いた](workshop-skip-enclosed-objects-that-cannot-be-the-first-ray-hit-audit.md)を参照。
