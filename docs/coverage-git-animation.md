# GIT-Animation：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.160–161。全トピックと成果は KA Core。[追跡方法](coverage-status.md)に従い、原典の重複項目も保持する。教材の固定模型は実際の制作や一般的な技能を評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | アニメーションの原則 | 検証済み | 原典に挙がる変形、タイミング、予備動作、演出、残りの動き、二つの作画方法、緩急、弧、誇張、魅力を姿勢と時刻で照合する |
| 2 | KA Core | アニメーションの種類 | 部分 | 子項目２a〜２eの固定例を参照。３次元制作や種類全体の比較は未評価。 |
| 2a | KA Core | ２次元・３次元 | 検証済み | 平面素材で別の輪郭を用意する場合と、立体を再投影する場合を比較 |
| 2b | KA Core | モーショングラフィックス | 検証済み | 案内の注視点と読む時間に合わせて文字と印の動きを計画 |
| 2c | KA Core | モーションキャプチャ | 検証済み | 演技の時刻付き標本から軸を組み合わせ、手描きによる姿勢の指定と区別 |
| 2d | KA Core | モーショングラフィックス | 検証済み | 原典の2bと同じ内容。祭り案内の文字と印で検証し、件数には一度数える |
| 2e | KA Core | ストップモーション | 検証済み | 離散的に撮ったポーズと再生コマ数を区別し、所要時間を計算 |
| 3 | KA Core | キーフレームアニメーション | 部分 | 182・633・634・731で補間の固定例を比較。任意の３次元回転や実制作は未評価。 |
| 3a | KA Core | キーフレームの線形・球面線形・スプライン補間 | 検証済み | 固定場面で３方式を選び、接線付き Hermite の途中の位置を計算する |
| 4 | KA Core | 順運動学・逆運動学 | 検証済み | 相対角度から姿勢を求める問題と、姿勢から相対角度を探す問題を比較する |
| 5 | KA Core | スキニングのアルゴリズム | 部分 | 子項目５a〜５eの固定例を参照。双対クォータニオンや一般の３次元制作は未評価。 |
| 5a | KA Core | スキニングの捕捉 | 検証済み | 原典の Capturing を、観測した姿勢と変形から重みを合わせる簡単な例として扱う |
| 5b | KA Core | 線形ブレンドと双対クォータニオン | 検証済み | 同じ軸の２回転で座標平均と剛体変換の合成を比較し、断面縮小と剛体表現の限界を確認する |
| 5c | KA Core | リギング | 検証済み | 実際に作った胴と葉の骨、頂点グループ、姿勢の手順を選び、書き出しと比較する |
| 5d | KA Core | ブレンド形状 | 検証済み | 同じ頂点の二つの形状差に重みを掛けて基準へ加える |
| 5e | KA Core | 姿勢空間変形 | 検証済み | 関節角度に応じた補正と、手で指定する形状重みを区別する |
| 6 | KA Core | モーションキャプチャ | 部分 | 子項目６a〜６dの架空の固定例を参照。実収録や実利用者との共同設計は未評価。 |
| 6a | KA Core | モーションキャプチャの準備と基礎 | 検証済み | 平行投影の直交する二視点、同期・校正・対応と欠測を扱う |
| 6b | KA Core | モーションキャプチャのクリップ合成 | 検証済み | 接地の時期と根元を合わせ、腕の同軸角度を重み付きで混ぜる |
| 6c | KA Core | キャプチャとキーフレームの合成 | 検証済み | 固定の関節だけ記録に原画の差分を加えて他を保つ |
| 6d-i | KA Core | 一つの歩行を標準とみなさない | 検証済み | 一種類の見本を採否の基準にせず、出演者の選ぶ動きに合う計測を判断する |
| 6d-ii | KA Core | アクセシビリティ | 検証済み | 通路・装着具・休憩・代替手段を本人の希望に合わせ、利用の選択や保管を明示する |
| 6d | KA Core | 倫理的配慮 | 部分 | 635で記録の別用途への利用条件を確認。実際の同意や法的判断は未評価。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | KA Core | モデルとリグで各原則を視覚的に説明 | ゲーム内の代替評価を検証済み | CC0の芽の精霊のモデルから抽出した姿勢と固定場面を使い、見える効果と原則の対応を選ぶ |
| 2 | KA Core | 順運動学で各部の位置・向き | ゲーム内の代替評価を検証済み | 肩とひじの角度からひじ・先端と先端方向を計算する |
| 3 | KA Core | 位置・向きから逆運動学で関節の向き | ゲーム内の代替評価を検証済み | 同じ位置へ届く二つの姿勢から指定向きを満たす角度を選び、届かない場合を判定する |
| 4 | KA Core | 回転表現のトレードオフ比較 | ゲーム内の代替評価を検証済み | オイラー角、行列、単位クォータニオンの制約を比べ、角度の継ぎ目で短い回転を選ぶ |
| 5 | KA Core | スプライン補間のプログラム | ゲーム内の代替評価を検証済み | 位置と向きの区間探索、時刻の換算、接線、回転の正規化、境界検査を選ぶ |
| 6 | KA Core | 既存ソフトで単純な有機的形状を構築・リグ付け・アニメーション制作 | ゲーム内の代替評価を検証済み | Blenderで作成・glTF書き出し・読み直した有機的な形の制作工程を選択し、観測された姿勢を点検する |

関連検査は `tests/keyframe-motion.test.js`、`tests/forward-kinematics.test.js`、`tests/inverse-kinematics.test.js`、`tests/linear-skinning.test.js`、`tests/rotation-interpolation.test.js`、`tests/spline-motion.test.js`、`tests/motion-capture-gap.test.js`、`tests/motion-blend.test.js`、`tests/gimbal-lock.test.js`、`tests/spherical-rotation.test.js`。各検査は限定された模型に限る。

学びの道「精霊の動きを紡ぐ」は、補間・回転から関節、スキニング、形状補正、動作記録・合成まで案内する。道の達成はアニメーション全体の網羅を意味しない。

依頼182の予備動作は [Microsoft の説明](https://learn.microsoft.com/en-us/windows/win32/lwef/animation-principles)を参考に、灯台に向かう前に一度だけ反対側に動く例を、直接向かう例と比較する。緩急は速度の変化であり、予備動作と組み合わせられる。反対方向への動きは一例であり、すべての予備動作が反対方向という意味ではない。人物の動きや効果の利用者評価、他の原則は扱わない。

依頼1249は [Blender のシェイプキーの説明](https://docs.blender.org/manual/en/3.6/animation/shape_keys/introduction.html)を参考に、基準の２次元の口に笑顔と開口の相対的な変化を重み付きで加える。`tests/blend-expression.test.js` は９通りの加算、見本、復元を検査する。３次元メッシュ、頂点対応、実際の形状制作や実ソフトの操作は評価しない。

依頼1250は [Lewis ほかの姿勢空間変形](https://www.cs.toronto.edu/~jacobson/seminar/lewis-et-al-2000.pdf)を参考に、１関節の３角度から補正形状の強さを選び、２次元の曲線の制御点を移す。`tests/pose-corrective.test.js` は３角度・３強さ、骨の長さ、達成と復元を検査する。実際のスキニング、一般の姿勢空間、３次元メッシュ、補正形状の制作や自然さは評価しない。

依頼1251は [Carnegie Mellon の線形ブレンドスキニング](https://graphics.cs.cmu.edu/courses/15-466-f17/notes/skinning.html)を参考に、平面の２本の骨をつなぎ、１点の重みと３姿勢を操作する。`tests/rig-binding.test.js` は骨の長さと重み付き位置、準備順・達成・復元を検査する。固定の位置と１点の模型で、一般のリグ制作、３次元メッシュ、実ソフトや自然さは評価しない。

依頼1252は [Autodesk の収録動作の編集](https://help.autodesk.com/cloudhelp/2024/ENU/MotionBuilder/files/GUID-1EEA8A47-B9CA-4A26-9CB1-A988C15E04FA.htm)を参考に、架空の５刻の１角度に、３つのキーフレームから線形補間した調整を加算または置換する。`tests/capture-key-layer.test.js` は全５調整・５刻、２方式、復元を検査する。実収録、ノイズ、３次元の回転や実ソフトは評価しない。

依頼1253は [The Metropolitan Museum of Art の撮影体験](https://www.metmuseum.org/de/perspectives/animations-2)を参考に、人形を４位置に置いて撮影し、毎秒２枚・４枚で再生するデジタル模型を扱う。`tests/stop-motion.test.js` は写真の固定、修正、枚数と表示時間、再開を検査する。実物・カメラによる撮影、照明や実際の映像制作は評価しない。

依頼1254は [Autodesk のモーショングラフィックスの説明](https://www.autodesk.com/uk/solutions/motion-graphics)を参考に、文字と紋章を３時刻に配置し、その間を補間して案内を再生する。`tests/motion-poster.test.js` は時刻間の補間、記録・再生・復元を検査する。固定された２要素と３時刻の模型で、実際のデザイン制作、映像出力や可読性の利用者評価は扱わない。

依頼1255は [EqualMotion の多様な動きと収録](https://uwe-repository.worktribe.com/output/15028182/equalmotion-accessible-motion-capture-for-the-creative-industries)を参考に、架空の３つの位置列と１・２見本の完全一致を比較する。`tests/movement-diversity.test.js` は６条件・誤答・復元を検査する。位置列は実際の歩行記録や身体的特性の代用ではなく、実利用者との共同設計やアクセシビリティ評価も行っていない。

依頼1256は [EqualMotion の共同設計](https://uwe-repository.worktribe.com/output/15028182/equalmotion-accessible-motion-capture-for-the-creative-industries)を参考に、架空の参加者の希望に応じて収録計画を見直す。`tests/capture-accessibility.test.js` は二人と各準備の組合せ、達成条件、復元を検査する。実際の同意、当事者との共同設計、装置や環境の評価は行っていない。

依頼1257は [James と Twigg の例からスキニングを推定する研究](https://graphics.cs.cmu.edu/projects/sma/jamesTwigg_SMA.pdf)を参考に、１点・２骨・１次元・６候補の重みについて、観測に対する誤差の２乗和を比較する。観測が重みを区別できない場合と食い違う場合を扱う。`tests/skinning-examples.test.js` は全候補の誤差と最小値、達成、復元を検査する。研究手法全体、一般のメッシュや連続最適化、実データの収録は扱わない。原典の Capturing の意図は明確でないため、この教材だけで項目を完了とはしない。

操作、検証、評価の範囲は[芽の精霊の跳び方を見て、動きの作り方を選ぼう](workshop-read-the-bud-spirits-poses-and-stage-a-clear-jump-audit.md)を参照。

操作、検証、評価の範囲は[舞台絵と動く案内と人形映画の作り方を選ぼう](workshop-choose-how-to-make-a-stage-picture-a-moving-sign-and-a-puppet-film-audit.md)を参照。

操作、検証、評価の範囲は[二方向の記録をそろえて精霊の動きを測ろう](workshop-synchronize-two-views-and-reconstruct-a-spirit-marker-audit.md)を参照。

操作、検証、評価の範囲は[二つの姿勢の間でランタンを短く回そう](workshop-choose-a-rotation-for-a-lantern-between-two-key-poses-audit.md)を参照。

操作、検証、評価の範囲は[決めた姿勢のあいだを滑らかな動きでつなごう](workshop-place-in-between-frames-along-a-smooth-motion-curve-audit.md)を参照。

操作、検証、評価の範囲は[台の二つの関節を曲げてランタンを置こう](workshop-position-a-lantern-arm-by-solving-its-two-hinge-angles-audit.md)を参照。

操作、検証、評価の範囲は[芽の精霊に骨を通し、別の舞台で動くか確かめよう](workshop-build-bind-and-export-a-small-leaf-spirit-rig-audit.md)を参照。

操作、検証、評価の範囲は[袖をひねっても筒の丸みが残る方法を選ぼう](workshop-keep-a-sleeve-round-while-two-joints-twist-audit.md)を参照。

操作、検証、評価の範囲は[表情を混ぜ、ひじの角度に合わせて布のへこみを直そう](workshop-blend-face-shapes-and-correct-an-elbow-by-its-pose-audit.md)を参照。

操作、検証、評価の範囲は[二つの足取りを合わせ、腕の動きだけ原画で足そう](workshop-line-up-two-step-recordings-and-add-a-keyframed-flourish-audit.md)を参照。

操作、検証、評価の範囲は[それぞれの動きを生かせる収録を準備しよう](workshop-plan-a-motion-recording-that-can-include-each-performer-audit.md)を参照。
