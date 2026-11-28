# SPD-Game：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.306–308。[既存の調査](spd-game.md)と依頼を照合。すべて KA Core。子項目がある場合は親を重複して数えない。[追跡方法](coverage-status.md)の「未照合」は未実装を意味しない。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1a | KA Core | ゲームプラットフォームの発展 | 検証済み | テレビの初期の試作、CPU/GPUと持ち歩く道具、ネットや没入空間・機器の機能の共有を歴史の例から比較 |
| 1b | KA Core | 代表的なゲームプラットフォーム | 検証済み | PC・家庭用・携帯・アーケード・テレビ・モバイル・HMD/施設型・Web・IoT・クラウド配信の役割を分類 |
| 1c | KA Core | プラットフォームの特性・制約 | 検証済み | メモリや保存、CPU/GPU、帯域、電力・熱、入力と機器の違いを設計に対応 |
| 1d | KA Core | センサー・コントローラー・駆動装置 | 検証済み | キー・ポインター・ゲームパッド・タッチ・装着型・内外の姿勢追跡・振動の入出力を区別 |
| 1e | KA Core | eスポーツの環境 | 検証済み | 対戦の進行・観客・放送と実況、段階的な配信、競技や指導のデータを扱う条件を比較 |
| 2a | KA Core | CPU・GPU の構成と並列性 | 検証済み | CPUの制御、GPUの並列な計算、共有・専用の記憶、メモリ・バス・表示へ渡す経路を比較 |
| 2b | KA Core | 物理シミュレーションと描画のパイプライン | 検証済み | 状態と時間の進行から描画へ渡し、即時方式と画面の区画ごとの組立てを比較 |
| 2c | KA Core | ゲームループ・空間分割・描画範囲・衝突・物理・エージェント・生成 | 検証済み | 固定時間刻み、描く範囲と細かさ、空間分割と当たり方、行動や再現できる生成を場面に対応 |
| 2d | KA Core | 音・画像・モデル・文章等の媒体表現 | 検証済み | 画像とテクスチャ／スプライト、立体と素材、音声・字幕・会話・触覚を表現と容量へ対応 |
| 3a | KA Core | ゲーム開発言語 | 検証済み | C++、C#、Lua、Python、JavaScriptの用途の例と、対象機器・実行環境・試験の違いを選ぶ |
| 3b | KA Core | シェーダー言語 | 検証済み | GLSL/HLSLやグラフで頂点・フラグメントの仕事を表し、同じ形に対して実WebGLの色処理を切り替える |
| 3c | KA Core | 描画ライブラリ・API | 検証済み | WebGLを実行し、描画用APIと入出力・窓などを扱う道具の役割、対象機器ごとの選択を比較 |
| 3d | KA Core | 開発ツール・環境 | 検証済み | IDE、デバッガー、プロファイラー、バイナリ素材の版、開発キットやエミュレーターの役割を区別 |
| 4a | KA Core | ゲームエンジン | 検証済み | 物語用・2D文書/Canvas・3Dエンジンなどを、出力先・編集・描画・物理・ライセンスで比較 |
| 4b | KA Core | 発想・試作・反復・ビルド・試験・性能・移植・国際化・通信 | 検証済み | 元の遊びの案・短い試作、仕様の検査、ビルド、表示・言語・通信の変更と反復を選ぶ |
| 5a | KA Core | ゲームデザインの語彙・経験モデル | 検証済み | MDAのルール・遊びの行動・経験を灯りの規則、手の計画、緊張や発見の観測に対応 |
| 5b | KA Core | 利用者中心の設計・反復 | 検証済み | 参加者の観察、仮説と試作、改善、アルファ・ベータで確認する範囲や運用の意見を選ぶ |
| 5c | KA Core | ゲームのジャンル | 検証済み | 探索や物語、役割、即時の操作、計画と対戦等を、主な行動や目的から比較 |
| 5d | KA Core | 遊び手の多様性と分類 | 検証済み | 分類は傾向を考える補助とし、操作、環境、好み、多様な参加者を重ねて捉える |
| 5e | KA Core | 娯楽以外へのゲーム技術 | 検証済み | 学習や訓練、表現の用途、道の推測と模型からの学び、楽しさと評価を区別 |

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | 汎用 GPU アーキテクチャの特性 | ゲーム内の代替評価を検証済み | 独立な大数の処理、グループと分岐、演算の速さと読み書きの帯域を選択 |
| 2 | KA Core | 即時方式の描画パイプライン | ゲーム内の代替評価を検証済み | 頂点、図形の組立てと範囲の処理、ラスタライズ、フラグメント、奥行きと画面への合成を並べる |
| 3 | KA Core | 指定プラットフォームの制約 | ゲーム内の代替評価を検証済み | 架空の携帯と遠隔配信条件で、素材の容量、入力、通信、処理を選ぶ |
| 4 | KA Core | eスポーツの大規模配信 | ゲーム内の代替評価を検証済み | 複数品質・分割・目次・配信拠点を構成し、観客1,000人への帯域と元の配信を区別 |
| 5 | KA Core | 数学関数を高性能なコードへ変換 | ゲーム内の代替評価を検証済み | 固定角の正弦・余弦を一度計算して漸化式で更新し、10万回の誤差と時間の中央値を比較 |
| 6 | KA Core | 描画 API で３Ｄモデルを描く | ゲーム内の代替評価を検証済み | WebGLの実モデルで頂点・索引、ビューの角度と深さの条件を組み、描画と表示の変化を照合 |
| 7 | KA Core | シェーダーを要求に沿って変更 | ゲーム内の代替評価を検証済み | 同じ頂点と画面のまま実WebGLのフラグメントの処理を差替え、左右の読み出した色で二段になったことを確認 |
| 8 | KA Core | 仕様に沿ったゲームの実装 | ゲーム内の代替評価を検証済み | 実ブラウザー上の原作三手の試作を操作し、勝ち・時間切れ・最初からの状態と固定仕様を照合 |
| 9 | KA Core | シミュレーションの衝突検出を最適化 | ゲーム内の代替評価を検証済み | 2,048個の矩形で全組2,096,128と格子候補1,024を実測比較し、同じ1,024件と境界条件を照合 |
| 10 | KA Core | 業界標準ツールで時間・メモリ性能を評価 | ゲーム内の代替評価を検証済み | NodeのInspectorのCPUサンプリングとメモリの測定を読み、幾何配列の32768バイト、全体のヒープと区別 |
| 11 | KA Core | プラットフォームの操作方式と HCI を比較 | ゲーム内の代替評価を検証済み | 同じ操作を違う入力、フォーカス、追跡精度、押しやすさ・代替とフィードバックで比較 |
| 12 | KA Core | ジャンル・機器に合う開発道具を推薦 | ゲーム内の代替評価を検証済み | 物語中心と３Ｄ物理中心の二例で、試作の仕組み・検査の道具・配布と権利を選ぶ |
| 13 | KA Core | クロスプラットフォームの課題 | ゲーム内の代替評価を検証済み | 同じゲーム状態と保存、描画の刻み、入力、素材・文字、性能と互換性の移植試験を対応 |
| 14 | KA Core | ゲーム画面のアクセシビリティ改善 | ゲーム内の代替評価を検証済み | 色と文字・形、入力の代替、時間と速度、明確なフォーカスを場面ごとに選択 |
| 15 | KA Core | 新しいプラットフォームを用いた遊びの創作 | ゲーム内の代替評価を検証済み | 重ねて見る案、役割を交換する遊び、非カメラの代替、検証と振り返りを部品から組む |

依頼799では１秒間、描画10・20回と、描画ごと６歩・固定0.1秒ごと６歩を比較する。前者は60・120歩、後者はいずれも60歩。追加例は描画間隔を0.10・0.10・0.35・0.10・0.10・0.25秒とする。未処理時間を保持し描画ごと更新最大１回なら６回・36歩で0.40秒が残り、最大３回なら10回・60歩で未処理は０。最大１回で残った全更新分を捨て、0.1秒未満を保持する方式では６回・36歩、未処理０、捨てた時間0.40秒となる。更新・描画自体の所要時間を含まない固定模型で、実時間の計測、連鎖的な遅延、補間、衝突、ゲームエンジンの実装は扱わない。追加例は既存の達成条件に含まれない。参考：[MDN: ゲームループ](https://developer.mozilla.org/en-US/docs/Games/Anatomy)、[Fiedler: 固定時間更新](https://gafferongames.com/post/fix_your_timestep/)。

依頼117の操作比較は、仮想のＡ・Ｂを押下・解放し、同時押しと、Ａの後にＢを押す設定を比較する。一度に１つしか押せないという固定条件で両方を試した記録を残し、どちらで発動できるか振り返る。実機・実際の能力・入力時間・当事者の経験やゲーム全体の適合は評価せず、字幕の既存達成条件にも含めない。参考：[Microsoft の入力の選択肢](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107)。

依頼800では、２次元を３×２区画に分け、画面と面積を持って重なる区画を選ぶ。区画にまたがる宝箱は複数区画へ登録し、候補は重複を除いてから画面との正確な重なりを確認する。上の画面では候補 A・B・C のうち B・C、探索者の衝突範囲では候補 B・C・E・F のうち E・F が重なる。７個すべてと正確に比べる代わりに、各々３・４候補を確認する。ただし、区画の登録や検索・重複排除の費用は数えず、実行時間の短縮は保証しない。辺に触れるだけは含めない模型。地図内の整数座標を端とする全ての非空長方形について、実際に重なる宝箱が候補に含まれることを検査した。回転・遮蔽・影・３次元・実測は未評価。参考：[MDN: 空間構造を用いた候補の絞込み](https://developer.mozilla.org/en-US/docs/Games/Techniques/2D_collision_detection)。

依頼799の場面模型では、精霊と像が同じ画像資産を使い、精霊だけが移動する。壁の衝突を有効・無効にし、画像の色を変えて２回ずつ更新する。実際のエンジンの内部動作や資産の共有方法を再現せず、元の依頼の達成条件に含めない。参考：[Godot: ノードと場面](https://docs.godotengine.org/en/latest/getting_started/step_by_step/nodes_and_scenes.html)。

依頼799の試作比較では、１回２歩で位置２の壁へ向かい、１回と２回の更新をそれぞれ位置０から試す。衝突無効では１回後は位置２、２回後は位置４となり、２回の例で通過が見つかる。衝突有効なら両方とも位置２。実行前に通過の有無を予想し、結果と比べる。設定の修正後に同じ２試験を繰り返すが、他の速度や場面、実ゲームの品質や性能は保証しない。元の依頼の達成条件には含めない。

依頼117のゲームデザインの例では、３本の矢に対し盾か回避を選び、盾が毎回補充されるルールと２回だけ使えるルールを比較する。盾２回と回避１回で無傷にする挑戦もあり、３通りの順序で達成できる。遊び手自身が感じ方を選ぶが、感じ方を正誤判定したり他者へ一般化したりしない。MDA の仕組み・遊び中の動き・体験を区別する入口であり、枠組み全体や実利用者の調査は未評価。元の字幕課題の達成条件には含めない。参考：[Hunicke ほか：MDA](https://aaai.org/papers/ws04-04-001-mda-a-formal-approach-to-game-design-and-game-research/)。

依頼117の試遊模型では、音を使えない旅人と一度に１つだけ押せる旅人が、音の場所の表示と術の発動をそれぞれ試す。最初の試作と、位置を示す表示・順に押せる設定を加えた試作を比べる。表示と操作の２つの改善を個別に切り替え、二人の固定された反応を比較できる。人物と結果は架空で、実利用者の声やアクセシビリティ適合を再現・保証しない。実際には多様な利用者と確認を重ねる。元の字幕課題の達成条件には含めない。参考：[W3C: 利用者を評価に含める](https://www.w3.org/WAI/test-evaluate/involving-users/)（Web 評価の一般的な指針）。

操作、検証、評価の範囲は[図形を動かすテレビの道具から、持ち歩いたり遠くで遊べたりする道具まで比べよう](workshop-compare-early-television-games-portable-devices-and-shared-virtual-spaces-audit.md)を参照。

操作、検証、評価の範囲は[一つの遊びを、持ち歩く端末と広い画面でどう動かすか決めよう](workshop-compare-game-platforms-by-memory-heat-display-and-network-budgets-audit.md)を参照。

操作、検証、評価の範囲は[同じ遊びを、鍵盤、指、体の動きで操作できるようにしよう](workshop-adapt-the-same-game-actions-to-keys-touch-controllers-and-tracking-audit.md)を参照。

操作、検証、評価の範囲は[工房の大会を、遠くの観客へ途切れにくく届けよう](workshop-distribute-a-guild-tournament-stream-with-segments-variants-and-edge-caches-audit.md)を参照。

操作、検証、評価の範囲は[遊びの進み方と、たくさんの絵を描く計算を分担しよう](workshop-match-cpu-and-gpu-work-in-a-game-frame-and-read-the-memory-path-audit.md)を参照。

操作、検証、評価の範囲は[遊びの物の位置を計算し、三角形から画面の色を作ろう](workshop-order-physics-update-vertex-processing-rasterization-and-fragment-shading-audit.md)を参照。

操作、検証、評価の範囲は[画面を描く回数が変わっても、衝突する場所を同じように調べよう](workshop-keep-game-simulation-consistent-and-reduce-collision-candidates-with-a-grid-audit.md)を参照。

操作、検証、評価の範囲は[同じ角度で回す計算を軽くし、位置のずれを確かめよう](workshop-accelerate-a-repeated-small-rotation-and-check-its-numerical-drift-audit.md)を参照。

操作、検証、評価の範囲は[音、絵、形、文字を、使う場面に合う形で用意しよう](workshop-select-media-representations-and-check-a-games-uncompressed-memory-needs-audit.md)を参照。

操作、検証、評価の範囲は[遊びが重いとき、計算の場所と使うメモリを別々に調べよう](workshop-inspect-a-game-loop-with-a-cpu-sampling-profiler-and-distinct-memory-measures-audit.md)を参照。

操作、検証、評価の範囲は[同じ面を、なだらかな色と二段の色で描き比べよう](workshop-replace-a-smooth-game-fragment-shader-with-a-two-band-shader-audit.md)を参照。

操作、検証、評価の範囲は[立体を描くために、形と色と見る向きをそろえよう](workshop-draw-an-original-indexed-model-and-review-how-a-graphics-api-uses-it-audit.md)を参照。

操作、検証、評価の範囲は[物語を選ぶ遊びと、立体を動かす遊びで、作る道具を選ぼう](workshop-select-an-engine-and-development-tools-for-a-story-or-three-dimensional-game-audit.md)を参照。

操作、検証、評価の範囲は[三手以内に二つの灯りを点ける遊びを、実際に試そう](workshop-implement-and-test-an-original-three-turn-lantern-game-in-the-browser-audit.md)を参照。

操作、検証、評価の範囲は[遊びの決まり、そこから起きる行動、遊んだ人の気持ちを分けて考えよう](workshop-connect-game-rules-emerging-play-and-the-experience-players-report-audit.md)を参照。

操作、検証、評価の範囲は[遊ぶ人に試してもらい、操作や進み方を使いやすく変えよう](workshop-iterate-a-game-interface-with-different-players-and-accessible-controls-audit.md)を参照。

操作、検証、評価の範囲は[歩いて見つける遊びと、相談して計画する遊びの違いを考えよう](workshop-classify-game-genres-by-their-dominant-actions-and-player-goals-audit.md)を参照。

操作、検証、評価の範囲は[違う機器へ移しても、遊びと保存が同じ意味になるようにしよう](workshop-port-a-small-game-and-check-input-save-rendering-and-localization-on-each-platform-audit.md)を参照。

操作、検証、評価の範囲は[場の特徴を使い、協力して水の行き先を見つける遊びを組み立てよう](workshop-combine-a-new-platform-affordance-with-accessible-cooperative-learning-rules-audit.md)を参照。
