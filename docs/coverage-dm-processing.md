# DM-Processing：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.118–119。[既存の調査](dm-processing.md)と実装・テストを照合した。状態は[追跡方法](coverage-status.md)に従う。原典の親項目 2・3・4・6・8 は子項目を個別に記し、集計で重複させない。すべて KA Core。模型の操作は実際の DBMS や一般の性能を直接評価しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と残る範囲 |
|---| --- |---|---|---|
| 1 | KA Core | ページ構造 | 検証済み | `valley-ledger-pages` で可変長の行をスロットで参照し、削除と詰め直しの後に残る空きを調べる。 |
| 2a | KA Core | B+ 木索引 | 検証済み | `valley-ledger-indexes` で葉の分割と境目、リンクによる範囲検索、削除後に隣から移す場合と結合する場合を試す。 |
| 2b | KA Core | 静的・動的ハッシュ索引 | 検証済み | `valley-ledger-indexes` で固定桶の衝突、追加頁、案内表を増やす桶の分割、一致・範囲の桶数を比べる。 |
| 2c | KA Core | SQL による索引作成 | 検証済み | `valley-ledger-indexes` で表と列順のある CREATE INDEX を選び、SQLite で文と結果を照合した。 |
| 3a | KA Core | ヒープファイル | 検証済み | `valley-ledger-pages` で空きがあるページに追加し、削除後の再利用、順不同の全頁走査を試す。 |
| 3b | KA Core | ハッシュファイル | 検証済み | `valley-ledger-indexes` で桶と追加頁に置いた行の本体を取得し、索引で本体のページとスロットを参照する方法と区別する。 |
| 4a | KA Core | 外部整列 | 検証済み | `valley-query-operators` で初めの列、併合用の入力と出力の枠、併合回数と読書きを試す。 |
| 4b | KA Core | 選択のアルゴリズム | 検証済み | `valley-query-plans` で全件走査と整列した索引による範囲走査で同じ札を抽出する。無関係な索引に頼ると札が漏れる。 |
| 4c | KA Core | 重複除去あり・なしの射影 | 検証済み | `valley-query-operators` で列の取出し、整列またはハッシュでの重複除去と読み書きを比較する。 |
| 4d | KA Core | 結合：ネステッドループ・ソートマージ・ハッシュ | 検証済み | `valley-query-operators` で３方式を操作し、両方に同じ鍵が重複したときの全組を比較する。 |
| 4e | KA Core | アルゴリズムの効率分析 | 検証済み | `valley-query-operators` でメモリの枠数・整列の有無から、整列・射影・結合で読む頁と書く頁を比較する。 |
| 5 | KA Core | 問い合わせ変換 | 検証済み | `valley-query-plans` で内部結合で選択を先に移し、結合キーを保持する。外部結合では条件の位置により残る行が変わる。 |
| 6a | KA Core | アクセス経路 | 検証済み | `valley-query-plans` で狭い範囲と広い範囲で、索引と台帳を読む頁数を比較し、正しいアクセス経路を選ぶ。 |
| 6b | KA Core | 実行計画の構築 | 検証済み | `valley-query-plans` で２つの内部結合を左深木へ移し、準備済みと開いている状態を各入力で絞り、中間の行を順に渡す。 |
| 6c | KA Core | 選択率の推定 | 検証済み | `valley-query-plans` で等幅の区間、独立な条件、均等な結合キーを仮定して推定し、実際の行数・組数と比べる。 |
| 6d | KA Core | 索引のみの計画 | 検証済み | `valley-index-tuning` で索引に検索条件と結果の列をそろえ、可視性の印を見て元の頁の確認が必要か判断する。 |
| 7 | KA Core | 並列問い合わせ処理 | 検証済み | `valley-parallel-queries` で分担した頁を重複なく走査する。担当ごとの合計と件数を集約し、結合では、同じ鍵で分割して照合する。 |
| 8a | KA Core | 索引選択 | 検証済み | `valley-index-tuning` で２種類の問い合わせと追加の回数を変え、合計の読取り・書込みが最も少ない索引の組み合わせを選ぶ。 |
| 8b | KA Core | 索引の性能への影響 | 検証済み | `valley-index-tuning` で索引を増やすと検索の読取りを減らせる一方、追加の書込みが増えることを３種類の負荷で確かめる。 |
| 8c | KA Core | 非正規化 | 検証済み | `valley-index-tuning` で村名の写しで結合を省く利点、変更時の書込みと整合性を確認する。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---| --- |---|---|---|
| 1 | KA Core | B+ 木・ハッシュ索引の目的と構成を説明 | ゲーム内の代替評価を検証済み | `valley-ledger-indexes` で範囲と一致で木とハッシュの進み方、内部と葉・桶の役割を判断する。自由な説明は評価外。 |
| 2 | KA Core | SQL で索引を作る | ゲーム内の代替評価を検証済み | `valley-ledger-indexes` で条件別に村・束数の列順を持つ CREATE INDEX を選ぶ。任意の SQL の作成は評価外。 |
| 3 | KA Core | 外部整列・重複除去・各結合アルゴリズムの手順を示す | ゲーム内の代替評価を検証済み | `valley-query-operators` で外部整列、重複除去、３種類の結合の手順を固定例で選ぶ。自由な説明は評価外。 |
| 4 | KA Core | 各アルゴリズムの I/O 数を導く | ゲーム内の代替評価を検証済み | `valley-query-operators` で整列、射影、ブロック入れ子と２段階ハッシュ、整列済みマージの読み書き数を条件から見積もる。自由な導出は評価外。 |
| 5 | KA Core | 関係代数を左深・パイプライン向けに変換 | ゲーム内の代替評価を検証済み | `valley-query-plans` で等価な左深の計画を選び中間の行を一行ずつ渡す。任意の関係代数の記述と変換は評価外。 |
| 6 | KA Core | 選択・結合の選択率を計算 | ゲーム内の代替評価を検証済み | `valley-query-plans` で範囲と連言による選択、等値結合の推定値を仮定から選ぶ。自由な数式の導出は評価外。 |
| 7 | KA Core | 索引のみの操作向けに索引を変更 | ゲーム内の代替評価を検証済み | `valley-index-tuning` で検索の鍵に加えて品名を索引に載せる案を選ぶ。任意の索引の作成は評価外。 |
| 8 | KA Core | 複数の問い合わせに適した索引を選ぶ | ゲーム内の代替評価を検証済み | `valley-index-tuning` で２種類の検索と追加が異なる３場面で索引を選ぶ。任意の設計と実測は評価外。 |
| 9 | KA Core | DBMS による並列処理を説明 | ゲーム内の代替評価を検証済み | `valley-parallel-queries` で並列走査の分担、部分集計、ハッシュ結合の鍵による転送、偏りの緩和を固定例で判断する。自由な説明は評価外。 |

依頼662〜666・89の固定データ、検証の範囲と出典は [処理の記録](dm-processing.md) に記す。`tests/query-rewrite.test.js`、`tests/external-sort.test.js`、`tests/hash-join.test.js`、`tests/index-plan.test.js` 等は有限の模型を検査し、原典全体や実 DBMS の性能を証明しない。

依頼89の索引作成では、指定された索引名・表・１列または２列の順序を選び、`CREATE INDEX` の指示を表示する。[SQLite の構文](https://www.sqlite.org/lang_createindex.html)を参照。３通りの生成指示は SQLite 3.50.4 で実行し、索引の列順を確認した。`tests/index-command.test.js` は誤選択と旧記録を検査する。実際の DB への接続や任意の SQL の記述は評価しない。

依頼 `valley-ledger-pages` の操作と評価の限界は[配達札のページを詰めて読み直す](valley-ledger-pages-audit.md)を参照。

依頼 `valley-ledger-indexes` の操作、SQLite 照合、評価の限界は[配達札を探しやすい索引を作る](valley-ledger-indexes-audit.md)を参照。

依頼 `valley-query-operators` の操作、SQLite 照合、評価の限界は[少ない机で表を並べ替えて照らし合わせる](valley-query-operators-audit.md)を参照。

依頼 `valley-query-plans` の操作、SQLite 照合、評価の限界は[配達札を早く見つける順番を考える](valley-query-plans-audit.md)を参照。

依頼 `valley-index-tuning` の操作、SQLite 照合、評価の限界は[荷物に合わせて索引を整える](valley-index-tuning-audit.md)を参照。

依頼 `valley-parallel-queries` の操作、SQLite 照合、評価の限界は[台帳の調べものを二人で分ける](valley-parallel-queries-audit.md)を参照。
