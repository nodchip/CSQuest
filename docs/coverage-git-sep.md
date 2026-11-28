# GIT-SEP：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.165–166。[既存調査](git-society.md)と依頼を照合。すべて KA Core。細目を分けた場合、親と子は重複計上しない。実環境の倫理・安全・法的評価は固定例で証明しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1a | KA Core | 運動に制約がある人のアクセス | 検証済み | 着座と到達範囲、代替の入力、停止を同じ作業と結果で評価する |
| 1b | KA Core | 視覚・聴覚に制約がある人のアクセス | 検証済み | 光・空間音・話し声を意味や方向の分かる代替に結び付け、順序と時間を評価する |
| 2a | KA Core | 室内・身体・カメラ等の私的データ取得 | 検証済み | 目的に必要な空間データと、身体・私物・映像などの取得と保管を区別する |
| 2b | KA Core | 没入時に目をそらしにくい問題 | 検証済み | 表示が視界を覆う状況で、停止・退出と低い刺激の案内を選ぶ |
| 2c | KA Core | 没入時の本人・周囲の危険 | 検証済み | 利用者と周囲の人・物、開始前と途中、両側の停止と代替を扱う |
| 2d | KA Core | 顔認識の倫理的問題 | 検証済み | 一対一照合と多数からの探索の影響、誤り、目的と同意を比較する |
| 2e-i | KA Core | 不正確なデータ処理による誤解 | 検証済み | 欠測を補った値と生の値、平滑化した描画と未知の変化を区別する |
| 2e-ii | KA Core | 正確なデータから生じる誤解 | 検証済み | ３枚の羽根の周期120°で+80°と−40°の標本が一致することを操作して確認する |
| 2f | KA Core | 健康情報などのプライバシー | 検証済み | 展示の調整に必要な設定と理由や病歴、保管、集計で個人を推定される場合を別に扱う |
| 2g-i | KA Core | 偽画像 | 検証済み | 生成や編集された画像の来歴・署名・事実の確認と、再現の明示を判断する |
| 2g-ii | KA Core | 肌色・髪型等による誤認識 | 検証済み | 条件別の誤拒否率、全体平均、撮影条件の影響と原因の確認、救済を扱う |
| 3a | KA Core | 生成 AI の訓練画像と知的財産 | 検証済み | 訓練に使う資料の来歴と、架空の許諾や閲覧条件の違いを判断する |
| 3b | KA Core | 生成画像と知的財産 | 検証済み | 生成物の公開、似た出力、制作の記録と許諾を訓練時の条件と区別する |
| 4 | KA Core | この分野の現在・過去の貢献者 | 検証済み | 1963年のSketchpad、1980年のWhitted、2025年のHilton・Hawkinsらの成果を原資料と照合して紹介する |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 代替と限界 |
|---|---|---|---|---|
| 1 | KA Core | 位置タグに内在する安全性の問題 | ゲーム内の代替評価を検証済み | 公開で漏れる位置と時刻、古さや誤り、タグと権限の違いを複数の事例で選ぶ |
| 2 | KA Core | 顔認識の倫理と利用条件 | ゲーム内の代替評価を検証済み | 代替・必要性・異議申立て・偏り・保管範囲を含む採否の案を選ぶ |
| 3 | KA Core | 透かし画像を使う訓練と著作権 | ゲーム内の代替評価を検証済み | 透かしと許可を混同せず、候補画像と出所・権利・利用範囲、生成時の判断を固定例に適用する |

各固定例の前提と出典は[既存調査](git-society.md)を参照。

依頼1267は他者の絵を学習資料にする架空例で、来歴と明示された条件、似た出力を区別する。一般的な画像生成の技術、著作権・契約や法域の適用、実際の生成物の合法性は評価しない。出典と検証は [AI-ML](coverage-ai-ml.md) を参照。

操作、検証、評価の範囲は[座ったままでも橋の模型を選び、動かせるようにしよう](workshop-make-one-workshop-exhibit-operable-from-seated-or-standing-positions-audit.md)を参照。

操作、検証、評価の範囲は[展示の光や鐘の意味を、別の方法でも伝えよう](workshop-make-the-exhibits-light-and-sound-cues-available-in-other-forms-audit.md)を参照。

操作、検証、評価の範囲は[部屋の案内を公開する前に、私物と位置の記録を確認しよう](workshop-share-a-room-plan-without-exposing-private-scans-or-location-tags-audit.md)を参照。

操作、検証、評価の範囲は[展示を止めて、現実の部屋を確かめられるようにしよう](workshop-let-visitors-pause-an-immersive-exhibit-and-check-their-surroundings-audit.md)を参照。

操作、検証、評価の範囲は[書庫の入口で顔を使う必要があるか確かめよう](workshop-decide-whether-face-recognition-is-justified-at-a-museum-door-audit.md)を参照。

操作、検証、評価の範囲は[測っていない値を区別し、羽根が逆に回って見える理由を調べよう](workshop-show-which-values-were-estimated-and-why-a-fan-can-appear-to-spin-backward-audit.md)を参照。

操作、検証、評価の範囲は[音や表示の設定を選べるようにし、健康の記録を守ろう](workshop-offer-a-quiet-mode-without-demanding-private-health-records-audit.md)を参照。

操作、検証、評価の範囲は[そっくりな絵の出所を調べ、何が起きたのか確かめよう](workshop-check-the-source-of-a-suspicious-image-before-accepting-its-claim-audit.md)を参照。

操作、検証、評価の範囲は[画像の読み違いが、撮り方や条件で偏っていないか調べよう](workshop-compare-missed-face-matches-across-test-conditions-without-assuming-a-cause-audit.md)を参照。

操作、検証、評価の範囲は[学ぶ絵の出所と、できた絵を公開できる条件を確かめよう](workshop-separate-permissions-for-training-images-from-publication-of-generated-images-audit.md)を参照。

操作、検証、評価の範囲は[画面で描く工夫、光を描く工夫、動きを測る工夫をたどろう](workshop-match-three-graphics-contributions-to-the-original-work-that-records-them-audit.md)を参照。
