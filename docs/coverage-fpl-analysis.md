# FPL-Analysis：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 p.142。すべて Non-core。原典のトピック番号は 4 から始まる。[既存調査](fpl-execution-analysis.md#fpl-analysisnon-core)と依頼を照合した。12 は子項目を追う。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 4 | Non-core | 基本ブロック・制御フロー・定義使用連鎖・SSA | 検証済み | 一つの分岐の基本ブロック、定義から使用への矢印、合流ブロックのφを四入力で比較する。 |
| 5 | Non-core | 決定不能性と解析への帰結 | 検証済み | 任意の P の後へ印を置き、印への到達の正確な判定は停止判定を与える構成を選ぶ。 |
| 6 | Non-core | フロー非依存の型・ポインタ・別名解析 | 検証済み | 位置ごとに分けず代入の制約を伝播し、候補となる型と指し先をまとめ、重なりを確かめる。 |
| 7 | Non-core | 前向き・後向きのデータフロー解析 | 検証済み | xの到達定義とx・nの生存を同じループで求め、伝播する向き、上書き、反復の固定点を比較する。 |
| 8 | Non-core | 経路依存のモデル検査・検証 | 検証済み | 有限の二つの真偽入力から経路を調べ、条件を全て満たす反例を一つ取り出し、必要な条件を戻した版の全経路を検査する。 |
| 9 | Non-core | 解析器のツールと枠組み | 検証済み | ソースのClang解析とLLVM optの別名評価・中間表現の解析を、入力、検査、出力に分ける。 |
| 10 | Non-core | 最適化と並行性のデータ依存における静的解析 | 検証済み | 読書きの位置を比較し、依存に違反する逆順で結果が変わることを確かめる。 |
| 11 | Non-core | 部分検証と不具合発見 | 検証済み | 未試験の0で割る可能性を見つけ、条件を修正して診断と正常例を再確認し、調べた範囲を選ぶ。 |
| 12 | Non-core | 並列化 | 部分 | 自動並列化と並行性不具合の解析は子項目を参照。一般の解析は未評価。 |
| 12a | Non-core | 自動並列化の解析 | 検証済み | 独立した処理をまとめる例と、依存によりベクトル化を見送った例の診断を読み、安全な判断を選ぶ。 |
| 12b | Non-core | 並行性不具合の検出 | 検証済み | 読書きと鍵の共通集合で競合候補を検出し、正しい合図順序による候補の除外と、Clangの鍵不足の診断を判断する。 |

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | Non-core | データフローグラフと制御フローグラフの違いを説明 | ゲーム内の代替評価を検証済み | 手順の矢印と定義から使う場所への矢印の両方を、同じプログラムから選ぶ。 |
| 2 | Non-core | 健全な非自明解析に近似が必要な理由 | ゲーム内の代替評価を検証済み | 完全な到達判定の限界と、負を除きながら真の値を含む非自明な区間を比べる。 |
| 3 | Non-core | 解析の健全性と停止性を論じる | ゲーム内の代替評価を検証済み | 有限上限で見逃す例と、拡大して次の更新で同じになる区間、精度を比較する。 |
| 4 | Non-core | 別名が解析を制約する理由と別名解析 | ゲーム内の代替評価を検証済み | 具体的な書込みと候補の重なりを比べ、後の読取りを省略できない例とできる場合を選ぶ。 |
| 5 | Non-core | 解析結果を最適化または部分的正しさに利用 | ゲーム内の代替評価を検証済み | 書込みの可能性の解析結果で再読取りを省ける版を選び、理由と反例で出力を比較する。 |

416・657はそれぞれ停止判定と単一の静的規則の限定例で、一般の解析器の健全性や欠陥検出能力を証明しない。[モデルの詳細](al-other-units.md#al-models)と[試験ツールの詳細](se-tools.md)を参照。

依頼1181は [LLVM の別名解析](https://llvm.org/docs/AliasAnalysis.html)を参考に、２箱・４札の指し先制約を伝播し、候補の重なりと実行時の書込みを比較する。`tests/pointer-constraints.test.js` は可能な導出順の終点、分岐ごとの具体結果、途中保存と達成を検査する。固定例の候補集合であり、部分的なメモリ重複・一般の解析器・実コンパイラは扱わない。

依頼1182は [CMU の制御フローグラフ](https://www.cs.cmu.edu/~aldrich/courses/17-355-17sp/notes/03-dataflow-frameworks.pdf)と [Cornell の制御・データの矢印](https://www.cs.cornell.edu/tve/papers-ucb/fpca91.pdf)を参考に、204の固定分岐の矢印と入力を再利用する。`tests/control-data-graphs.test.js` は各地図の全256選択、経路、保存・達成を検査。直接の値の受け渡しのみで、φ・制御依存・ループ・メモリの別名や一般の中間表現は扱わない。

依頼1242は [Cornell の反復間依存](https://www.cs.cornell.edu/courses/cs6120/2020fa/blog/pipeline-ii-analysis/)を参考に、各自の場所を更新する２反復と左隣を読む２反復を区別し、読み書きの順番を操作する。`tests/loop-dependence.test.js` は各自の読取りが書込みに先行する全６順序を照合する。固定の２反復に限り、一般の別名解析・副作用・実コンパイラーや別アルゴリズムによる並列化は扱わない。

依頼1243は [Eraser 論文](https://web.stanford.edu/class/cs240/readings/eraser.pdf)を参考に、別の精霊の２操作と共通の鍵を比較する簡略化された候補検査を使う。合図による同期を鍵だけの検査が見落とす場合と読むだけの場合を比べる。`tests/lockset-inspection.test.js` は４例・途中復元を検査する。Eraser の完全なロック集合の状態遷移、実際のツール、happens-before の一般的な判定や実言語のメモリモデルは扱わない。

依頼1244は [Simon Fraser University の区間解析](https://www.cs.sfu.ca/~wsumner/teaching/886/dataflow-interval.html)を参考に、０から任意回１を加える数学上の整数に対し、区間の更新と増加する上限の拡大を比べる。`tests/interval-widening.test.js` は３つの候補、固定例の包含、操作と復元を検査する。単一変数・固定ループに限り、一般の解析器の健全性や停止性の証明、桁あふれ、自由な議論や実装は評価しない。

依頼 `workshop-joined-definitions` の操作、検証、評価の範囲は[分かれ道で作った値を合流で選ぶ](workshop-joined-definitions-audit.md)を参照。

依頼 `workshop-bounded-claims` の操作、検証、評価の範囲は[終わりの見えない調査で、確かに言えることを残す](workshop-bounded-claims-audit.md)を参照。

依頼 `workshop-possible-aliases` の操作、検証、評価の範囲は[同じ箱を指すかもしれない札を調べる](workshop-possible-aliases-audit.md)を参照。

依頼 `workshop-flow-rounds` の操作、検証、評価の範囲は[書いた値が届く先と、あとで必要な値を調べる](workshop-flow-rounds-audit.md)を参照。

依頼 `workshop-possible-branches` の操作、検証、評価の範囲は[通れる道だけを調べて、規則を破る入力を探す](workshop-possible-branches-audit.md)を参照。

依頼 `workshop-two-inspections` の操作、検証、評価の範囲は[試した結果と、実行せずに見つけた問題を比べる](workshop-two-inspections-audit.md)を参照。

依頼 `workshop-intervening-calls` の操作、検証、評価の範囲は[読み直さなくても同じ値か確かめる](workshop-intervening-calls-audit.md)を参照。

依頼 `workshop-independent-iterations` の操作、検証、評価の範囲は[作業を分けても結果は同じか確かめる](workshop-independent-iterations-audit.md)を参照。

依頼 `workshop-lock-evidence` の操作、検証、評価の範囲は[二人が記録に触れた順序を調べる](workshop-lock-evidence-audit.md)を参照。
