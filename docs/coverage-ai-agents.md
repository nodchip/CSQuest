# AI-Agents：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 p.79。トピックは Non-core、例示成果の個別区分は原典にない。[追跡方法](coverage-status.md)に従い親子の重複は集計時に検討する。固定例は実際の主体や自由な実装を評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | Non-core | エージェント構造 | 検証済み | 反応型、層を持つ型、認知型で、観測、記憶、応答速度、計画の担当を選ぶ。 |
| 2 | Non-core | エージェント理論・数理形式 | 検証済み | 可能世界の集合に対して全てで成り立つ性質を信念とし、観測による候補の変更と真偽を区別する。 |
| 3 | Non-core | 合理性・ゲーム理論 | 部分 | 685・688の期待費用と1078の競売は固定例。一般の合理性とゲーム理論は未評価。 |
| 3a | Non-core | 意思決定理論に基づく主体 | 検証済み | 固定の期待損失と、情報を有料で観測してから行動する場合を比較する。 |
| 3b | Non-core | MDP | 検証済み | 行動に応じて次状態の確率が変わる模型で、当期と継続の価値を条件にした方針を選ぶ。 |
| 3c | Non-core | バンディット | 検証済み | 試行回数が異なる二択で、既知の好成績を使うことと、選んだ手だけ観測できる不確かな手を試すことを選ぶ。 |
| 4 | Non-core | ソフトウェア主体・個人支援・情報へのアクセス | 部分 | 1330・1338で情報共有と感情表現の固定例。一般の個人支援や情報アクセスは未評価。 |
| 4a | Non-core | 協調するソフトウェア主体 | 検証済み | 二つの観測役と配達役で、報告、集約、確認の仕事を分担して選ぶ。 |
| 4b | Non-core | 情報収集主体 | 検証済み | 対象と出所、観測時間を記録し、必要な場合は調べ直す仕事を選ぶ。 |
| 4c | Non-core | 感情を模した主体 | 検証済み | 固定の出来事から表現の型を選び、演出された状態と感情の断定を区別する。 |
| 5 | Non-core | 学習主体 | 検証済み | 行動の結果で次の選択に使う値を更新し、Q学習の一段を選ぶ。 |
| 6 | Non-core | 認知システム | 部分 | 1331・1334・1335で構造と情報更新の固定例。一般の認知システムは未評価。 |
| 6a | Non-core | 認知アーキテクチャ | 検証済み | Soarの作業記憶、操作の提案、優先、選択と適用、インパスの補助状態を固定例で選ぶ。 |
| 6b | Non-core | 知覚・決定・予測・知識管理 | 検証済み | 門の観測と知識を更新し、規則の前提と効果を予想して、今できる判断を選ぶ。 |
| 6c | Non-core | 知識の表現・取得・改善 | 検証済み | 表現の項目を揃え、到着順と観測順の違い、同時刻の矛盾の扱いから知識の更新を決める。 |
| 6d | Non-core | 認知システムの応用・評価 | 検証済み | 門の三条件で提案すべき操作、不要な操作と達成を比較して評価する。 |
| 7 | Non-core | マルチエージェントシステム | 部分 | 548・849・1078で移動・群れ・競売の固定例。一般の相互作用は未評価。 |
| 7a | Non-core | 協調する複数主体 | 検証済み | 共通目標と道の時間予約で、自分と他の主体が行う動きの衝突を避ける。 |
| 7b | Non-core | 主体のチーム | 検証済み | 案内と二人の運び役の役割、行動前提、合図と共通目標を選ぶ。 |
| 7c | Non-core | 競争する主体 | 検証済み | 二人の封印入札で最高者に配分し、第一価格と第二価格の支払いを比べる。 |
| 7d | Non-core | 群れ・生物に着想を得た模型 | 検証済み | 分離、整列、結合、相手を調べる距離、同時の更新を三羽の模型で選ぶ。 |
| 7e | Non-core | 複数主体の学習 | 検証済み | 同じ色なら報酬1の共通目的を用い、異なる同点規則、初回探索、相手の変化で各学習の結果を比べる。 |
| 8 | Non-core | 人と主体の相互作用 | 部分 | 689・1336で確認と通信の固定例。実利用者との相互作用は未評価。 |
| 8a | Non-core | 人との言語・非言語の通信 | 検証済み | 曖昧な言葉と身ぶりの例で、何を確認するかと、音以外の使える伝達手段を選ぶ。 |
| 8b | Non-core | 人とのやり取りの実用上の問題 | 検証済み | 遅れと不足の理由を伝え、事前に決めた自動化範囲を超える場合に人へ引き継ぎ、修正可能にする。 |
| 8c | Non-core | 人と主体の相互作用の応用 | 部分 | 1337で補充、689で人の確認を比較。実際の取引・倫理・法規制は未評価。 |
| 8c-i | Non-core | 取引・供給網への応用 | 検証済み | 固定の在庫、目標、未到着数、届く時刻を用いて補充を計算し重複を防ぐ。 |
| 8c-ii | Non-core | 人とのやり取りの倫理 | 検証済み | 人を装った表現、利益相反のある推薦、必要なデータ、選択肢と人への相談を固定例で比較する。 |
| 8c-iii | Non-core | 人と関わる AI の法規制 | 検証済み | EU AI Act第50条1項の直接のやり取り、提供者、利用者に明らかな場合の条件を資料の例に適用する。 |

## 例示学習成果

| 番号 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|
| 1 | 標準的な構造の特徴と比較 | ゲーム内の代替評価を検証済み | 固定の配達と安全停止の例で、反応、層の優先、認知型の計画更新を比較する。 |
| 2 | 応用と倫理的影響を説明 | ゲーム内の代替評価を検証済み | 情報を集める主体、個人支援、人らしい案内を比較し、任せる判断と倫理的な影響を説明する選択をする。 |
| 3 | 学習主体の主要な方法を説明 | ゲーム内の代替評価を検証済み | 教師あり、教師なし、強化学習、状態遷移を持たないバンディットで使える手掛かりを比較する。 |
| 4 | 複数主体間の相互作用を実例で示す | ゲーム内の代替評価を検証済み | 共同運搬、経路の競合、異なる入札規則で、他の主体の行動が結果にどう影響するかを示す。 |
| 5 | 確立した認知構造で主体を構築 | ゲーム内の代替評価を検証済み | Soarを基に、固定の作業記憶、条件付き操作、選択と適用を組み、門を通る仕事への適合を確かめる。 |

前提は [AI-Introduction](ai-introduction.md)、[AI-Planning](ai-planning.md)、[AI-ML](ai-ml.md) を参照。`tests/agent-memory.test.js`、`tests/agent-styles.test.js`、`tests/agent-initiative.test.js`、`tests/joint-crossing.test.js`、`tests/flock-rules.test.js`、`tests/auction-agents.test.js` は各模型を検査する。

依頼1330は [IEEE の部分観測下の情報交換](https://ieeexplore.ieee.org/abstract/document/11560930) と [協調主体の部分観測](https://arxiv.org/abs/2006.10822) を参考に、二体が別々の固定情報を観測・共有し、運び役が道を選ぶ。報告が正確で移動中に状況が変わらないと仮定する。実情報源や一般の自律的協調・学習は評価しない。`tests/agent-scout-relay.test.js` は報告の順序、両方の状況、保存を検査する。

依頼1331は [Rao・Georgeff の BDI エージェント](https://users.cs.utah.edu/~tch/notes/refs/Rao-Georgeff1995.pdf) と [意図の維持に関する論文](https://ijcai.org/proceedings/1995/92) を参考に、固定の配達例で信念・目的・意図を分け、状況変化後の観測と計画の見直しを操作する。これは規則を固定した簡略模型で、BDI 全体の形式意味論やプログラムの構築を評価しない。`tests/agent-bdi-courier.test.js` は信念の更新前後の行動と保存状態を検査する。

依頼1332は [独立学習の非定常性を扱う研究](https://www.jmlr.org/papers/volume21/20-081/20-081.pdf) と [協調学習の報酬](https://jmlr.org/papers/volume7/kok06a/kok06a.pdf) を参考に、二体が赤・青を選び、同じ色なら共有報酬１、違えば０となる固定ゲームを操作する。選択した行動の評価だけを旧評価と報酬の平均に更新する。旅人が行動を選び、長期報酬、自動探索、収束や一般的な学習性能は評価しない。`tests/agent-joint-learning.test.js` は報酬と独立評価の更新、保存を検査する。

依頼1333は [JMLR の探索と協調](https://www.jmlr.org/papers/volume9/bab08a/bab08a.pdf) と [独立学習における協調の失敗](https://www.jmlr.org/papers/v17/15-417.html) を参考に、1332と同じ評価更新を用い、異なる同点規則の貪欲な二体と、一方が初回だけ探索する二体を４回比較する。探索は固定した１回であり、確率的探索・長期報酬・一般の収束を評価しない。`tests/agent-coordination-learning.test.js` は２方式の選択と評価の軌跡、途中保存を検査する。

依頼1334は [W3C の情報の来歴](https://www.w3.org/TR/prov-overview/) と [BDI エージェント](https://users.cs.utah.edu/~tch/notes/refs/Rao-Georgeff1995.pdf) を参考に、道・状態・時刻・出所を表す固定報告の取得と更新を操作する。報告は正確で昼に道が変化したという模型の仮定であり、時刻だけで現実の報告の正しさを保証しない。一般の知識表現・信念更新理論や実情報源は評価しない。`tests/agent-report-ledger.test.js` は新旧の到着順と記録の保存を検査する。

依頼1335は [NIST の AI 評価と条件の記録](https://airc.nist.gov/airmf-resources/airmf/5-sec-core/) を参考に、1334の固定報告に対する到着順上書きと観測時刻による更新を、順番どおり・逆順の２条件で比較する。実システムや誤観測・時刻ずれ・未観測の変化は評価せず、固定試験の結果を一般化しない。`tests/agent-ledger-evaluation.test.js` は４組合せの結果と保存を検査する。

依頼1336は [W3C の複数入力方式の要件](https://www.w3.org/TR/mmi-reqs/) と [ACL の身ぶりと言語の実験](https://aclanthology.org/2019.dnd-10.7/) を参考に、明示的な言葉と、この例では曖昧な身ぶりを受けた人形の確認を操作する。実音声・画像の認識や実利用者の評価ではなく、すべての身ぶりが曖昧という主張ではない。`tests/agent-communication.test.js` は会話の順序と途中保存を検査する。

依頼1337は [Winter Simulation Conference の供給網の主体](https://informs-sim.org/wsc00papers/242.PDF) と [協調主体による在庫管理](https://arxiv.org/abs/2304.08769) を参考に、固定需要と翌朝の補充を３日間追う。在庫係と運び役の簡略模型であり、実取引、需要や到着時刻の変動、費用、最適な方策は評価しない。`tests/agent-supply-chain.test.js` は在庫・補充・不足の軌跡と途中保存を検査する。

依頼1338は [AAMAS の感情を模した主体](https://ifaamas.org/Proceedings/aamas2015/aamas/p1947.pdf) と [ゲーム内主体の感情表現](https://arxiv.org/abs/2309.05076) を参考に、２つの出来事から架空の状態・表示を選ぶ固定規則を比較する。実際の感情や意識、人の気持ちの認識は評価しない。`tests/agent-affect-simulation.test.js` は４条件の状態・案内と保存を検査する。

依頼1339は [IJCAI の可能世界による信念](https://www.ijcai.org/Proceedings/03/Papers/160.pdf) と [BDI の可能世界模型](https://ijcai.org/proceedings/1995/92) を参考に、主体が可能と考える全世界で成り立つことと実際の状態を比較する。２世界・１命題の非空集合を使う固定模型で、一般の論理や信念更新は評価しない。`tests/agent-belief-worlds.test.js` は誤った信念と不確実性の例、保存を検査する。

操作、検証、評価の範囲は[今すぐ動く人形と、計画を見直す人形を選び分けられました](workshop-choose-a-helper-that-can-react-and-remember-audit.md)を参照。

操作、検証、評価の範囲は[霧を確かめてから道を選ぶ価値が分かりました](workshop-pay-for-a-forecast-only-when-it-can-change-the-right-decision-audit.md)を参照。

操作、検証、評価の範囲は[配達の記録から、次に試す道と学ぶ値を選べました](workshop-learn-from-the-route-you-chose-before-choosing-again-audit.md)を参照。

操作、検証、評価の範囲は[二人の見張りの報告を合わせて道を選べました](workshop-let-two-scouts-collect-different-facts-for-one-courier-audit.md)を参照。

操作、検証、評価の範囲は[身ぶりや声が曖昧なとき、確かめてから荷を運べました](workshop-check-what-a-gesture-and-a-companions-expression-can-tell-you-audit.md)を参照。

操作、検証、評価の範囲は[観測に合う操作を選ぶ人形を、Soarの部品で組めました](workshop-assemble-a-soar-style-gate-helper-from-observations-and-rules-audit.md)を参照。

操作、検証、評価の範囲は[荷を運ぶ分担と、舟の利用札を競う規則を使い分けられました](workshop-assign-roles-for-shared-cargo-and-compare-a-competing-claim-audit.md)を参照。

操作、検証、評価の範囲は[近くの仲間を見て飛ぶ群れの動きを確かめられました](workshop-update-every-bird-from-the-same-neighbor-snapshot-audit.md)を参照。

操作、検証、評価の範囲は[二体が同時に学ぶとき、協力できる手を探せました](workshop-learn-to-pick-the-same-lamp-while-the-other-helper-learns-too-audit.md)を参照。

操作、検証、評価の範囲は[届く予定を確かめてから、箱を補充できました](workshop-account-for-the-crates-already-due-before-ordering-more-audit.md)を参照。

操作、検証、評価の範囲は[案内を任せる範囲と、知らせるべき内容を決められました](workshop-show-who-is-answering-and-keep-the-choice-with-the-person-audit.md)を参照。
