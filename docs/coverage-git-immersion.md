# GIT-Immersion：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.161–162。[既存の調査](git-immersion.md)と実装を照合。すべて KA Core。[追跡方法](coverage-status.md)に従い、子を持つ親の固有内容は「本体」として記録し、子を加算する場合は重複させない。固定模型は実機、利用者の体験や安全性を証明しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応と限界 |
| --- | --- | --- | --- | --- |
| 1 | KA Core | VR・AR・MR と没入の段階 | 検証済み | 現実の場を残す重ね合わせ、現実の座標との関係、全体を仮想に置き換える場面を比較 |
| 2 | KA Core | 没入とプレゼンスの定義・違い | 検証済み | 装置の表示・追跡条件の共通性と本人の感じ方の差を別に測る |
| 3 | KA Core | 360度映像 | 検証済み | 緯度経度に展開した方向と列の対応、継ぎ目と時間のコマを判断する |
| 4 | KA Core | 立体表示 | 部分 | 216で左右の投影を比較。実際の装置や両眼視は未評価。 |
| 4a | KA Core | 頭部装着型の立体表示 | 検証済み | 各眼の投影画像を別の光学系へ提示し、視差を確認する |
| 4b | KA Core | 立体視眼鏡 | 検証済み | 偏光と交互表示の左右分離、時刻の同期と漏れを確認する |
| 5 | KA Core | 利用者の追跡 | 検証済み | 位置の３成分と回転３自由度、センサーの観測の限界を確認する |
| 5-本体 | KA Core | 利用者の位置・姿勢の追跡 | 検証済み | 位置３成分・回転３自由度を別に扱う |
| 5a | KA Core | インサイドアウト・アウトサイドインの追跡方式 | 検証済み | 装着側カメラと外部装置の配置、遮蔽、環境の特徴を比較する |
| 5b | KA Core | 頭・体・手の追跡 | 検証済み | 頭と他の部位を区別し、用途と観測量に合わせた記録を選ぶ |
| 6 | KA Core | 動作から表示までの遅延を考慮した描画 | 検証済み | 直列の仮定で装置・更新・描画・提示を合計し、表示周期と区別する |
| 6-本体 | KA Core | 動作から表示までの遅延と時間制約 | 検証済み | センサーから発光の19msと、90 Hzの周期11.11msを別々に扱う |
| 6a | KA Core | 複数の詳細度 | 検証済み | 画面での大きさと見え方に合わせて詳細度を落とし、遅延と切り替えを検査する |
| 6b | KA Core | 画像ベース VR | 検証済み | 固定位置の画像と深度付き複数画像の視点移動の範囲を比較 |
| 6c | KA Core | 分岐映像 | 検証済み | 分かれ道の時刻と準備時間を照合し、先読みと選択を保つ待ち方を選ぶ |
| 7 | KA Core | 通信を介する分散 VR と共同作業 | 検証済み | 別々の部屋から操作する共有模型で、相手と確定状態を合わせる |
| 8 | KA Core | プレゼンスと没入に影響する要因 | 検証済み | 表示と入力の条件、装置の測定と主観、試す順の影響を分けて評価案を選ぶ |
| 9 | KA Core | ３次元の操作 | 検証済み | 物体の選択、握る状態、３軸の移動、回転と固定操作の返答を試す |
| 10 | KA Core | 医療・訓練・可視化等への応用 | 検証済み | 手術室を想定した模擬訓練、避難のシミュレーション、橋の可視化の要件と評価を比較 |
| 11 | KA Core | 没入型アプリケーションの安全性 | 部分 | 1179で障害物と動物の架空の２場面を扱う。酔いや実環境での安全評価は未確認。 |
| 11a | KA Core | 没入時の酔い | 検証済み | 古い頭部姿勢と予期しない映像運動の固定例から、表示の遅れと操作の影響を判断 |
| 11b | KA Core | 実世界を見失うことによる転倒等 | 検証済み | 障害物・境界・退出・座れる体験を実世界の見通しと対応させる |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 代替と限界 |
| --- | --- | --- | --- | --- |
| 1 | KA Core | 立体画像を作成 | ゲーム内の代替評価を検証済み | 指定の投影式と左右配置で実際の二画像を描画し、画素のずれを選ぶ |
| 2 | KA Core | AR・VR アプリを設計・作成 | ゲーム内の代替評価を検証済み | ３次元の仮想展示用プロトタイプを操作し、対象選択・編集・フィードバックの条件を選び検証する |
| 3 | KA Core | 利用者追跡の各方式の長短 | ゲーム内の代替評価を検証済み | 光・遮蔽・設置の負担・測れる範囲を条件に合わせて比較する |
| 4 | KA Core | 幾何ベースと画像ベースの VR を比較 | ゲーム内の代替評価を検証済み | 視差・隠れた領域・記録される情報の違いで表示方法を選ぶ |
| 5 | KA Core | ネットワーク環境の同期・データ一貫性の設計課題を分析 | ゲーム内の代替評価を検証済み | 同時操作の前提、順不同、再送、欠けた差分、復帰後の完全状態を判断する |
| 6 | KA Core | 手術室向け AR の仕様を作成 | ゲーム内の代替評価を検証済み | 模擬評価用の静的な仕様から、位置合わせ・失効・視界・記録・検証条件を組み立てる |
| 7 | KA Core | 没入型アプリのアクセシビリティを評価 | ゲーム内の代替評価を検証済み | 三人の課題を同じ操作目標に結び付け、入力・字幕・注意・退出について評価案を構成する |
| 8 | KA Core | 酔いの回避で制御すべき技術特性と理由 | ゲーム内の代替評価を検証済み | 表示までの遅れとばらつき、急な動き、体の感覚との差と停止操作を比較する |

216〜218 は少数の位置と距離を用いた模型であり、実際の両眼視・追跡装置・遮蔽や、快適性の測定ではない。各例の参考資料と前提は[既存の調査](git-immersion.md)を参照。

依頼1176は [Microsoft の追跡方式の説明](https://learn.microsoft.com/en-us/previous-versions/mixed-reality/enthusiast-guide/before-you-buy-faqs)を参考に、装着カメラから部屋の印と外部カメラから装着側の印の見通しを比較する。`tests/tracking-occlusion.test.js` は４条件の遮蔽、保存と達成を検査する。目印の可視性は実際の位置・姿勢の推定成功を意味せず、他のカメラ・慣性センサー・視野や照明を扱わない。

依頼1177は [Microsoft の固定視点の360度映像](https://learn.microsoft.com/en-us/windows/mixed-reality/design/coordinate-systems)を参考に、889の二つの旗を投影して幾何模型と固定視点パノラマを比較する。`tests/panorama-parallax.test.js` は再利用した座標、６条件と保存・達成を検査。回転や実映像は扱わず、複数画像・奥行きによる新視点生成を否定しない。1176の方式名はカメラの向きと混同しないようインサイドアウト・アウトサイドインと表記する。

依頼1178は [Snapshot Interpolation の状態番号と順不同の説明](https://gafferongames.com/post/snapshot_interpolation/)を参考に、固定順序で処理された二つの位置と、２台への状態通知を操作する。`tests/shared-vr-snapshots.test.js` は24種類の到着順序、仮表示、古い通知の無視、保存・達成を検査。単一の権威と完全状態を仮定し、欠落・再接続・競合解決・補間・実通信は扱わない。

依頼1179は1176・1177・1178の計算を実際に呼び出し、目印の見通し、視差と２人への順不同の通知を一つの冒険に結ぶ。`tests/vr-rescue-journey.test.js` は元の模型との一致、誤操作、通知順、再開・達成を検査。壁の移動途中の推定、実機の安全、通信欠落や一般の共同作業は扱わない。

依頼1179はさらに [Slater と Wilbur の没入とプレゼンスの整理](https://direct.mit.edu/pvar/article-pdf/6/6/603/1623151/pres.1997.6.6.603.pdf)を一例として、装置の表示能力と旅人の主観的な感覚を分類する。没入という語には異なる定義もある。架空の記述２件であり、実利用者の体験、測定や一般の要因は評価しない。

依頼1179の詳細度の模型は [Epic の LOD の説明](https://dev.epicgames.com/documentation/unreal-engine/creating-and-using-lods-in-unreal-engine)を参考に、手前と奥の像それぞれに８枚または３枚の三角形を割り当て、合計12枚以内と手前の細部維持を比較する。枚数や要件は架空の固定条件。実際のメッシュ、処理時間・遅延・視覚品質の測定は行わず、三角形数だけから性能や知覚を保証しない。

依頼1179は [PlayStation VR2 の安全説明](https://www.playstation.com/content/dam/global_pdc/en-gb/corporate/support/manuals/psvr2-docs/CFI-ZVR1_PSVR2_IM%24en-gb.pdf)を参考に、開始前の床の荷物・家具と、途中で動物が入る架空の２場面について対応を選ぶ。境界の検出は完全とは限らず、この模型の達成は実際の安全を保証しない。利用機器の説明書と現場の状況に応じた確認が必要で、酔いや実際の環境評価は扱わない。

依頼1180は [Microsoft の３軸の移動と回転](https://learn.microsoft.com/en-us/windows/mixed-reality/develop/advanced-concepts/advanced-hololens-emulator-and-mixed-reality-simulator-input)を参考に、依頼640の回転を使って格子内の物体の位置と矢印の方向を操作する。`tests/spatial-cargo-3d.test.js` は各格子・各移動の境界と壁、経路、回転・保存と達成を検査。連続的な衝突、完全な姿勢、実機操作や利用者評価は扱わない。

操作、検証、評価の範囲は[現実に重なる景色と、仮想の景色を見比べよう](workshop-compare-real-overlaid-and-fully-virtual-views-of-a-museum-audit.md)を参照。

操作、検証、評価の範囲は[展示の中にいると感じる理由を調べよう](workshop-compare-two-exhibits-and-work-out-what-affects-presence-audit.md)を参照。

操作、検証、評価の範囲は[全方向の映像を見回し、横へ動ける模型と比べよう](workshop-watch-an-all-around-recording-and-compare-moving-in-a-modeled-room-audit.md)を参照。

操作、検証、評価の範囲は[二つの目の位置から灯りを描き、奥行きを伝えよう](workshop-draw-a-left-and-right-view-and-check-the-depth-of-two-lights-audit.md)を参照。

操作、検証、評価の範囲は[頭と体と手を、必要な場所で追跡できるようにしよう](workshop-choose-which-sensors-track-a-head-body-and-hand-audit.md)を参照。

操作、検証、評価の範囲は[頭を動かしてから景色が出るまでの時間を測ろう](workshop-measure-a-view-update-from-motion-to-light-and-reduce-its-cost-audit.md)を参照。

操作、検証、評価の範囲は[分かれ道の先の映像を、どちらも用意しよう](workshop-prepare-both-branches-before-the-museum-film-reaches-a-fork-audit.md)を参照。

操作、検証、評価の範囲は[離れた展示室の二人に、同じ模型を動かしてもらおう](workshop-agree-on-a-shared-model-when-two-visitors-act-at-once-audit.md)を参照。

操作、検証、評価の範囲は[橋の部品を選び、仮想の展示台で動かそう](workshop-select-and-move-a-bridge-support-in-a-virtual-exhibit-audit.md)を参照。

操作、検証、評価の範囲は[手術室での重ね合わせを、人形を使って設計しよう](workshop-write-display-requirements-for-a-healers-synthetic-training-room-audit.md)を参照。

操作、検証、評価の範囲は[座ったままでも、同じ展示を見て操作できるか調べよう](workshop-check-whether-each-visitor-can-complete-the-same-exhibit-task-audit.md)を参照。

操作、検証、評価の範囲は[景色が急に動いたときに止められる展示にしよう](workshop-keep-an-immersive-exhibit-easy-to-stop-and-clear-of-obstacles-audit.md)を参照。
