# GIT-Simulation：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 p.161。[既存調査](git-simulation.md)と依頼を照合。すべて KA Core。子項目は集計時に親と重複させない。固定例は実際のシミュレータ実装や一般的な精度を証明しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | 衝突の検出と応答 | 検証済み | 三次元球の接触を検出し、同じ質量の二球の反発を計算 |
| 1-応答 | KA Core | 衝突への応答（親１の補助行） | 検証済み | 同じ質量の二球で運動量と反発係数を使って速度を決める |
| 1a | KA Core | 符号付き距離場 | 検証済み | 三軸の差から中心との距離を求め、半径を引いて内外を判断 |
| 1b | KA Core | 球同士 | 検証済み | 三次元の中心間距離と半径の和から接触を判定 |
| 1c | KA Core | 三角形と点 | 検証済み | 平面上の条件と三角形の内側条件を分けて固定座標を判定 |
| 1d | KA Core | 辺同士 | 検証済み | 三次元線分の最短距離を比べ、投影での交差と接触を区別 |
| 2 | KA Core | ノイズによる手続き型アニメーション | 検証済み | 滑らかな勾配ノイズを計算し、時間尺度と振幅の違う成分を重ねる案を選ぶ |
| 3 | KA Core | 粒子系 | 部分 | 子項目３a〜３eの固定例を参照。粒子系全般の構築や一般的な精度・安定性は未評価。 |
| 3a | KA Core | 粒子の積分法 | 検証済み | 前進と半陰的オイラー・中点・リープフロッグの更新順、時刻、刻みを比較 |
| 3b | KA Core | 質点・ばねのネットワーク | 検証済み | 三質点の両ばねの伸びと向きから中央に働く合力を求める |
| 3c | KA Core | 位置ベースの力学 | 検証済み | 逆質量で距離の位置修正を配り、修正後の速度を求める手順を確認する |
| 3d | KA Core | 群れ等の規則 | 検証済み | 二次元の分離・整列・集合を別の近傍情報で求め、重みと上限で進路を決める |
| 3e | KA Core | 剛体 | 検証済み | 同じ力積でも作用点で回転が変わることを重心速度と角運動量で確かめる |
| 4 | KA Core | 格子に基づく流体 | 部分 | 213・850・856で移流と圧力投影の固定例。一般の格子流体や実装は未評価。 |
| 4a | KA Core | 半ラグランジュ移流 | 検証済み | 更新地点から前の時刻へ逆追跡し、格子間の濃さを補間する |
| 4b | KA Core | 圧力投影 | 検証済み | 閉じた二マスの解析解と、実装した８×８格子で出入りの評価を行う |
| 5 | KA Core | 高さ場 | 部分 | 215・852で地形の輸送と水面の波の固定例。一般の高さ場や浅水方程式全体は未評価。 |
| 5a | KA Core | 高さ場の地形輸送・侵食 | 検証済み | 侵食・水による輸送・堆積を閉じた量の移動として計算し、次の地形を判断する |
| 5b | KA Core | 水面の波紋・浅水 | 検証済み | 波動方程式の１次元差分と、浅水の区画での水の流量保存を区別する |
| 6 | KA Core | L システム・空間占有・ライフゲーム | 検証済み | 三つの局所規則をそれぞれ計算し、使う形・近傍・更新法を比較する |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 代替と限界 |
|---|---|---|---|---|
| 1 | KA Core | ニュートン力学に基づく粒子の実装 | ゲーム内の代替評価を検証済み | 固定の力から加速度を得て位置と速度の更新を組み立て、安定性の検査方法を選ぶ |
| 2 | KA Core | 水しぶき等の軌道に関する流体シミュレーション法を比較 | ゲーム内の代替評価を検証済み | 独立した弾道粒子、格子の流体、PIC・FLIPの転送を現象と評価軸に対応させる |
| 3 | KA Core | 操作可能な煙のソルバーを実装 | ゲーム内の代替評価を検証済み | 煙の追加と風を操作し、速度と濃さの移流、浮力、投影の処理順と検証方法を選ぶ |

各模型の出典・仮定と限界は[既存調査](git-simulation.md)を参照。

依頼209の一定加速度の試行では、[Princeton の運動方程式の講義](https://www.cs.princeton.edu/courses/archive/spr12/cos426/notes/cos426_s12_lecture19_dynamics.pdf)を参考に、１次元・一定加速度２の粒子に１秒刻みの中点法を使う。中点速度は各刻みの古い速度に１を足した値で、１秒後の位置・速度は１・２、２秒後は４・４。この設定では厳密解と一致するが、この結果は一般の誤差・安定性を証明しない。実コードの作成も未評価。

依頼209にはさらに位置依存の加速度 `a = −x`、初期位置１・速度０、１秒刻みの例がある。前進オイラー法では位置・速度が (１,−１)、(０,−２)、中点法では (0.5,−１)、(−0.75,−１) と変化する。中点法は中点の位置から加速度を再計算する。２秒後の厳密解 `(cos 2, −sin 2)` は約 (−0.416,−0.909) で、この設定では中点法の両値が近い。これは一般の刻みや力で常に中点法が正確であることや、長時間の安定性を示さない。

同じばねに [リープフロッグの速度 Verlet 形式](https://andrewcumming.github.io/phys512-2023/symplectic.html)も使用する。半刻みの速度更新、位置更新、新位置での半刻みの速度更新を行い、位置・速度は１秒後 (0.5,−0.75)、２秒後 (−0.5,−0.75)。この１質点・２刻みだけでは一般の精度や安定性を評価しない。

操作、検証、評価の範囲は[丸い荷物が触れたときの跳ね返りを調べよう](workshop-judge-when-round-cargo-touches-and-predict-its-rebound-audit.md)を参照。

操作、検証、評価の範囲は[上から交差して見える糸は、本当に触れているか確かめよう](workshop-see-whether-a-point-or-two-edges-really-touch-in-three-dimensions-audit.md)を参照。

操作、検証、評価の範囲は[旗を毎回同じように、なめらかに揺らそう](workshop-make-a-flag-move-with-repeatable-and-smooth-gradient-noise-audit.md)を参照。

操作、検証、評価の範囲は[水滴の位置を、時間の進め方を変えて求めよう](workshop-calculate-a-moving-particle-with-three-update-orders-audit.md)を参照。

操作、検証、評価の範囲は[ばねを張った布の力と、布の長さの直し方を調べよう](workshop-balance-spring-forces-and-restore-the-distance-between-cloth-pins-audit.md)を参照。

操作、検証、評価の範囲は[谷の鳥がぶつからず、群れの向きを変えられるようにしよう](workshop-guide-a-flock-with-three-local-steering-rules-audit.md)を参照。

操作、検証、評価の範囲は[ランタンのどこを押すと回るか調べよう](workshop-move-a-rigid-lantern-and-calculate-its-twist-audit.md)を参照。

操作、検証、評価の範囲は[霧の行き先を逆にたどり、水滴の軌道と比べよう](workshop-follow-a-smoke-grid-backward-and-compare-a-falling-water-drop-audit.md)を参照。

操作、検証、評価の範囲は[格子の流れを直し、舞台の煙を動かそう](workshop-move-smoke-through-a-grid-and-correct-the-flow-in-each-cell-audit.md)を参照。

操作、検証、評価の範囲は[斜面を削った砂がどこへ移るか調べよう](workshop-carry-sediment-down-a-heightfield-and-check-what-was-deposited-audit.md)を参照。

操作、検証、評価の範囲は[波紋が隣へ伝わる高さと、水の出入りを計算しよう](workshop-advance-a-ripple-and-keep-track-of-water-flowing-between-cells-audit.md)を参照。

操作、検証、評価の範囲は[枝と小さな庭が育つ三種類の規則を試そう](workshop-grow-branches-and-step-a-cell-garden-using-local-rules-audit.md)を参照。
