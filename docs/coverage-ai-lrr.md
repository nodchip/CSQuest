# AI-LRR：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.76–77。トピックは全て Non-core。原典が例示成果に個別の区分を付けていないため推測で付けない。[追跡方法](coverage-status.md)に従い親子の重複は集計時に検討する。固定例は自由な証明・プログラムの記述を評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | Non-core | 命題・述語論理の復習 | 検証済み | 命題と対象のある述語、存在と全称、含意と連言標準形を選び分ける。 |
| 2 | Non-core | 命題論理の導出原理・定理証明 | 部分 | 540で２命題の節から空の札を導く反証を操作。一般の節導出・定理証明は未評価。 |
| 2a | Non-core | 前向き・後ろ向き推論 | 検証済み | 門の規則を事実から追加する順と、目標から必要な条件だけを探す順で検査する。 |
| 3 | Non-core | 知識表現の課題 | 部分 | 537・1062で種類の関係や既定値を比較。一般の設計課題は未評価。 |
| 3a | Non-core | 記述論理 | 検証済み | 種類の積集合、ある関係を持つこと、開世界での未記録と種類の矛盾を評価する。 |
| 3b | Non-core | オントロジー構築 | 検証済み | 書庫、番人、見張りの関係、排他的な種類の定義を選び、どの結論と衝突が生じるか確かめる。 |
| 4 | Non-core | セマンティック Web | 検証済み | 二つの固定のRDF記録を共通IRIで結合し、SPARQLのOPTIONALで未結合の値を残し、単純照合の範囲を判断する。 |
| 5 | Non-core | 非単調推論 | 検証済み | 既定の判断、例外の条件、追加の記録で元の結論が失われる場合を選ぶ。 |
| 6 | Non-core | 議論 | 検証済み | 三つの主張の反論関係 C→B→A から防御と採用される組を選ぶ。 |
| 7 | Non-core | 行動と変化の推論 | 検証済み | 状況計算の後続状態とイベント計算の開始・終了・慣性を固定例で追う。 |
| 8 | Non-core | 時間・空間の推論 | 検証済み | 時間と同じ一次元の道の区間で、接触と共通点を調べ、同時使用を判断する。 |
| 9 | Non-core | 論理プログラミング | 部分 | 146〜150で単一化・規則・探索を操作。実言語のプログラムは未評価。 |
| 9a | Non-core | Prolog・Answer Set Programming | 検証済み | Prologの変数の単一化・規則と後戻りの例、ASPの二つの安定モデルと制約追加を操作する。 |
| 10 | Non-core | 規則ベースの専門家システム | 検証済み | 専門家の条件規則で観測から調べる箇所を出し、その根拠と限界を読む。 |
| 11 | Non-core | 意味ネットワーク | 検証済み | 向きと種類のある関係をつなぐ例で、経路と、新しい関係を得るための追加規則を区別する。 |
| 12 | Non-core | モデル・事例ベース推論 | 検証済み | 似た事例の検索・修正・保存と、部品模型から予測する動作と観測の不一致を比べる。 |


## 例示学習成果

| 番号 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|
| 1 | 自然言語を述語論理へ翻訳 | ゲーム内の代替評価を検証済み | 開いていて灯りのない門が存在することを、引数と量化を持つ式で選ぶ。 |
| 2 | 論理式を節形式へ変換 | ゲーム内の代替評価を検証済み | 含意除去、分配、ド・モルガンを使って命題の式と固定の全称式を節に変換する。 |
| 3 | 導出原理で質問に回答 | ゲーム内の代替評価を検証済み | 相補の記号を持つ節を解消し、結論の否定を加えたとき空の節になるか確かめる。 |
| 4 | 構造化知識表現の長短を比較 | ゲーム内の代替評価を検証済み | 関係ネットワーク、オントロジー、既定値と条件規則について、得意な質問と設計の負担を比較する。 |
| 5 | 非単調推論の構成要素と有用性 | ゲーム内の代替評価を検証済み | 普段の規則、例外の記録、判断の撤回を区別し、橋の案内を更新する理由を選ぶ。 |
| 6 | 不確実性の表現手法を比較 | ゲーム内の代替評価を検証済み | 確率・可能性・必然性の集合の計算と、ファジー集合の所属の度合いの意味を異なる固定例で選び分ける。 |
| 7 | 定性的な表現手法を比較 | ゲーム内の代替評価を検証済み | 種類、順序、関係、既定値のような定性的な知識を表す方法の使い分けを選ぶ。 |
| 8 | 状況・イベント計算を適用 | ゲーム内の代替評価を検証済み | 扉の場合の前提と維持、灯りの場合の離散時点の出来事と効果を照らす。 |
| 9 | 時間・空間推論の違いと関係を説明 | ゲーム内の代替評価を検証済み | 両軸の区間を別々に比べ、一軸だけ重なる事例と両方重なる事例で結論を選ぶ。 |
| 10 | 規則・事例・モデルベース推論を区別 | ゲーム内の代替評価を検証済み | 同じ故障の模型に三手法を使い、調べる箇所やその根拠を選び分ける。 |
| 11 | 計画と古典的探索の違いを説明 | ゲーム内の代替評価を検証済み | 明示されたグラフの探索と、初期状態・操作モデル・目標から新しい状態を作る計画を比べ、探索との重なりも選ぶ。 |
| 12 | 計画手法の比較と適用 | ゲーム内の代替評価を検証済み | 状態空間探索、引数を持つ操作、時刻ごとの命題条件に写した計画を固定の配達例で選ぶ。 |
| 13 | 単調・非単調推論の違いを説明 | ゲーム内の代替評価を検証済み | 新しい事実を追加しても残る論理的帰結と、追加から撤回する既定の結論を比較する。 |

依頼537〜540の前提・出典は [AI の追加単位](ai-additional.md) を参照。`tests/ontology-garden.test.js`、`tests/default-bird.test.js`、`tests/quantifier-garden.test.js`、`tests/chaining-trail.test.js` は各固定例を検査する。

依頼1035は [Toronto の状況計算の説明](https://www.cs.toronto.edu/~alexei/ig-oaa/indigolog1.htm)を参考に、扉・鍵・灯りの３事実と５行動の前提条件、変化と維持を操作する。３初期状態の目標を行動列で達成し、各後続状況を表示する。対象が既知で完全に観測可能な有限模型であり、一般の述語論理による証明、未知の行動やイベント計算を評価しない。`tests/situation-door.test.js` は整合する全状態の各行動、前提条件、関係しない事実の維持、３目標と途中記録を検査する。

依頼1036は [Miami の離散イベント計算](https://tptp.cs.miami.edu/Seminars/EventCalculus/EventCalculus.html)を参考に、時点 t の点灯開始・終了が t+1 から効き、それ以外では状態を維持する模型を操作する。４つの出来事の３通りずつの81列を直前の有効な出来事から独立に照合し、３目標と保存を検査する（`tests/event-timeline.test.js`）。１時点に１出来事、既知の初期状態に限り、同時の衝突、連続時間や一般の形式的証明は評価しない。

依頼1048は [W3C RDF 入門](https://www.w3.org/TR/rdf11-primer/)を参照し、２つの固定記録を主語・関係・目的語になぞらえた札で結び、関係の方向、２関係をたどる質問、記録から真偽が決まらない質問を比較する。実際の RDF 識別子や Web 上のデータ、一般的な知識表現・推論の操作は扱わないため、セマンティック Web 全体の対応とはしない。`tests/semantic-trail.test.js` は判定と途中記録を検査する。

依頼1055は [W3C RDF 概念](https://www.w3.org/TR/rdf-concepts/)、[N-Triples](https://www.w3.org/TR/n-triples/) と [SPARQL のグラフパターン](https://www.w3.org/TR/sparql11-query/#BasicGraphPatterns)を参照。２つの IRI のみの RDF 三つ組を N-Triples 形式で表示し、同一 IRI による固定の２条件の結合と、異なる IRI では一致しない例を比較する。異なる IRI が必ず異なる実体を示すとは主張しない。例示ドメインへの通信、汎用パーサー、SPARQL 実行や推論は扱わない。`tests/rdf-join.test.js` は２条件の結合、順序・重複と途中記録を検査する。

依頼1056は [Aamodt・Plaza の事例ベース推論](https://www.cs.auckland.ac.nz/~ian/CBR/AICom.pdf)と [UBC の模型に基づく診断](https://www.cs.ubc.ca/tr/1990/tr-90-08)を参照。２つの固定規則、２つの過去事例への症状の完全一致、３部品の動作模型を使い、１故障と２故障までの最小候補を比較する。追加検査と修理は正確に作用する仮定で、事例の適応・保存や一般の診断は扱わない。`tests/diagnosis-methods.test.js` は全４出力の最小候補と保存・達成を検査する。

依頼1057は [Aamodt・Plaza](https://www.cs.auckland.ac.nz/~ian/CBR/AICom.pdf)を参照し、既知の特徴で事例を取り出して試し、追加観測で修正して新しい事例を保存し、次の固定例で再利用する。事例帳は依頼内の途中記録で、同じ特徴でも同じ原因とは限らない。一般の類似度・事例の適応や実際の機器は未評価。`tests/case-cycle.test.js` は検索条件、操作順、保存と復元を検査する。

依頼1058は [Dung の抽象的議論の理論](https://cse-robotics.engr.tamu.edu/dshell/cs631/papers/dung95acceptability.pdf)を参照。３主張の２つの反論関係で、衝突のない組、反論への防御、基礎と安定の組を比較する。与えられた矢印の妥当性や現実の真偽は扱わない。`tests/argument-boards.test.js` は２例の安定・基礎と、３主張の反論関係512通りの基礎の組・防御を独立に列挙して検査する。

依頼1059は [Allen の時間区間の研究](https://cse.unl.edu/~choueiry/Documents/Allen-CACM1983.pdf)を参照。０〜６の整数を端点とする区間を使い、時間と地図の横方向で「接する」「前から重なる」の合成を比較する。空間は１軸への投影であり、２次元以上の形の関係は判定しない。`tests/interval-reasoning.test.js` は13関係の具体例・逆関係と、この有限範囲での３区間の合成を検査する。

依頼1060は [Cornell の論理表現と推論](https://www.cs.cornell.edu/courses/cs4700/2016fa/slides/CS4700-knowl-repr-reas_part_1_v1.pdf)を参照。３つの命題論理式で部分式を選び、含意除去・ド・モルガン・二重否定・分配を操作し、連言標準形と８通りの同値性を確認する。量化や一般の述語論理の節形式変換は扱わない。`tests/clause-workshop.test.js` は各変形の同値性、３例の到達と履歴の復元を検査する。

依頼1061は [Dubois・Lang・Prade の可能性と必然性](https://www.ijcai.org/Proceedings/87-2/Papers/084.pdf)と [可能性分布からの尺度](https://ijcai.org/proceedings/2005/10)を参照。３候補に独立に与えた確率分布と可能性分布で、集合の確率・可能性・必然性を比較する。確率は排他的候補の和、可能性は最大、必然性は補集合の可能性の双対として計算する。分布は固定例であり、一般の変換・更新や実際の頻度推定は扱わない。`tests/possibility-measures.test.js` は全設定・集合について和、補集合と最大の性質を検査する。

依頼1062は [Minsky のフレーム](https://courses.media.mit.edu/2004spring/mas966/Minsky%201974%20Framework%20for%20knowledge.pdf)と [RDF Schema の種類の関係](https://www.w3.org/TR/rdf-schema/)を参考に、１つの種類の階層について関係網・既定値つきフレーム・条件規則を比較する。表現に与えた知識は異なり、規則と個別指定が衝突しても自動解決しない例を含む。一般の表現形式・推論・衝突解決は扱わない。`tests/knowledge-reps.test.js` は９条件と保存を検査する。

操作、検証、評価の範囲は[門の条件を、対象に合う論理の札にできました](workshop-make-clauses-that-keep-the-gate-rules-equivalent-audit.md)を参照。

操作、検証、評価の範囲は[通れる条件を、事実と問いの両方から確かめられました](workshop-arrive-at-the-same-gate-from-facts-or-from-a-question-audit.md)を参照。

操作、検証、評価の範囲は[書庫の種類と、番人や町との関係を表せました](workshop-give-the-guilds-records-meanings-that-can-be-combined-audit.md)を参照。

操作、検証、評価の範囲は[町の識別子で、別の台帳の記録をつなげられました](workshop-join-two-archives-on-a-shared-place-identifier-audit.md)を参照。

操作、検証、評価の範囲は[橋の知らせが変わったとき、判断を見直せました](workshop-revise-the-bridge-judgment-when-a-new-notice-arrives-audit.md)を参照。

操作、検証、評価の範囲は[扉が変わる順と、荷車が道を使う時刻を確かめられました](workshop-track-what-a-door-action-changes-and-when-a-track-is-shared-audit.md)を参照。

操作、検証、評価の範囲は[道の問いに答える規則と、条件を満たす選択の組を使えました](workshop-ask-for-a-reachable-gate-or-for-a-complete-consistent-plan-audit.md)を参照。

操作、検証、評価の範囲は[水車の灯りを調べる三つの方法を使い分けられました](workshop-diagnose-the-mill-with-a-rule-a-case-and-a-component-model-audit.md)を参照。

操作、検証、評価の範囲は[山の連絡が足りないときに、不確かさを表せました](workshop-choose-which-kind-of-uncertainty-the-mountain-record-describes-audit.md)を参照。

操作、検証、評価の範囲は[同じ配達を、地図と行動の条件から計画できました](workshop-choose-how-to-plan-the-same-delivery-before-moving-audit.md)を参照。
