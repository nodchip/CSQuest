# 配達の条件を札で組み立てる

CS2023 の DM-Querying を扱う。存在、全称、反例のない空集合と候補を限定する理由を確認し、絞り込みと出力欄で結果が変わる表形式の問い合わせを試す。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 存在と全称 | 2束の境界で全称条件が空の配達でも成立する点を確かめる | Database System Concepts 27章 |
| 答えの候補の限定 | 名簿のうち配達がない村を求める。配達にない全ての名前は候補にしない | 関係論理の安全性 |
| QBE | 条件列と出力列の指定を分け、名前と村名の結果を比較 | IBM QMF QBE、既存 exampleQuery |

選択と固定データの結果を評価する。実 QBE での記法、帳票作成や第四世代ツールの運用、任意の関係論理式の構成・安全性の証明は評価対象外。

固定した４配達と３村について、SQLite 3.53.4 で EXISTS、NOT EXISTS、両方の併用、名簿内の配達なし、三つの返す列と絞り込みの計７通りの結果を照合した。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Database System Concepts 27章](https://www.yale.db-book.com/online-chapters-dir/27.pdf)
- [IBM QMF の問い合わせ方法](https://public.dhe.ibm.com/software/data/qmf/xhtml/QMFusing/dsqk2mst11.htm)
- [IBM QMF QBE キーワード](https://public.dhe.ibm.com/software/data/qmf/xhtml/QMFusing/dsqk2mst342.htm)
