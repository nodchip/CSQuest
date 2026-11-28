# GIT-Shading：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.159–160。全トピックと成果は KA Core。[追跡方法](coverage-status.md)に従い、親と子を重複して完成率に数えない。固定模型は実際のレンダラーの制作・性能を評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1a | KA Core | 分布レイトレーシング・パストレーシング | 検証済み | 複数条件の標本と反射光路を区別し、重要度標本の重みを計算 |
| 1b | KA Core | フォトンマッピング | 検証済み | 光源からの記録と密度推定を分け、半径と面積から光量を比較 |
| 1c | KA Core | 双方向パストレーシング | 検証済み | 両側の部分経路、遮蔽、同じ光路での２方法の均衡重みを判定 |
| 1d | KA Core | メトロポリス光輸送 | 検証済み | 対称提案の採用率、拒否時の保持、目標分布と連続標本の相関を判断 |
| 2a | KA Core | 時間とモーションブラー | 検証済み | 露光四標本・薄いレンズ二距離・二波長帯の条件を比較 |
| 2b | KA Core | レンズ位置と焦点 | 検証済み | 薄いレンズで二物体距離から像75 mm/60 mmを求め、板や開口の効果を判定 |
| 2c | KA Core | 波長と色 | 検証済み | 二波長帯の照明と材質から反射光を比較し、連続スペクトルの扱いを判断 |
| 3 | KA Core | シャドウマッピング | 検証済み | 光源の座標・深さ比較・バイアスと影の欠落を数値で判断 |
| 4 | KA Core | 遮蔽カリング | 検証済み | 画面上の範囲と奥行きから完全に隠れる対象を省く |
| 5 | KA Core | BSDF とマイクロファセット | 検証済み | 粗さ・遮り・Fresnel 項を分けて反射と透過を理解する |
| 6 | KA Core | 表面下散乱 | 検証済み | 入射点と出射点を別々に記録し、反射・内部散乱・吸収を見分ける |
| 7 | KA Core | 面光源 | 検証済み | 面の標本ごとに遮蔽を調べ、半影の相対的な明るさを求める |
| 8 | KA Core | 階層的深度バッファ | 検証済み | 子タイルから最大深度を集約し、粗い階層での保守的な判定を選ぶ |
| 9 | KA Core | 画像ベースレンダリング | 検証済み | 奥行きに基づく再投影を計算し、元の視点から見えなかった場所を区別する |
| 10 | KA Core | 非写実的描画 | 検証済み | 球の連続的な明暗を三段階に変換し輪郭線を重ねる |
| 11 | KA Core | リアルタイム描画 | 検証済み | 目標更新周波数からフレーム予算を決め、別場面の測定と区別する |
| 12 | KA Core | GPU アーキテクチャ | 検証済み | 同じ命令を処理するレーンとメモリ読み取りのまとまりを性能に結び付ける |
| 13 | KA Core | 視覚順応、ノイズ感度、ちらつき融合 | 検証済み | 明るさへの順応、背景ノイズによる輪郭の見づらさ、明滅が連続して見える条件を記録から判断する |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | レンダリング方程式の解の推定を説明 | ゲーム内の代替評価を検証済み | 有限の光路の寄与と選択確率で、積分を推定する仕組みを説明する選択 |
| 2 | KA Core | 完全性・一致性・不偏性を議論 | ゲーム内の代替評価を検証済み | 支持の不足、不偏な期待値、独立標本での一致性、有限回の誤差を判断 |
| 3 | KA Core | シェーディングの帯域・計算量の分析 | ゲーム内の代替評価を検証済み | 同じ解像度と表示速度について転送と算術負荷を別々に計算する |
| 4 | KA Core | 描画 API でシェーディングを実装 | ゲーム内の代替評価を検証済み | 描画された固定のトゥーンシェーダーに対し明暗と輪郭の処理を選ぶ |
| 5 | KA Core | 芸術的技法を描画で実現する方法 | ゲーム内の代替評価を検証済み | 照明の段階化と境界の別処理を選ぶ |
| 6 | KA Core | 画像から描画技法を見分ける方法 | ゲーム内の代替評価を検証済み | 色の帯と輪郭を手掛かりに候補を挙げ、作者の工程までは判定できないことを判断 |
| 7 | KA Core | 画素単位の描画プログラム | ゲーム内の代替評価を検証済み | 各画素で使う分岐と上書きの優先順位を選ぶ |
| 8 | KA Core | BRDF・反射・屈折を用いたレイトレーサ | ゲーム内の代替評価を検証済み | 三つの計算を選び、交点での光線分岐を組み立てる |

関連検査は `tests/shadow-rays.test.js`、`tests/shadow-map.test.js`、`tests/ray-bounds.test.js`、`tests/area-light.test.js`、`tests/light-estimator.test.js`、`tests/path-sampling.test.js`、`tests/microfacet-mirrors.test.js`、`tests/subsurface-walk.test.js`、`tests/thin-lens-focus.test.js`、`tests/photon-map.test.js`、`tests/bidirectional-path.test.js`、`tests/metropolis-light.test.js`、`tests/spectral-metamer.test.js`、`tests/toon-shading.test.js`、`tests/render-pipeline.test.js`、`tests/depth-buffer.test.js`、`tests/hierarchical-depth.test.js`、`tests/motion-exposure.test.js`。各模型の範囲に限る。

操作、検証、評価の範囲は[光の道を標本にして、届く光の量を見積もった](workshop-estimate-light-transport-from-sampled-paths-and-check-its-guarantees-audit.md)を参照。

操作、検証、評価の範囲は[光の記録を近くで集め、漏れた明かりを見積もった](workshop-record-photon-hits-and-compare-two-gather-radii-audit.md)を参照。

操作、検証、評価の範囲は[見る側と光の側の道をつなぎ、同じ光を数え直した](workshop-connect-light-and-camera-subpaths-and-weight-shared-routes-audit.md)を参照。

操作、検証、評価の範囲は[明るい光の道を多く調べながら、別の道も残した](workshop-follow-a-metropolis-chain-of-light-paths-and-count-rejections-audit.md)を参照。

操作、検証、評価の範囲は[撮る時間、レンズ、光の波長でどう見えるか調べた](workshop-see-what-exposure-focus-and-wavelength-change-in-a-picture-audit.md)を参照。

操作、検証、評価の範囲は[光が先に見た面を使って影を選んだ](workshop-check-shadow-map-depths-with-a-bias-that-does-not-erase-real-shadow-audit.md)を参照。

操作、検証、評価の範囲は[奥行きの地図で隠れる荷物を調べよう](workshop-skip-only-objects-hidden-by-every-depth-in-a-tile-audit.md)を参照。

操作、検証、評価の範囲は[ガラス飾りで反射する光と通る光を追おう](workshop-follow-reflected-and-refracted-rays-through-a-glass-ornament-audit.md)を参照。

操作、検証、評価の範囲は[ろうの花に広がる光とやわらかい影を描こう](workshop-trace-light-inside-wax-and-check-the-edge-of-a-soft-shadow-audit.md)を参照。

操作、検証、評価の範囲は[二枚の絵から橋を別の場所で眺めよう](workshop-synthesize-a-view-and-mark-places-absent-from-both-images-audit.md)を参照。

操作、検証、評価の範囲は[同じ球を三段階の明暗と輪郭線で描こう](workshop-paint-a-cel-shaded-ball-with-three-bands-and-an-outline-audit.md)を参照。

操作、検証、評価の範囲は[灯りの絵が次の表示に間に合うか調べよう](workshop-estimate-the-frame-time-and-memory-traffic-of-a-lantern-shader-audit.md)を参照。

操作、検証、評価の範囲は[工房の灯りが変わっても読める案内を選ぼう](workshop-choose-a-still-lantern-display-that-can-be-read-in-light-and-dark-audit.md)を参照。
