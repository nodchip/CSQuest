# DM-Relational：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.117–118。[既存の調査](dm-relational.md)、各依頼の実装とテストを照合した。状態は[追跡方法](coverage-status.md)に従う。原典 6〜8 の子項目を個別に追跡し、親子を重複して集計しない。固定例を実 SQL、自由な設計や一般の証明の評価とは扱わない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 対応例と残る範囲 |
|---|---|---|---|---|
| 1 | CS Core | 実体・参照整合性、候補キーとスーパーキー | 検証済み | `valley-ledger-keys` で候補キーとスーパーキーを判別し、参照先がない行を拒む理由と主キーの役割を確かめる。 |
| 2 | CS Core | 関係データベースの設計 | 検証済み | `valley-er-model` で実体と関係の要件から表を設計する。表の分解は別の依頼 `valley-ledger-normalization` で扱う。 |
| 3 | KA Core | 概念スキーマから関係スキーマへの対応 | 検証済み | `valley-er-model` で１対１・１対多・多対多の表と制約を選び、登録で照合する。 |
| 4 | KA Core | 物理設計：ファイルと保存構造 | 検証済み | `valley-ledger-pages` で可変長のページとヒープ、ハッシュと順序索引の読取りを比較する。 |
| 5 | KA Core | 関数従属性の基礎 | 検証済み | `valley-ledger-keys` で同じ村番号と異なる村名の反例を選び、規則の連鎖とキーを求める。 |
| 6a | KA Core | 分解、無損失結合と依存性保存 | 検証済み | `valley-ledger-normalization` で３つの分解の結合、共通列の閉包、従属性の保存を比べる。 |
| 6b | KA Core | 正規形と BCNF | 検証済み | `valley-ledger-normalization` で１欄１値と部分従属、第２・第３正規形、BCNF への分解を比較する。 |
| 6c | KA Core | 効率のための非正規化 | 検証済み | `valley-index-tuning` で注文に村名を写して結合を省く方式と、村台帳にまとめて注文と結合する方式の費用を比べる。 |
| 7a | Non-core | 属性集合の閉包 | 検証済み | `valley-ledger-keys` で５列のうち決まった列をたどって固定点を求める。全32通りを自動で照合した。 |
| 7b | Non-core | 正準被覆 | 検証済み | `valley-ledger-keys` で同値な閉包、不要な列、同じ左辺を確認して被覆を選ぶ。 |
| 8a | Non-core | 多値従属性と 4NF | 検証済み | 独立する草・届け先の全組と、許された二組だけを比較し、左辺がスーパーキーかで第4正規形を判定する。 |
| 8b | Non-core | 結合従属性と PJNF・5NF | 検証済み | 四行の二者関係を二組・三組残す場合と、七行の一意性が三者関係を保証しない反例を比べる。 |
| 8c | Non-core | 表現理論 | 検証済み | 同じ射影になる異なる元の台帳、倉庫での無損失結合、復元されない倉庫、元の関数従属性を破る結果を試す。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | CS Core | 関係モデルの特徴を説明 | ゲーム内の代替評価を検証済み | `valley-er-model` で組の集合、行の順序、属性の値域、表に設定する制約の役割を選ぶ。 |
| 2 | CS Core | 外部キーとスーパーキーの違いを論じる | ゲーム内の代替評価を検証済み | 村を参照する列と、配達台帳で行を一意にする列の組を比較する。自由な説明は評価外。 |
| 3 | CS Core | 整合性制約の種類を列挙 | ゲーム内の代替評価を検証済み | `valley-schema-cards` で主キー・一意性・参照・必須・値域を選び、どの行に効くかを比較する。自由な列挙は評価外。 |
| 4 | KA Core | １対１・１対多・多対多を含む概念スキーマから関係スキーマを作る | ゲーム内の代替評価を検証済み | `valley-er-model` で３種類の対応を条件どおりに移し、成立する組と成立しない組を比べる。自由な設計は評価外。 |
| 5 | KA Core | 関係と索引に適切なファイル構造を対応づける | ゲーム内の代替評価を検証済み | `valley-ledger-pages` で追加、一致、範囲で使う保存方法を選び、広い範囲では索引が余計な読取りを生む例を試す。 |
| 6 | KA Core | 関数従属性理論によるキー概念の一般化を説明 | ゲーム内の代替評価を検証済み | `valley-ledger-keys` で全列を決める場合と一部しか決めない場合を区別し、候補キーを特定する。自由な説明は評価外。 |
| 7 | KA Core | 分解の無損失性・依存性保存を論証 | ゲーム内の代替評価を検証済み | `valley-ledger-normalization` で両条件に合う分解を選び、別々の根拠を操作で確認する。自由な論証は評価外。 |
| 8 | KA Core | 分解後の正規形を判定 | ゲーム内の代替評価を検証済み | `valley-ledger-normalization` で 1NF〜BCNF の違いと無損失の BCNF 分解を試す。 |
| 9 | KA Core | 非正規化の理由を論じる | ゲーム内の代替評価を検証済み | `valley-index-tuning` で読取りと変更が決められた場面で村名を写す理由を選び、写しの更新を試す。自由な議論は評価外。 |

依頼466の閉包、分解、正規形と、467・468の固定集合は [関係データベースの記録](dm-relational.md) に示す独立した列挙や別実装と照合済み。関連テストには `tests/fd-closure.test.js`、`tests/decomposition.test.js`、`tests/join-dependency.test.js` がある。これらは有限範囲の検証であり一般の正しさや全項目の完成を証明しない。

依頼 `valley-schema-cards` の操作、SQLite 照合、評価の限界は[薬草台帳の決まりと変更の記録を作る](valley-schema-cards-audit.md)を参照。

依頼 `valley-ledger-keys` の操作と評価の限界は[配達札を一枚に絞れる列を探す](valley-ledger-keys-audit.md)を参照。

依頼 `valley-ledger-normalization` の操作と評価の限界は[配達台帳を元に戻せる形に分ける](valley-ledger-normalization-audit.md)を参照。

依頼 `valley-er-model` の操作、SQLite 照合、評価の限界は[登録所の関係を図にして台帳を作る](valley-er-model-audit.md)を参照。

依頼 `valley-ledger-pages` の操作と評価の限界は[配達札のページを詰めて読み直す](valley-ledger-pages-audit.md)を参照。

依頼 `valley-index-tuning` の操作、SQLite 照合、評価の限界は[荷物に合わせて索引を整える](valley-index-tuning-audit.md)を参照。

依頼 `valley-further-normal-forms` の操作、検証、評価の範囲は[分けた台帳で余分な約束が生まれないか調べる](valley-further-normal-forms-audit.md)を参照。

依頼 `valley-equivalent-ledgers` の操作、検証、評価の範囲は[二つの形の台帳で同じ情報を残す](valley-equivalent-ledgers-audit.md)を参照。
