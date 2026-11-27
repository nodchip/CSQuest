# DM-Unstructured：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.122–123。全て Non-core。[追跡方法](coverage-status.md)に従い、親子を重複計上せず、２の半構造化 DB の概要と 2c の OLTP・OLAP 問合せ処理は、子項目にない範囲を別に追跡する。原典に独立した例示学習成果はない。関連する別文脈の例と、半構造データに直接適用する体験を区別する。

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---| --- |---|---|---|
| 1 | Non-core | 非構造データのベクトル化・ベクトル保存 | 部分 | 120で単語頻度の２次元ベクトルを巻物番号と対応づけ、距離と類似度を比較。実 DB への保存、埋込みや実データは未評価。 |
| 1a | Non-core | N グラム付き TF-IDF | 検証済み | 二語の順と文書頻度、出現回数を区別し、三語で組にした場合の違いを試す。 |
| 1b | Non-core | Word2Vec | 検証済み | 二つの手本を使った Skip-gram と、実例と選んだ負例を区別する更新を比較する。 |
| 1c | Non-core | 配列 DB・配列型 | 検証済み | 二次元の添字と範囲を使い、欠測と0を含む結果を比較。配列 DB の区画に触れる。 |
| 2-本体 | Non-core | 半構造化データベースの概要 | 検証済み | `valley-document-model` で14件の JSON の形を検証し、入れ子の取得、配列をたどる集計を試す。保存・索引・製品の子項目は別に追跡する。 |
| 2a-i | Non-core | 入れ子データの符号化・圧縮 | 検証済み | 境界と有効性で空と欠測を分け、辞書と番号の組を変えて復元し、容量を比較する。 |
| 2b-i | Non-core | B 木・スキップ索引・Bloom filter | 検証済み | B+木の範囲、区画の最大値と更新による見逃し、Bloom フィルタの偽陽性を比較する。 |
| 2b-ii | Non-core | 転置索引とビットマップ圧縮 | 検証済み | 入れ子の荷のタグから文書番号を引き、固定した順のビット列を組み合わせて連続区間で表す。 |
| 2b-iii | Non-core | 空間充填曲線による索引 | 検証済み | 座標をビットで交ぜて鍵を求め、矩形の範囲分割、地物の再検査と区間費用を比較する。 |
| 2c-本体 | Non-core | OLTP・OLAP 用途での問い合わせ処理 | 検証済み | 個別の選択・更新と村別・全村の計算の違いを判断し、現在値と集計の控えを比較する。 |
| 2c-i | Non-core | 挿入・選択・更新・削除のトレードオフ | 検証済み | 文書の挿入・更新・削除を追い、選択と集計の頻度、控えの更新費用、鮮度を比較する。 |
| 2c-ii | Non-core | 半構造データを扱う製品事例 | 検証済み | PostgreSQL JSONB の文字列取得、MongoDB の文書内更新、Snowflake の配列の行展開を対応づける。 |

依頼120の頻度・IDF の前提は [DM-Unstructured](dm-unstructured.md)、189の文書模型は [DM-NoSQL](dm-nosql.md) を参照。`tests/word-index.test.js` は固定した転置索引と得点を検査し、実データ・製品の機能を保証しない。

依頼189の追加例は４つのリスト `[赤・青]`・`[]`・`null`・`[緑]` を、値の列、５個の境界、４個の有効性から復元する。[Apache Arrow のリスト形式](https://arrow.apache.org/docs/format/Columnar.html#list-layout)を参考にした固定模型で、`tests/nested-offsets.test.js` は９組のうち一致する１組と空・null の違い、旧記録の復元を検査する。Arrow の実装や圧縮は評価しない。

別の４リストの例では、同じ赤・青を辞書順と番号を変えて表し、境界で復元する。[Arrow の辞書符号化](https://arrow.apache.org/docs/format/Columnar.html#dictionary-encoded-layout)を参考に、値２バイト・番号１バイトという仮定で値部分10バイトと辞書込み９バイトを比較する。`tests/nested-dictionary.test.js` は６組と旧記録の復元を検査する。実データの符号化や圧縮率は評価しない。

依頼120では月草と解毒の４冊に対するビット列の AND・OR を比較し、結果の連続する同値を値と個数の組で表す。`tests/bitmap-postings.test.js` は４冊の２集合の全256組で AND・OR と集合の一致、連続区間の展開を検査する。[Berkeley Lab の索引圧縮研究](https://escholarship.org/uc/item/0ks802t8)を参考にした単純模型で、WAH 実装、半構造 DB、実際の大きさや性能は評価しない。

依頼120の別の例では月草と解毒の出現回数から４冊の２次元ベクトルを作り、検索ベクトル (1,1) とのユークリッド距離とコサイン類似度を比較する。ゼロベクトルのコサインは定義しない。`tests/word-vectors.test.js` は各値・ゼロの扱いと旧記録を検査する。[pgvector](https://github.com/pgvector/pgvector) は実際の保存と距離検索の参考例であり、模型は実 DB、埋込みや検索品質を評価しない。

検索組を (1,0) に切り替えると、距離は４冊とも１で同順位となる一方、コサイン類似度では B が最上位となり、長さ０の C・D は順位に含めない。２検索組と２基準の４条件、同点と旧記録の復元を検査する。固定された単語頻度の例であり、一般の検索精度を示さない。

依頼189の配達札は入れ子の束数を持つ４記録から始め、１記録の更新・追加・削除と全記録の合計を操作する。控えは手動で作り直すまで古くなり得るという固定方針で、即時維持が不可能という意味ではない。`tests/document-workload.test.js` は３変更の全６順序、控えと再集計、旧記録と履歴を検査する。[AWS の処理用途の説明](https://docs.aws.amazon.com/redshift/latest/dg/c_redshift-and-postgres-sql.html)を参照。実 DB、一般の索引や処理費用、同時実行・障害・性能は未評価。

同じ依頼では [PostgreSQL の JSON 演算子](https://www.postgresql.org/docs/current/functions-json.html)の `#>>` を参考に、３つの固定経路について文字列または経路不在の SQL NULL を予測する。`tests/json-path-case.test.js` は３経路と旧記録を検査する。実 PostgreSQL に接続せず、JSON null や一般の式・製品比較は評価しない。

集計範囲は全村または北・南・西から選び、選択した村の札だけを足す。更新・追加・削除の後も範囲を保ち、全村の控えとの一致は全村の集計時だけ比較する。一般の問い合わせ言語や実行計画は扱わない。

依頼120で巻物順を A・B・C・D と A・C・B・D に変えると、月草の印はそれぞれ `1100` と `1010`、同値の連続は２組と４組になる。印の各位置はその順の巻物に対応する。実際の符号化サイズは数えていない。

依頼189では６枚の文書を２枚ずつ３区画に分け、入れ子の束数の区画別最小・最大から「指定値以上」に一致し得ない区画を除く。残る区画の札も個別に確認する。`tests/document-skip-index.test.js` は境界０〜10で全走査との一致・候補の包含と旧記録を検査する。[ClickHouse のスキップ索引](https://clickhouse.com/docs/optimize/skipping-indexes)を参考にした固定模型で、要約は正確と仮定し、実 DB・更新の保守・性能は評価しない。

別の例では B を３から７に変え、古い最大値３を使うと B を見落とす一方、新しい最大値７を使うと B と F を返すことを比較する。故意に古い要約を使う模型であり、実 DB が不正な要約で読み飛ばすと主張するものではない。

依頼1037は [Mikolov らの Word2Vec 論文](https://research.google/pubs/efficient-estimation-of-word-representations-in-vector-space/)と [Stanford の単語ベクトル講義](https://web.stanford.edu/class/cs224n/readings/cs224n-2019-notes01-wordvecs1.pdf)を参考に、中心語１個、周囲語３候補、２次元の全語 softmax で１組の手本を３回学習する。２手本は同じ初期値から独立に学習する。中心と出力の８座標の勾配を数値微分と照合し、確率の和と各更新の損失を `tests/skipgram-embedding.test.js` で確認。実コーパス、単語の分割、負例サンプリング、一般の意味や性能は評価しない。

依頼1038は [Mikolov らの負例サンプリング](https://arxiv.org/abs/1310.4546)を参考に、１手本・１対比の二値損失で中心と２語の出力を同時に更新する。対比語２種類は固定選択し、３語のシグモイドは正規化された分布と扱わない。選ばれていない出力ベクトルは直接更新されないが、共有中心の変更により内積は変わり得る。`tests/negative-sampling.test.js` は８座標を数値微分と照合し、未選択出力、損失、保存と達成を検査。実際の雑音分布からの抽出、複数負例、実コーパスや一般の性能は未評価。

依頼1169は [CMU の空間充填曲線と位置データの論文](https://www.cs.cmu.edu/~christos/PUBLICATIONS.OLDER/qbism-tkde.pdf)を参考に、２ビットの座標を x・y の順で交互に並べる Z 順と３矩形を比較する。分割区間は全16点を列挙して作る模型で、実装性能を示さない。`tests/morton-index.test.js` は全100矩形の一致・候補の包含・分割時の範囲外なしと保存・達成を検査する。

依頼1212は [PostgreSQL の配列型と部分配列](https://www.postgresql.org/docs/current/arrays.html)を参考に、２日分の３×３配列から指定した範囲を選び、形と欠測を保つ固定模型。`tests/array-record-slice.test.js` は両配列の範囲内矩形全72通り、欠測と０、保存を検査。実 DBMS、範囲外や SQL 記述は未評価。

依頼 `valley-document-model` の操作、外部実装との照合、評価の限界は[村の配達の控えをしまう場所を決める](valley-document-model-audit.md)を参照。

依頼 `valley-scroll-meaning` の操作、検証、評価の範囲は[巻物の言葉を数と座標で表す](valley-scroll-meaning-audit.md)を参照。

依頼 `valley-array-and-lists` の操作、検証、評価の範囲は[観測の地図と色のリストを保存する](valley-array-and-lists-audit.md)を参照。

依頼 `valley-parcel-indexes` の操作、検証、評価の範囲は[配達の札に四つの索引を使う](valley-parcel-indexes-audit.md)を参照。

依頼 `valley-mapped-parcels` の操作、検証、評価の範囲は[地図の範囲を番号で探す](valley-mapped-parcels-audit.md)を参照。

依頼 `valley-ledger-workloads` の操作、検証、評価の範囲は[窓口の配達と月の集計を支える](valley-ledger-workloads-audit.md)を参照。
