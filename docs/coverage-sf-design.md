# SF-Design：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 p.297。[追跡方法](coverage-status.md)の「部分」は限定例、「未照合」は既存教材の有無・十分性が未確認であることを示す。原典はこの単位に Non-core を列挙していない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | CS Core | 活性、安全性、堅牢性、拡張性、セキュリティなどの設計基準 | 検証済み | 共有在庫の設計で各品質条件を定義し、五つの機能・異常と負荷の上限を比較する。 |
| 2 | KA Core | 代表的なシステムの設計 | 検証済み | ApacheのMPMと要求処理、Sparkの計画と実行、Linux VFSの共通窓口と実装別処理を比較する。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | CS Core | 一般的な設計基準を説明 | ゲーム内の代替評価を検証済み | 二重配達を防ぐ安全性、待ちに応える活性、異常や再起動、負荷増加、権限の意味を事例に合わせて選ぶ。 |
| 2 | CS Core | 機能要件と基準から高水準設計を提示 | ゲーム内の代替評価を検証済み | 本人の確認、在庫と台帳をまとめる記録、返事を順序カードで構成し、要件に対応した通常と異常の試験を選ぶ。 |
| 3 | KA Core | 代表的なシステムの設計を説明 | ゲーム内の代替評価を検証済み | Web要求、色別の分散集計、二種のファイル読取りを、各システムの入力・内部の役割・出力に結びつける。 |

対応する実装と検証は `src/model-checking.js`・`tests/model-checking.test.js`、`src/deadlock-checking.js`・`tests/deadlock-checking.test.js`、`src/contract-exhaustive.js`・`tests/contract-exhaustive.test.js` を参照。有限モデルの網羅は実システム一般の性質を証明しない。

依頼1189は [CMU の設計と品質要件](https://www.cs.cmu.edu/~schmerl/courses/15-413/deliverables.html) と [SQLite の原子的な確定](https://www.sqlite.org/atomiccommit.html)を参考に、受付・同時更新・保存・確定の４選択を組み、通常受取り・再起動・同時依頼・確定前停止・権限の５場面を試す。各仕組みの振る舞いは教材用の仮定で、実システムの可用性、保管装置の故障、性能や一般の安全性を保証しない。`tests/warehouse-architecture.test.js` で16設計と全場面・途中復元を検査する。

依頼1190は [Linux カーネルの VFS 解説](https://docs.kernel.org/filesystems/vfs.html) と [Linux の open](https://man7.org/linux/man-pages/man2/open.2.html) を参考に、既存の ext4 通常ファイルと procfs 疑似ファイルについて、パス・キャッシュ外れ時の種類別探索・ファイル記述子・読取り処理を固定の５段階で追う。実カーネルの実行トレースではなく、権限やキャッシュ詳細、すべての呼び出しや種類は省略。`tests/linux-vfs-trail.test.js` で両例の段階・誤操作・復元を検査する。

依頼1192は [Apache Spark の RDD ガイド](https://spark.apache.org/docs/latest/rdd-programming-guide.html)と[クラスターの構成](https://spark.apache.org/docs/latest/cluster-overview.html)を参考に、固定６札・２分割の色別集計で変換、アクション、キーごとの再配置を操作する。宛先は教材上の規約で、実クラスター、部分集計、通信、耐障害性や性能を評価しない。`tests/spark-shuffle.test.js` で64通りの行き先と途中復元を検査する。

操作、検証、評価の範囲は[二人が同じ倉庫を使える仕組みを組む](workshop-design-the-shared-depot-audit.md)を参照。

操作、検証、評価の範囲は[受付、分けた計算、書庫の入口を作る設計を比べる](workshop-three-systems-three-jobs-audit.md)を参照。
